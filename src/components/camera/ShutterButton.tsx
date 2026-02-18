interface ShutterButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function ShutterButton({ onClick, disabled = false }: ShutterButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="shutter-button relative group"
      aria-label="Capture"
    >
      {/* Inner circle */}
      <div className="absolute inset-2 rounded-full bg-white group-active:bg-white/90 transition-colors" />
      
      {/* Pulse ring on hover/focus */}
      <div className="absolute inset-0 rounded-full border-2 border-white/30 group-hover:animate-pulse-ring" />
    </button>
  );
}
