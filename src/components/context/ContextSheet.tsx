import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ContextSheetProps {
  isOpen: boolean;
  hasLinkedIn: boolean;
  onSave: (note: string) => void;
  onRetake: () => void;
}

export function ContextSheet({ isOpen, hasLinkedIn, onSave, onRetake }: ContextSheetProps) {
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus textarea when sheet opens
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 300);
    }
  }, [isOpen]);

  // Reset note when sheet closes
  useEffect(() => {
    if (!isOpen) {
      setNote('');
      setIsSaving(false);
    }
  }, [isOpen]);

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(note);
    setIsSaving(false);
  };

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ease-out",
        isOpen ? "translate-y-0" : "translate-y-full"
      )}
    >
      {/* Backdrop */}
      <div 
        className={cn(
          "absolute inset-0 -top-screen bg-black/60 transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onRetake}
        style={{ top: '-100vh' }}
      />
      
      {/* Sheet content */}
      <div className="relative glass rounded-t-3xl safe-bottom">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1 rounded-full bg-white/20" />
        </div>

        <div className="px-6 pb-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-muted-foreground text-sm font-medium">
              Brain Dump 🧠
            </h2>
            <button
              onClick={onRetake}
              className="p-2 -m-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* LinkedIn badge */}
          {hasLinkedIn && (
            <div className="mb-4 animate-fade-in">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/20 text-primary text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-primary" />
                LinkedIn Attached 🔗
              </span>
            </div>
          )}

          {/* Text input */}
          <textarea
            ref={textareaRef}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Who is this? What do they need? 🍜"
            className="input-glass min-h-[120px] resize-none mb-4"
            rows={4}
          />

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onRetake}
              className="flex-1 py-3 px-4 rounded-full border border-white/20 text-muted-foreground 
                       font-medium hover:bg-white/5 active:scale-98 transition-all"
            >
              Retake ↩️
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-[2] py-3 px-4 rounded-full bg-foreground text-background 
                       font-semibold hover:bg-foreground/90 active:scale-98 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : 'Got it ⚡'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
