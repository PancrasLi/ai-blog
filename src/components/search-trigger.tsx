'use client';

import { Search } from 'lucide-react';
import { openSearchDialog } from '@/components/search-dialog';

export function SearchTriggerButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={openSearchDialog}
      className="btn-min btn-min-primary px-5"
    >
      <Search className="h-4 w-4" aria-hidden="true" />
      {label}
      <kbd className="ml-1 hidden rounded border border-primary-foreground/20 bg-primary-foreground/10 px-1.5 py-0.5 font-sans text-[10px] sm:inline-flex">
        ⌘K
      </kbd>
    </button>
  );
}
