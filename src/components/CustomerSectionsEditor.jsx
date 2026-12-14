import { UploadImage } from './StoreImages.jsx';
import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState } from './AdminComponents.jsx';

const fields = [
  ['reviewsUrl', 'Read reviews URL'],
  ['writeReviewUrl', 'Write a review URL'],
  ['instagramUrl', 'Instagram profile URL'],
];
const endpoint = '/admin/content/customer-sections';

export default function CustomerSectionsEditor() {
  const { hasPermission } = useAuth();
  const [content, setContent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const canEdit = hasPermission('banner.update');

  const load = useCallback(async () => {
    setError('');
    setMessage('');
    try {
      const { data } = await api.get(endpoint);
      setContent(data.data);
    } catch (err) {
      if (err.status === 404) setContent({ readOnly: true });
      else setError(err.message);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const setField = (key, value) => setContent((current) => ({ ...current, [key]: value }));
  const changeRow = (key, index, field, value) => setField(key, content[key].map((row, i) => i === index ? { ...row, [field]: value } : row));
  const removeRow = (key, index) => setField(key, content[key].filter((_, i) => i !== index));

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { reviewsUrl, writeReviewUrl, instagramUrl, faq, videos, version } = content;
      const { data } = await api.put(endpoint, {
        reviewsUrl, writeReviewUrl, instagramUrl, faq, version,
        videos: videos.map(({ video, poster, caption }) => ({ video, poster: poster || undefined, caption })),
      });
      setField('version', data.data.version);
      setMessage('Homepage reviews, reels and FAQs updated.');
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <FormCard title="Homepage reviews, reels and FAQs">
      {error && <ErrorState message={error} onRetry={load} />}
      {message && <p role="status">{message}</p>}
      {!content && !error && <LoadingState />}
      {content?.readOnly && <p>Review, reel and FAQ editing is unavailable on this server.</p>}
      {content && !content.readOnly && (
        <form className="content-form" onSubmit={save}>
          <fieldset className="customer-content-fields" disabled={!canEdit || saving}>
            <legend>Review and social links</legend>
            {fields.map(([key, label]) => (
              <label key={key}>{label}<input type="url" required maxLength={500} value={content[key]} onChange={(event) => setField(key, event.target.value)} /></label>
            ))}
          </fieldset>
          <fieldset className="customer-content-fields" disabled={!canEdit || saving}>
            <legend>Reels</legend>
            {content.videos.map((reel, index) => (
              <div className="customer-content-row" key={index}>
                <label>{`Reel ${index + 1} video`}
                  <select required value={reel.video} onChange={(event) => changeRow('videos', index, 'video', event.target.value)}>
                    <option value="">Select a video</option>
                    {content.videoAssets.map(({ _id, originalFilename, filename }) => <option key={_id} value={_id}>{originalFilename || filename}</option>)}
                  </select>
                </label>
                <label>Thumbnail
                  <select value={reel.poster || ''} onChange={(event) => changeRow('videos', index, 'poster', event.target.value)}>
                    <option value="">No thumbnail</option>
                    {content.posterAssets.map(({ _id, originalFilename, filename }) => <option key={_id} value={_id}>{originalFilename || filename}</option>)}
                  </select>
                </label>
                <UploadImage label="Upload reel cover" type="video_thumbnail" action="Use as cover" apply={asset => {
                  setField('posterAssets', [asset, ...content.posterAssets.filter(item => item._id !== asset._id)]);
                  changeRow('videos', index, 'poster', asset._id);
                }} />
                <label>Caption<input required maxLength={160} value={reel.caption || ''} onChange={(event) => changeRow('videos', index, 'caption', event.target.value)} /></label>
                <button type="button" className="button secondary" onClick={() => removeRow('videos', index)}>Remove reel</button>
              </div>
            ))}
            <button type="button" className="button secondary" disabled={content.videos.length >= 12} onClick={() => setField('videos', [...content.videos, { video: '', caption: '' }])}>Add reel</button>
          </fieldset>
          <fieldset className="customer-content-fields" disabled={!canEdit || saving}>
            <legend>Frequently asked questions</legend>
            {content.faq.map(({ question, answer }, index) => (
              <div className="customer-content-row" key={index}>
                <label>{`Question ${index + 1}`}<input required maxLength={180} value={question} onChange={(event) => changeRow('faq', index, 'question', event.target.value)} /></label>
                <label>Answer<textarea required maxLength={2000} rows={2} value={answer} onChange={(event) => changeRow('faq', index, 'answer', event.target.value)} /></label>
                <button type="button" className="button secondary" onClick={() => removeRow('faq', index)}>Remove FAQ</button>
              </div>
            ))}
            <button type="button" className="button secondary" disabled={content.faq.length >= 30} onClick={() => setField('faq', [...content.faq, { question: '', answer: '' }])}>Add FAQ</button>
          </fieldset>
          <button className="button" disabled={!canEdit || saving || !content.faq.length || !content.videos.length}>{saving ? 'Saving…' : 'Save homepage sections'}</button>
        </form>
      )}
    </FormCard>
  );
}
