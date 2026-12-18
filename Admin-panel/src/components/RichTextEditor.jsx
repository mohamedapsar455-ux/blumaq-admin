import { useEffect, useRef, useState } from 'react';
import { Bold, Code2, Heading2, Heading3, Italic, Link2, List, ListOrdered, Pilcrow, RemoveFormatting, Unlink } from 'lucide-react';

// Small formatting editor for blog articles. It edits HTML in place (the website shows it through an
// allow-list of safe tags) and can switch to the raw HTML for pasting or fixing markup.
const TOOLS = [
  { icon: Pilcrow, label: 'Paragraph', run: () => document.execCommand('formatBlock', false, 'p') },
  { icon: Heading2, label: 'Heading', run: () => document.execCommand('formatBlock', false, 'h2') },
  { icon: Heading3, label: 'Sub-heading', run: () => document.execCommand('formatBlock', false, 'h3') },
  { icon: Bold, label: 'Bold', run: () => document.execCommand('bold') },
  { icon: Italic, label: 'Italic', run: () => document.execCommand('italic') },
  { icon: List, label: 'Bulleted list', run: () => document.execCommand('insertUnorderedList') },
  { icon: ListOrdered, label: 'Numbered list', run: () => document.execCommand('insertOrderedList') },
  { icon: Link2, label: 'Add link', run: () => { const url = window.prompt('Link address (for example https://blumaqdiamonds.com/shop)'); if (url) document.execCommand('createLink', false, url.trim()); } },
  { icon: Unlink, label: 'Remove link', run: () => document.execCommand('unlink') },
  { icon: RemoveFormatting, label: 'Clear formatting', run: () => document.execCommand('removeFormat') },
];

export default function RichTextEditor({ value, onChange, label = 'Content', disabled = false }) {
  const area = useRef(null);
  const [source, setSource] = useState(false);

  // Load outside changes (a different post, Reset) into the editable area without moving the caret while typing.
  useEffect(() => {
    if (!source && area.current && area.current.innerHTML !== value) area.current.innerHTML = value || '';
  }, [value, source]);

  const apply = (tool) => {
    if (disabled || source) return;
    area.current?.focus();
    tool.run();
    onChange(area.current?.innerHTML || '');
  };

  return <div className={`rte${disabled ? ' disabled' : ''}`}>
    <div className="rte-bar" role="toolbar" aria-label={`${label} formatting`}>
      {TOOLS.map((tool) => <button key={tool.label} type="button" title={tool.label} aria-label={tool.label} disabled={disabled || source}
        onMouseDown={(event) => event.preventDefault()} onClick={() => apply(tool)}><tool.icon aria-hidden="true" /></button>)}
      <span className="rte-gap" />
      <button type="button" className={`rte-source${source ? ' on' : ''}`} aria-pressed={source} disabled={disabled} onClick={() => setSource(!source)}>
        <Code2 aria-hidden="true" />{source ? 'Back to editor' : 'HTML'}
      </button>
    </div>
    {source
      ? <textarea className="rte-html" aria-label={`${label} HTML`} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} spellCheck={false} />
      : <div ref={area} className="rte-area" role="textbox" aria-multiline="true" aria-label={label} contentEditable={!disabled} suppressContentEditableWarning
          onInput={() => onChange(area.current?.innerHTML || '')} />}
  </div>;
}
