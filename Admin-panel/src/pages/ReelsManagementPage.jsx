import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Film, Link2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, LoadingState, PageHeader } from '../components/AdminComponents.jsx';

const endpoint = '/admin/content/customer-sections';
const videoUrl = (id) => `${api.defaults.baseURL}/assets/${id}`;
const defaultHeading = 'Watch the sparkle';
const MAX_REELS = 12;
const MAX_VIDEO_MB = 50;

// Same rule as the backend: instagram.com post, reel or tv links only.
const INSTAGRAM_REEL = /^https:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(reels?|p|tv)\/([A-Za-z0-9_-]{5,40})\/?(?:[?#].*)?$/;
function normalizeInstagramUrl(value) {
  const match = String(value || '').trim().match(INSTAGRAM_REEL);
  if (!match) return null;
  const [, kind, code] = match;
  return `https://www.instagram.com/${kind === 'reels' ? 'reel' : kind}/${code}/`;
}
const instagramEmbedUrl = (url) => `${normalizeInstagramUrl(url)}embed/`;

const reelSource = (reel) => (reel.instagramUrl ? 'instagram' : 'upload');
const toPayload = (reels) => reels.map(({ video, instagramUrl, poster, heading, content, caption }) => {
  const title = (heading || caption || '').trim();
  const base = { heading: title, content: content?.trim() || '', caption: title };
  return instagramUrl ? { ...base, instagramUrl } : { ...base, video, poster: poster || undefined };
});

function ReelPreview({ reel, interactive = false }) {
  if (reel.instagramUrl && normalizeInstagramUrl(reel.instagramUrl)) {
    return <iframe className={interactive ? '' : 'reel-embed-static'} src={instagramEmbedUrl(reel.instagramUrl)} title={reel.heading || 'Instagram reel'}
      loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen scrolling="no" tabIndex={interactive ? 0 : -1} />;
  }
  if (reel.video) return <video src={videoUrl(reel.video)} muted loop playsInline preload="metadata" controls={interactive} autoPlay={interactive} />;
  return <div className="reel-preview-empty"><Film aria-hidden="true" /><span>No video yet</span></div>;
}

function ReelDialog({ draft, onChange, onClose, onSubmit, onUpload, uploading, progress, canUpload, isNew }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (draft && !node.open) node.showModal();
    if (!draft && node.open) node.close();
  }, [draft]);

  const instagramValid = draft?.source === 'instagram' && Boolean(normalizeInstagramUrl(draft.instagramUrl));
  const ready = draft && draft.heading?.trim() && (draft.source === 'instagram' ? instagramValid : draft.video) && !uploading;

  return <dialog ref={dialog} className="reel-dialog" aria-labelledby="reel-dialog-title" onCancel={(event) => { event.preventDefault(); if (!uploading) onClose(); }}>
    {draft && <>
      <header className="reel-dialog-head">
        {draft.source && isNew && <button type="button" className="reel-icon-button" aria-label="Back to video source" disabled={uploading}
          onClick={() => onChange({ source: null })}><ArrowLeft aria-hidden="true" /></button>}
        <div>
          <h2 id="reel-dialog-title">{!draft.source ? 'Add a reel' : isNew ? (draft.source === 'instagram' ? 'Add from Instagram' : 'Upload a video') : 'Edit reel'}</h2>
          <p>{!draft.source ? 'Where is the video coming from?' : 'Add the video, then a heading shown on the homepage.'}</p>
        </div>
        <button type="button" className="reel-icon-button" aria-label="Close" disabled={uploading} onClick={onClose}><X aria-hidden="true" /></button>
      </header>

      {!draft.source ? <div className="reel-source-options">
        <button type="button" className="reel-source-option" onClick={() => onChange({ source: 'instagram' })}>
          <span className="reel-source-icon instagram"><Camera aria-hidden="true" /></span>
          <strong>Instagram link</strong>
          <span>Paste the link of a reel or post from Instagram.</span>
        </button>
        <button type="button" className="reel-source-option" disabled={!canUpload} onClick={() => onChange({ source: 'upload' })}>
          <span className="reel-source-icon"><Upload aria-hidden="true" /></span>
          <strong>Upload a video</strong>
          <span>{canUpload ? `MP4 or WebM file, up to ${MAX_VIDEO_MB} MB.` : 'You do not have permission to upload videos.'}</span>
        </button>
      </div> : <form className="reel-dialog-body" onSubmit={(event) => { event.preventDefault(); if (ready) onSubmit(); }}>
        <div className="reel-dialog-preview"><ReelPreview reel={draft.source === 'instagram' ? { ...draft, instagramUrl: instagramValid ? draft.instagramUrl : '' } : { ...draft, instagramUrl: '' }} interactive /></div>
        <div className="reel-dialog-fields">
          {draft.source === 'instagram' ? <label>Instagram link
            <div className="reel-url-field"><Link2 aria-hidden="true" />
              <input autoFocus type="url" inputMode="url" placeholder="https://www.instagram.com/reel/…" value={draft.instagramUrl || ''}
                onChange={(event) => onChange({ instagramUrl: event.target.value })} /></div>
            {draft.instagramUrl && !instagramValid
              ? <small className="reel-field-error">Paste a link to an Instagram reel or post, for example https://www.instagram.com/reel/ABC123/</small>
              : <small>The post must be public for it to show on the website.</small>}
          </label> : <label>Video file
            <span className="reel-file-drop">
              <Upload aria-hidden="true" />
              <span>{uploading ? (progress || 'Starting upload…') : draft.video ? (draft.fileName || 'Video uploaded') + ' · choose another to replace' : 'Choose an MP4 or WebM file'}</span>
              <input type="file" accept="video/mp4,video/webm" disabled={!canUpload || uploading} onChange={onUpload} />
            </span>
          </label>}
          <label>Heading
            <input required maxLength={100} value={draft.heading || ''} placeholder="For example: The Blumaq sparkle" onChange={(event) => onChange({ heading: event.target.value })} />
          </label>
          <label>Description <span className="reel-optional">optional</span>
            <textarea maxLength={500} rows={3} value={draft.content || ''} placeholder="A short line shown under the heading" onChange={(event) => onChange({ content: event.target.value })} />
          </label>
          <div className="reel-dialog-actions">
            <button type="button" className="button secondary" disabled={uploading} onClick={onClose}>Cancel</button>
            <button className="button" disabled={!ready}>{isNew ? 'Add reel' : 'Update reel'}</button>
          </div>
        </div>
      </form>}
    </>}
  </dialog>;
}

export function ReelsManagementPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('banner.update');
  const canUpload = hasPermission('asset.upload');
  const canDelete = hasPermission('asset.delete');
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [draft, setDraft] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const busy = saving || uploading;

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get(endpoint);
      setContent({
        ...data.data,
        reelsHeading: data.data.reelsHeading || defaultHeading,
        reelsDescription: data.data.reelsDescription || '',
        videos: (data.data.videos || []).map((reel) => ({ ...reel, heading: reel.heading || reel.caption || '', content: reel.content || '' })),
      });
      setDirty(false);
    } catch (err) { setError(err.message || 'Could not load reels.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);

  const update = (changes) => { setContent((current) => ({ ...current, ...changes(current) })); setDirty(true); setMessage(''); };
  const moveVideo = (index, offset) => update((current) => {
    const videos = [...current.videos];
    const target = index + offset;
    if (target < 0 || target >= videos.length) return {};
    [videos[index], videos[target]] = [videos[target], videos[index]];
    return { videos };
  });

  const openNew = () => { setError(''); setDraft({ index: null, source: null, video: '', instagramUrl: '', heading: '', content: '' }); };
  const openEdit = (index) => { setError(''); const reel = content.videos[index]; setDraft({ ...reel, index, source: reelSource(reel) }); };
  const changeDraft = (changes) => setDraft((current) => ({ ...current, ...changes }));

  function submitDraft() {
    const { index, source, video, instagramUrl, poster, heading, content: text, fileName } = draft;
    const reel = source === 'instagram'
      ? { instagramUrl: normalizeInstagramUrl(instagramUrl), heading: heading.trim(), content: text?.trim() || '' }
      : { video, poster, heading: heading.trim(), content: text?.trim() || '', fileName };
    update((current) => ({
      videos: index === null ? [...current.videos, reel] : current.videos.map((row, i) => (i === index ? reel : row)),
    }));
    setDraft(null);
    setMessage(index === null ? 'Reel added. Save changes to publish it on the website.' : 'Reel updated. Save changes to publish it on the website.');
  }

  async function uploadVideo(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!['video/mp4', 'video/webm'].includes(file.type) && !['mp4', 'webm'].includes(fileExtension)) { setError('Choose an MP4 or WebM video.'); return; }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) { setError(`Video must be ${MAX_VIDEO_MB} MB or smaller.`); return; }
    setUploading(true); setError('');
    let uploadId;
    try {
      const started = await api.post('/assets/admin/video-uploads', { filename: file.name, size: file.size });
      ({ uploadId } = started.data.data);
      const { chunkSize, chunkCount } = started.data.data;
      let nextChunk = 0;
      let completedChunks = 0;
      let workerError = null;
      const uploadWorker = async () => {
        while (!workerError && nextChunk < chunkCount) {
          const chunkIndex = nextChunk;
          nextChunk += 1;
          const part = file.slice(chunkIndex * chunkSize, Math.min(file.size, (chunkIndex + 1) * chunkSize));
          try {
            await api.post(`/assets/admin/video-uploads/${uploadId}/chunks/${chunkIndex}`, part, {
              headers: { 'Content-Type': 'application/octet-stream' }, timeout: 120000,
            });
          } catch (err) { workerError = err; throw err; }
          completedChunks += 1;
          setProgress(`Uploading ${Math.round((completedChunks / chunkCount) * 100)}%`);
        }
      };
      const workerResults = await Promise.allSettled(Array.from({ length: Math.min(3, chunkCount) }, uploadWorker));
      const failedWorker = workerResults.find((result) => result.status === 'rejected');
      if (failedWorker) throw failedWorker.reason;
      setProgress('Finishing upload…');
      const { data } = await api.post(`/assets/admin/video-uploads/${uploadId}/complete`, {}, { timeout: 120000 });
      const asset = data.data;
      setContent((current) => ({ ...current, videoAssets: [asset, ...(current.videoAssets || []).filter((item) => item._id !== asset._id)] }));
      setDraft((current) => current && ({
        ...current, video: asset._id, poster: undefined, fileName: file.name,
        heading: current.heading || file.name.replace(/\.[^.]+$/, '').slice(0, 100),
      }));
    } catch (err) {
      if (uploadId) await api.delete(`/assets/admin/video-uploads/${uploadId}`).catch(() => {});
      setError(err.message || 'Video upload failed.');
    } finally { setUploading(false); setProgress(''); }
  }

  async function save() {
    if (!content.videos.length) { setError('Add at least one reel before saving.'); return; }
    if (content.videos.some((reel) => !reel.heading?.trim() || !(reel.video || reel.instagramUrl))) {
      setError('Every reel needs a video or Instagram link and a heading.');
      return;
    }
    setSaving(true); setError(''); setMessage('');
    try {
      const { reviewsUrl, writeReviewUrl, instagramUrl, faq, videos, version, reelsHeading, reelsDescription } = content;
      const { data } = await api.put(endpoint, { reviewsUrl, writeReviewUrl, instagramUrl, faq, version, reelsHeading, reelsDescription, videos: toPayload(videos) });
      setContent((current) => ({ ...current, version: data.data.version }));
      setDirty(false);
      setMessage('Changes saved and published on the website.');
    } catch (err) { setError(err.message || 'Could not save reels.'); }
    finally { setSaving(false); }
  }

  async function deleteVideo(index) {
    const reel = content.videos[index];
    const remaining = content.videos.filter((_, i) => i !== index);
    if (!remaining.length) { setError('Keep at least one reel on the homepage.'); return; }
    const asset = reel.video && content.videoAssets.find((item) => item._id === reel.video);
    if (!asset) {
      if (!window.confirm(`Remove “${reel.heading || 'this reel'}” from the homepage?`)) return;
      update(() => ({ videos: remaining }));
      setMessage('Reel removed. Save changes to update the website.');
      return;
    }
    if (!window.confirm(`Delete “${asset.originalFilename || asset.filename}” and remove it from the homepage? This saves your other changes too.`)) return;
    setSaving(true); setError(''); setMessage('');
    try {
      const { reviewsUrl, writeReviewUrl, instagramUrl, faq, reelsHeading, reelsDescription } = content;
      const saved = await api.put(endpoint, {
        reviewsUrl, writeReviewUrl, instagramUrl, faq, reelsHeading, reelsDescription, version: content.version, videos: toPayload(remaining),
      });
      await api.delete(`/assets/admin/videos/${asset._id}`);
      setContent((current) => ({
        ...current, version: saved.data.data.version, videos: remaining,
        videoAssets: current.videoAssets.filter((item) => item._id !== asset._id),
      }));
      setDirty(false);
      setMessage('Video deleted and homepage updated.');
    } catch (err) {
      setError(err.message || 'Could not delete video. It may still be used elsewhere.');
      await load();
    } finally { setSaving(false); }
  }

  const fileNameFor = (reel) => reel.fileName || content.videoAssets?.find((asset) => asset._id === reel.video)?.originalFilename || 'Uploaded video';
  const full = content?.videos.length >= MAX_REELS;

  return <main className="admin-page reels-management-page">
    <PageHeader title="Reels Videos" subtitle="The video strip shown above Shop by category on the homepage.">
      {content && !content.readOnly && <button type="button" className="button secondary" disabled={!canEdit || busy || full} onClick={openNew}><Plus aria-hidden="true" />Add reel</button>}
    </PageHeader>
    {error && <ErrorState message={error} onRetry={load} />}
    {message && <p className="reels-feedback" role="status">{message}</p>}
    {loading ? <LoadingState /> : content?.readOnly ? <section className="reels-panel"><h2>Reels unavailable</h2><p>The reels editor is unavailable on this server.</p></section> : content && <>
      <section className="reels-panel">
        <div className="reels-panel-head"><h2>Section text</h2><p>Shown above the videos on the homepage.</p></div>
        <div className="reels-section-settings">
          <label>Heading<input maxLength={100} value={content.reelsHeading} disabled={!canEdit || busy}
            onChange={(event) => { const value = event.target.value; update(() => ({ reelsHeading: value })); }} /></label>
          <label>Description <span className="reel-optional">optional</span><textarea maxLength={500} rows={2} value={content.reelsDescription} disabled={!canEdit || busy}
            placeholder="A short introduction for your videos" onChange={(event) => { const value = event.target.value; update(() => ({ reelsDescription: value })); }} /></label>
        </div>
      </section>

      <section className="reels-panel">
        <div className="reels-panel-head">
          <h2>Videos <span className="reels-count">{content.videos.length} / {MAX_REELS}</span></h2>
          <p>Shown in this order on the homepage. Use the arrows to reorder.</p>
        </div>
        <div className="reels-grid">
          {content.videos.map((reel, index) => <article className="reel-tile" key={`${reel.video || reel.instagramUrl || 'new'}-${index}`}>
            <div className="reel-tile-media">
              <ReelPreview reel={reel} />
              <span className={`reel-badge ${reelSource(reel)}`}>{reel.instagramUrl ? <><Camera aria-hidden="true" />Instagram</> : <><Film aria-hidden="true" />Uploaded</>}</span>
              <span className="reel-position">{index + 1}</span>
            </div>
            <div className="reel-tile-body">
              <strong>{reel.heading || 'No heading yet'}</strong>
              {reel.content && <p>{reel.content}</p>}
              <span className="reel-source-line" title={reel.instagramUrl || fileNameFor(reel)}>{reel.instagramUrl ? reel.instagramUrl.replace('https://www.', '') : fileNameFor(reel)}</span>
            </div>
            <div className="reel-tile-actions">
              <button type="button" className="reel-icon-button" aria-label={`Move video ${index + 1} earlier`} disabled={!canEdit || busy || index === 0} onClick={() => moveVideo(index, -1)}><ArrowLeft aria-hidden="true" /></button>
              <button type="button" className="reel-icon-button" aria-label={`Move video ${index + 1} later`} disabled={!canEdit || busy || index === content.videos.length - 1} onClick={() => moveVideo(index, 1)}><ArrowRight aria-hidden="true" /></button>
              <span className="reel-actions-gap" />
              <button type="button" className="reel-icon-button" aria-label={`Edit video ${index + 1}`} disabled={!canEdit || busy} onClick={() => openEdit(index)}><Pencil aria-hidden="true" /></button>
              <button type="button" className="reel-icon-button danger" aria-label={`Delete video ${index + 1}`} disabled={!canDelete || busy || content.videos.length <= 1} onClick={() => deleteVideo(index)}><Trash2 aria-hidden="true" /></button>
            </div>
          </article>)}
          {!full && canEdit && <button type="button" className="reel-add-tile" disabled={busy} onClick={openNew}>
            <span><Plus aria-hidden="true" /></span><strong>Add reel</strong><small>Instagram link or video file</small>
          </button>}
        </div>
      </section>

      <div className={`reels-save-bar${dirty ? ' dirty' : ''}`}>
        <span>{dirty ? 'You have unsaved changes' : 'All changes are published'}</span>
        <button type="button" className="button" disabled={!canEdit || busy || !dirty || !content.videos.length} onClick={save}>{saving ? 'Saving…' : 'Save and publish'}</button>
      </div>
    </>}
    <ReelDialog draft={draft} isNew={draft?.index === null} onChange={changeDraft} onClose={() => setDraft(null)} onSubmit={submitDraft}
      onUpload={uploadVideo} uploading={uploading} progress={progress} canUpload={canUpload} />
  </main>;
}
