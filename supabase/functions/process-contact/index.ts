import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication header is present
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[process-contact] Missing authorization header');
      return new Response(
        JSON.stringify({ error: 'Missing authorization' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

    // Create admin client for privileged operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

    // Verify the JWT and extract user
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      console.error('[process-contact] Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { contactId } = await req.json();

    if (!contactId) {
      return new Response(
        JSON.stringify({ error: 'Missing contactId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch the contact - verify ownership
    const { data: contact, error: fetchError } = await supabaseAdmin
      .from('contacts')
      .select('*')
      .eq('id', contactId)
      .eq('user_id', user.id) // Critical: verify ownership
      .single();

    if (fetchError || !contact) {
      console.error('[process-contact] Contact not found or access denied:', fetchError);
      return new Response(
        JSON.stringify({ error: 'Contact not found or access denied' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build the prompt
    const userNote = contact.raw_note || 'No additional notes provided.';
    
    let imageContext = '';
    if (contact.image_url) {
      // Generate a signed URL for private bucket access
      const { data: signedUrlData, error: signedUrlError } = await supabaseAdmin.storage
        .from('contact-images')
        .createSignedUrl(contact.image_url, 300); // 5 min expiry
      
      if (signedUrlError) {
        console.error('[process-contact] Error generating signed URL:', signedUrlError);
      } else if (signedUrlData?.signedUrl) {
        imageContext = `Image URL: ${signedUrlData.signedUrl}`;
      }
    }

    const systemPrompt = `You are an AI assistant that extracts contact information from business cards, phone screens (especially LinkedIn QR codes), and user notes.

Analyze the provided information and extract:
1. Name - The person's full name
2. Role - Their job title or position
3. Company - Their company or organization
4. Key Insight - A brief, actionable summary combining their need/offer and context from the user's note

If a LinkedIn URL was detected, it will be provided separately.

Return ONLY valid JSON in this exact format:
{
  "name": "string or null",
  "role": "string or null", 
  "company": "string or null",
  "key_insight": "string or null"
}

Be concise. If information is not available, use null.`;

    const userMessage = `User's note about this contact: "${userNote}"
${contact.linkedin_url ? `LinkedIn URL detected: ${contact.linkedin_url}` : ''}
${imageContext}

Extract the contact information.`;

    console.log('[process-contact] Processing contact for user:', user.id);

    // Call Lovable AI Gateway
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-lite',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('[process-contact] AI Gateway error:', aiResponse.status, errorText);
      
      // Update contact as failed
      await supabaseAdmin
        .from('contacts')
        .update({ ai_status: 'failed' })
        .eq('id', contactId)
        .eq('user_id', user.id);

      return new Response(
        JSON.stringify({ error: 'AI processing failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content;

    console.log('[process-contact] AI response received');

    // Parse the JSON response
    let extractedData = {
      name: null as string | null,
      role: null as string | null,
      company: null as string | null,
      key_insight: null as string | null,
    };

    try {
      // Try to extract JSON from the response (it might be wrapped in markdown)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        extractedData = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('[process-contact] Error parsing AI response:', parseError);
    }

    // Update the contact with extracted data - verify ownership again
    const { error: updateError } = await supabaseAdmin
      .from('contacts')
      .update({
        name: extractedData.name || contact.name,
        role: extractedData.role || contact.role,
        company: extractedData.company || contact.company,
        key_insight: extractedData.key_insight || contact.key_insight,
        ai_status: 'complete',
      })
      .eq('id', contactId)
      .eq('user_id', user.id);

    if (updateError) {
      console.error('[process-contact] Error updating contact:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update contact' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[process-contact] Successfully processed contact:', contactId);

    return new Response(
      JSON.stringify({ success: true, data: extractedData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[process-contact] Error:', error);
    return new Response(
      JSON.stringify({ error: 'An error occurred processing your request' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
