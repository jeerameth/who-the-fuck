import { Contact } from '@/types/contact';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ContactCardProps {
  contact: Contact;
}

export function ContactCard({ contact }: ContactCardProps) {
  const displayName = contact.name || 'Processing...';
  const displayRole = contact.role 
    ? `${contact.role}${contact.company ? ` @ ${contact.company}` : ''}`
    : contact.raw_note?.substring(0, 50) || 'No details';

  const isProcessing = contact.ai_status === 'pending';

  return (
    <div className="contact-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Name */}
          <div className="flex items-center gap-2">
            <h3 className={cn(
              "font-semibold text-foreground truncate",
              isProcessing && "text-muted-foreground"
            )}>
              {displayName}
            </h3>
            {isProcessing && (
              <span className="text-lg pulse-glow">✨</span>
            )}
            {contact.linkedin_url && !isProcessing && (
              <span className="text-primary text-sm">🔗</span>
            )}
          </div>

          {/* Role/Company */}
          <p className="text-sm text-muted-foreground truncate mt-0.5">
            {displayRole}
          </p>

          {/* Key Insight */}
          {contact.key_insight && (
            <p className="text-sm text-foreground/80 mt-2 line-clamp-2">
              💡 {contact.key_insight}
            </p>
          )}
        </div>

        {/* LinkedIn link */}
        {contact.linkedin_url && (
          <a
            href={contact.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 glass rounded-xl text-primary hover:bg-white/10 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
}
