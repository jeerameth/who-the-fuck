import { useState, useEffect } from 'react';
import { Search, X, ArrowLeft, LogOut, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ContactCard } from './ContactCard';
import { Contact } from '@/types/contact';
import { supabase } from '@/integrations/supabase/client';

interface NetworkDirectoryProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function NetworkDirectory({ isOpen, onClose, onLogout }: NetworkDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchContacts();
    }
  }, [isOpen]);

  const fetchContacts = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching contacts:', error);
    } else {
      setContacts((data as Contact[]) || []);
    }
    setIsLoading(false);
  };

  const filteredContacts = contacts.filter((contact) => {
    const query = searchQuery.toLowerCase();
    return (
      contact.name?.toLowerCase().includes(query) ||
      contact.role?.toLowerCase().includes(query) ||
      contact.company?.toLowerCase().includes(query) ||
      contact.raw_note?.toLowerCase().includes(query) ||
      contact.key_insight?.toLowerCase().includes(query)
    );
  });

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-background transition-transform duration-300 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
      {/* Header */}
      <div className="safe-top px-4 pt-4 pb-2 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 -m-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold">The Network 🌐</h1>
          </div>
          <button
            onClick={onLogout}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            title="Sign out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find friends, roles, or vibes... 🔍"
            className="input-glass pl-12 pr-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Contact list */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3 safe-bottom pb-24">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="mt-4 text-muted-foreground">Loading network...</p>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-4xl mb-4">🌐</span>
            <p className="text-muted-foreground">
              {searchQuery ? 'No matches found' : 'Your network is empty'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {searchQuery ? 'Try a different search' : 'Start snapping contacts!'}
            </p>
          </div>
        ) : (
          filteredContacts.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))
        )}
      </div>
    </div>
  );
}
