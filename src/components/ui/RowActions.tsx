import type { ReactNode } from 'react';

export function RowActions({ children }: { children: ReactNode }) {
  return <div className="row-actions">{children}</div>;
}