import { Contact } from '@/types/contact';
import { formatDistanceToNow } from 'date-fns';
import { Link2, User, Search } from 'lucide-react';

interface LastContactPillProps {
  contact: Contact | null;
  onClick: () => void;
}

export function LastContactPill({ contact, onClick }: LastContactPillProps) {
  if (!contact) {
    return (
      <button
        onClick={onClick}
        className="glass-pill text-muted-foreground flex items-center gap-2 hover:bg-white/20 transition-all"
      >
        <Search className="w-4 h-4" />
        <span>No contacts yet</span>
      </button>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(contact.created_at), { addSuffix: false });
  const displayName = contact.name?.split(' ')[0] || 'Unknown';
  const hasLinkedIn = !!contact.linkedin_url;

  return (
    <button
      onClick={onClick}
      className="glass-pill flex items-center gap-2 text-foreground hover:bg-white/20 transition-all"
    >
      <span className="text-muted-foreground text-xs">Last:</span>
      <span className="font-medium truncate max-w-[120px]">{displayName}</span>
      {hasLinkedIn ? (
        <Link2 className="w-3.5 h-3.5 text-primary" />
      ) : (
        <User className="w-3.5 h-3.5 text-muted-foreground" />
      )}
      <span className="text-muted-foreground text-xs">• {timeAgo}</span>
    </button>
  );
}
