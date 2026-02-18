
import { useState } from 'react';
import { sendChatMessage } from '@/services/ai';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function ChatTest() {
    const [input, setInput] = useState('');
    const [response, setResponse] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        setLoading(true);
        try {
            const reply = await sendChatMessage(input);
            setResponse(reply);
        } catch (error) {
            toast.error('Failed to get response generally');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Gemini AI Test</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Input
                                placeholder="Ask Gemini something..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={loading}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Thinking...' : 'Send'}
                        </Button>
                    </form>

                    {response && (
                        <div className="mt-6 p-4 bg-secondary rounded-lg">
                            <p className="whitespace-pre-wrap">{response}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
