import { LucideIcon } from 'lucide-react';

interface FloatingButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  label: string;
}

export function FloatingButton({ icon: Icon, onClick, label }: FloatingButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fab hover:scale-105 active:scale-95 hover:bg-white/20 transition-all duration-200"
      aria-label={label}
    >
      <Icon className="w-6 h-6 text-foreground" />
    </button>
  );
}
