import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { CameraView } from '@/components/camera/CameraView';
import { Contact } from '@/types/contact';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [lastContact, setLastContact] = useState<Contact | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Auth state listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate('/auth', { replace: true });
      }
      setCheckingAuth(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate('/auth', { replace: true });
      }
      setCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // Fetch last contact when user is available
  useEffect(() => {
    if (user) {
      fetchLastContact();
    }
  }, [user]);

  const fetchLastContact = async () => {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching last contact:', error);
    } else if (data) {
      setLastContact(data as Contact);
    }
  };

  const uploadImage = async (imageData: string): Promise<string | null> => {
    if (!user) return null;
    
    const base64Data = imageData.split(',')[1];
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/jpeg' });

    // Include user.id in path for RLS policy compliance
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;

    const { data, error } = await supabase.storage
      .from('contact-images')
      .upload(fileName, blob, {
        contentType: 'image/jpeg',
        cacheControl: '3600',
      });

    if (error) {
      console.error('Error uploading image:', error);
      return null;
    }

    return data.path;
  };

  const handleCapture = useCallback(async (
    imageData: string, 
    linkedinUrl: string | null, 
    note: string
  ) => {
    if (!user) return;

    try {
      const imagePath = await uploadImage(imageData);

      const { data, error } = await supabase
        .from('contacts')
        .insert({
          user_id: user.id,
          image_url: imagePath,
          linkedin_url: linkedinUrl,
          raw_note: note || null,
          ai_status: 'pending',
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving contact:', error);
        toast.error('Failed to save contact');
        return;
      }

      if (data) {
        setLastContact(data as Contact);
      }
      
      toast.success('Saved & Syncing ☁️', {
        description: 'AI is processing...',
      });

      if (data) {
        supabase.functions.invoke('process-contact', {
          body: { contactId: data.id },
        }).then(() => {
          fetchLastContact();
        }).catch(console.error);
      }

    } catch (err) {
      console.error('Error in capture flow:', err);
      toast.error('Something went wrong');
    }
  }, [user]);

  const handleOpenDirectory = useCallback(() => {
    // Could add analytics here
  }, []);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    toast.success('Signed out');
  }, []);

  if (checkingAuth) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <main className="w-full h-screen overflow-hidden">
      <CameraView
        lastContact={lastContact}
        onCapture={handleCapture}
        onOpenDirectory={handleOpenDirectory}
        onLogout={handleLogout}
      />
    </main>
  );
};

export default Index;
