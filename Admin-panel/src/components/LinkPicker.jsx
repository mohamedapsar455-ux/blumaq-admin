import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { isSafeLink } from './mediaLinks.js';

// Where a banner, collection card or popup button sends shoppers: a tag page, a category page,
// a common page, or any custom site path / https link.
const PAGES = [
  { value: '/', label: 'Home page' },
  { value: '/shop', label: 'All jewellery' },
  { value: '/categories', label: 'All categories' },
  { value: '/our-story', label: 'Our Story' },
  { value: '/contact', label: 'Contact / store' },
];

const tagLink = (name) => `/shop?tag=${encodeURIComponent(name)}`;

function linkTarget(link) {
  if (!link) return '';
  if (PAGES.some((page) => page.value === link)) return `page:${link}`;
  const tag = /^\/shop\?tag=([^&#]+)$/.exec(link);
  if (tag) { try { return `tag:${decodeURIComponent(tag[1].replace(/\+/g, ' '))}`; } catch { return 'custom'; } }
  const category = /^\/category\/([a-z0-9-]+)$/.exec(link);
  return category ? `category:${category[1]}` : 'custom';
}


let optionsRequest = null;
function loadOptions() {
  optionsRequest ??= Promise.all([
    api.get('/tags/admin/list').then(({ data }) => data.data.filter((tag) => tag.status === 'active')).catch(() => []),
    api.get('/categories').then(({ data }) => data.data || []).catch(() => []),
  ]).finally(() => { setTimeout(() => { optionsRequest = null; }, 30000); });
  return optionsRequest;
}

export default function LinkPicker({ label = 'Goes to', value, onChange, allowEmpty = true, emptyLabel = 'No link', disabled = false }) {
  const [tags, setTags] = useState([]);
  const [categories, setCategories] = useState([]);
  const [custom, setCustom] = useState(() => linkTarget(value) === 'custom');
  useEffect(() => {
    let live = true;
    loadOptions().then(([tagList, categoryList]) => { if (live) { setTags(tagList); setCategories(categoryList); } });
    return () => { live = false; };
  }, []);

  const target = custom ? 'custom' : linkTarget(value);
  const known = !target || target === 'custom' || target.startsWith('page:')
    || (target.startsWith('tag:') ? tags.some((tag) => `tag:${tag.name}` === target) : categories.some((cat) => `category:${cat.slug}` === target));

  function choose(next) {
    if (next === 'custom') { setCustom(true); onChange(linkTarget(value) === 'custom' ? value : ''); return; }
    setCustom(false);
    if (!next) onChange('');
    else if (next.startsWith('page:')) onChange(next.slice(5));
    else if (next.startsWith('tag:')) onChange(tagLink(next.slice(4)));
    else if (next.startsWith('category:')) onChange(`/category/${next.slice(9)}`);
  }

  return <div className="link-picker">
    <label>{label}
      <select value={target} disabled={disabled} onChange={(event) => choose(event.target.value)}>
        {allowEmpty ? <option value="">{emptyLabel}</option> : !target && <option value="" disabled>Choose where it goes</option>}
        {!known && <option value={target}>{value}</option>}
        <optgroup label="Pages">{PAGES.map((page) => <option key={page.value} value={`page:${page.value}`}>{page.label}</option>)}</optgroup>
        {tags.length > 0 && <optgroup label="Tags">{tags.map((tag) => <option key={tag._id} value={`tag:${tag.name}`}>{tag.name}</option>)}</optgroup>}
        {categories.length > 0 && <optgroup label="Categories">{categories.map((cat) => <option key={cat._id} value={`category:${cat.slug}`}>{cat.name}</option>)}</optgroup>}
        <option value="custom">Custom link…</option>
      </select>
    </label>
    {target === 'custom'
      ? <label>Custom link<input value={value || ''} disabled={disabled} maxLength={500} placeholder="/shop?price=u25 or https://…" onChange={(event) => onChange(event.target.value)} />
        {!isSafeLink(value) && <small className="link-picker-error">Use a site path starting with / or a full https:// link.</small>}</label>
      : value ? <small className="link-picker-preview">Opens <code>{value}</code></small> : null}
  </div>;
}
