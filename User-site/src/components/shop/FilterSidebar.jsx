import { useMemo } from 'react';

const PRICE_RANGES = [
  { key: 'u25', label: 'Under ₹25,000' },
  { key: '25-50', label: '₹25,000 – ₹50,000' },
  { key: '50-1l', label: '₹50,000 – ₹1 Lakh' },
  { key: '1l-2l', label: '₹1 – 2 Lakh' },
  { key: '2l', label: 'Above ₹2 Lakh' },
];

const METALS = ['18K Yellow Gold', '18K Rose Gold', '22K Gold'];

const TAGS = ['Bestseller', 'New', 'Bridal', 'Signature', 'Gift', 'For Him'];

export default function FilterSidebar({ categories, filters, facets, onFilterChange }) {
  const catItems = useMemo(
    () => (categories || []).map((c) => ({ key: c.slug, label: c.name, count: c.productCount })),
    [categories],
  );

  return (
    <>
      <div className="sh5">Filter by</div>

      <FilterGroup
        title="Category"
        items={catItems}
        activeValues={filters.cat}
        onToggle={(v) => onFilterChange('cat', v)}
      />

      <FilterGroup
        title="Price"
        items={PRICE_RANGES.map((r) => ({ ...r, count: facets.price?.[r.key] }))}
        activeValues={filters.price}
        onToggle={(v) => onFilterChange('price', v)}
      />

      <FilterGroup
        title="Metal"
        items={METALS.map((m) => ({ key: m, label: m, count: facets.metal && (facets.metal[m] ?? 0) }))}
        activeValues={filters.metal}
        onToggle={(v) => onFilterChange('metal', v)}
      />

      <FilterGroup
        title="Collection"
        items={TAGS.map((t) => ({ key: t, label: t, count: facets.tag && (facets.tag[t] ?? 0) }))}
        activeValues={filters.tag}
        onToggle={(v) => onFilterChange('tag', v)}
      />
    </>
  );
}

function FilterGroup({ title, items, activeValues, onToggle }) {
  return (
    <div className="fgrp">
      <h5>{title}</h5>
      {items.map((item) => (
        <label key={item.key}>
          <input
            type="checkbox"
            checked={activeValues.includes(item.key)}
            onChange={() => onToggle(item.key)}
          />
          {item.label}
          {item.count != null && <span>({item.count})</span>}
        </label>
      ))}
    </div>
  );
}

export { PRICE_RANGES, METALS, TAGS };
