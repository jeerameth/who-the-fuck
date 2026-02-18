import { Link2 } from 'lucide-react';

interface LinkFoundPillProps {
  url: string | null;
}

export function LinkFoundPill({ url }: LinkFoundPillProps) {
  const isLinkedIn = url?.includes('linkedin.com');
  
  return (
    <div className="glass-pill flex items-center gap-2 text-green-400 border-green-400/30">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
      </span>
      <Link2 className="w-4 h-4" />
      <span className="font-medium">
        {isLinkedIn ? 'LinkedIn Found' : 'Link Found'}
      </span>
    </div>
  );
}
