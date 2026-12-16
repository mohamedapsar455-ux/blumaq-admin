export default function SortDropdown({ value, onChange }) {
  return (
    <select
      id="sort"
      aria-label="Sort"
      value={value || 'pop'}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="pop">Featured</option>
      <option value="new">New arrivals</option>
      <option value="lo">Price: low to high</option>
      <option value="hi">Price: high to low</option>
    </select>
  );
}
