
import { supabase } from "@/integrations/supabase/client";

export const sendChatMessage = async (message: string) => {
    const { data, error } = await supabase.functions.invoke('chat', {
        body: { message },
    });

    if (error) {
        console.error('Error calling chat function:', error);
        throw error;
    }

    return data.response;
};
