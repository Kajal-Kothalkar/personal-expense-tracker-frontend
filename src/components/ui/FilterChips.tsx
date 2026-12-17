interface FilterChipsProps {
  items: { id: string; label: string }[];
}

export function FilterChips({ items }: FilterChipsProps) {
  if (items.length === 0) return null;

  return (
    <div className="filter-chips" aria-label="Active filters">
      {items.map((item) => (
        <span key={item.id} className="filter-chip">
          {item.label}
        </span>
      ))}
    </div>
  );
}