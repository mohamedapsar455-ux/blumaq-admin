import { useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { UploadImage } from './StoreImages.jsx';
import { FormCard } from './AdminComponents.jsx';

const endpoint = '/admin/content/our-story';
const customerSite = (import.meta.env.VITE_USER_SITE_URL || 'https://blumaquser.vercel.app').replace(/\/+$/, '');
const names = {
  banner: 'Story hero banner', rings: 'Rings portrait', wedding: 'Wedding portrait',
  gold: 'Gold exchange photo', solitaire: 'Solitaire photo',
};
function label(key) {
  return names[key] || (key[0].toUpperCase() + key.slice(1)).replace(/([A-Z0-9])/g, (c,i) => i ? ' '+c.toLowerCase() : c);
}

export default function OurStoryEditor() {
  const { hasPermission } = useAuth();
  const editable = hasPermission('banner.update');
  const [content, setContent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function request(save) {
    setBusy(true);
    setMessage('');
    try {
      if (save) {
        const { data } = await api.put(endpoint, content);
        setContent(current => ({ ...current, version: data.data.version }));
        setMessage('Our Story published.');
      } else {
        const { data } = await api.get(endpoint);
        setContent(data.data);
      }
    } catch (error) {
      setMessage(error.message || 'Could not update Our Story. Please retry.');
    } finally {
      setBusy(false);
    }
  }
  function change(group, key, value) {
    setContent(current => ({ ...current, [group]: { ...current[group], [key]: value } }));
    setMessage('Unpublished changes');
  }
  return <FormCard title="Our Story">
    <details onToggle={event => { if (event.currentTarget.open && !busy && !content) request(false); }}>
      <summary>Page text, photos and contact details</summary>
      <p>Use **bold text** in the About paragraph. Upload each replacement before saving. Save Our Story publishes all changes together.</p>
      {content && <fieldset disabled={busy || !editable} style={{ border:0, minWidth:0, padding:0 }}>
        <div className="customer-content-fields">
          {Object.entries(content.text).map(([key,value]) => {
            const props = { value, required:true, onChange:e=>change('text',key,e.target.value) };
            return <label key={key}>{label(key)}
              {key.endsWith('Text') ? <textarea {...props} rows={key==='aboutText'?9:4} maxLength={5000}/> :
                <input {...props} maxLength={300}/>}
            </label>;
          })}
        </div>
        <div className="slot-grid">
          {Object.entries(content.images).filter(([key]) => key !== 'pattern').map(([key,image]) => <div key={key}>
            {!image && <img loading="lazy" width="100" height="80" style={{objectFit:'contain'}} alt={label(key)}
              src={customerSite + '/assets/story/' + key + '.webp'}/>}
            <UploadImage key={image || key} label={label(key)} image={image} action="Upload image"
              apply={asset=>change('images',key,asset._id)}/>
            {image && <button type="button" className="button secondary" onClick={()=>change('images',key,null)}>Restore original</button>}
          </div>)}
        </div>
        {editable && <button type="button" className="button primary" onClick={()=>request(true)}>Save Our Story</button>}
      </fieldset>}
      <button type="button" className="button secondary" disabled={busy} onClick={()=>request(false)}>Reload published version</button>
      <p role="status">{busy ? 'Please wait…' : message}</p>
    </details>
  </FormCard>;
}
