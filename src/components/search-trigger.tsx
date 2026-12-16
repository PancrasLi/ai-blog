'use client';

import { Search } from 'lucide-react';
import { openSearchDialog } from '@/components/search-dialog';

export function SearchTriggerButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={openSearchDialog}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-border/80 bg-card/60 px-6 text-sm font-medium text-foreground backdrop-blur-sm transition-all duration-200 hover:border-brand/40 hover:shadow-glow-sm"
    >
      <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      {label}
      <kbd className="ml-1 rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">
        ⌘K
      </kbd>
    </button>
  );
}
