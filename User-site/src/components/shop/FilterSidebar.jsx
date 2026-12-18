import { useMemo } from 'react';
import { METALS, PRICE_RANGES, TAGS } from './filterOptions.js';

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
        items={METALS.map((m) => ({ key: m.key, label: m.label, count: facets.metal?.[m.key] ?? m.sourceLabels.reduce((total, label) => total + (facets.metal?.[label] ?? 0), 0) }))}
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
