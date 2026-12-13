import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function CopyId({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`Copied ${value}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard copy unavailable');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy identifier ${value}`}
      title={`Copy ${value}`}
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] hover:border-[var(--ui-hairline-strong)] font-mono text-[11px] text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] transition-colors duration-150 min-w-0 max-w-full',
        className
      )}
    >
      <span className="tabular-mono break-all truncate">{value}</span>
      {copied ? (
        <Check className="w-3 h-3 text-[var(--ui-verdigris)] shrink-0" strokeWidth={2} />
      ) : (
        <Copy className="w-3 h-3 text-[var(--ui-text-muted)] shrink-0" strokeWidth={1.5} />
      )}
    </button>
  );
}
