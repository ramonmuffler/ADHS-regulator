import type { ReactNode } from 'react';

export function BibleLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return <a href={href} aria-label={label} className="bible-link">{children}</a>;
}
