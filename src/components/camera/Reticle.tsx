import { cn } from '@/lib/utils';

interface ReticleProps {
  detected?: boolean;
}

export function Reticle({ detected = false }: ReticleProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Corner brackets style reticle */}
      <div 
        className={cn(
          "relative w-52 h-52 transition-all duration-300",
          detected && "scale-105"
        )}
      >
        {/* Top Left */}
        <div 
          className={cn(
            "absolute top-0 left-0 w-12 h-12 border-l-2 border-t-2 rounded-tl-lg transition-colors duration-200",
            detected ? "border-green-400" : "border-white/40"
          )}
        />
        
        {/* Top Right */}
        <div 
          className={cn(
            "absolute top-0 right-0 w-12 h-12 border-r-2 border-t-2 rounded-tr-lg transition-colors duration-200",
            detected ? "border-green-400" : "border-white/40"
          )}
        />
        
        {/* Bottom Left */}
        <div 
          className={cn(
            "absolute bottom-0 left-0 w-12 h-12 border-l-2 border-b-2 rounded-bl-lg transition-colors duration-200",
            detected ? "border-green-400" : "border-white/40"
          )}
        />
        
        {/* Bottom Right */}
        <div 
          className={cn(
            "absolute bottom-0 right-0 w-12 h-12 border-r-2 border-b-2 rounded-br-lg transition-colors duration-200",
            detected ? "border-green-400" : "border-white/40"
          )}
        />

        {/* Glow effect when detected */}
        {detected && (
          <div className="absolute inset-0 rounded-lg bg-green-400/10 animate-pulse" />
        )}
      </div>
    </div>
  );
}
