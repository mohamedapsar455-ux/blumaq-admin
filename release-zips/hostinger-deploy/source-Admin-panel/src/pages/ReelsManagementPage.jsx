import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState, PageHeader } from '../components/AdminComponents.jsx';

const endpoint = '/admin/content/customer-sections';
const videoUrl = (id) => `${api.defaults.baseURL}/assets/${id}`;
const defaultHeading = 'Watch the sparkle';

export function ReelsManagementPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('banner.update');
  const canUpload = hasPermission('asset.upload');
  const canDelete = hasPermission('asset.delete');
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get(endpoint);
      setContent({
        ...data.data,
        reelsHeading: data.data.reelsHeading || defaultHeading,
        reelsDescription: data.data.reelsDescription || '',
        videos: (data.data.videos || []).map((reel) => ({ ...reel, heading: reel.heading || reel.caption || '', content: reel.content || '', _editing: false })),
      });
    } catch (err) { setError(err.message || 'Could not load reels.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);

  const changeVideo = (index, field, value) => setContent((current) => ({
    ...current, videos: current.videos.map((row, i) => i === index ? { ...row, [field]: value } : row),
  }));
  const moveVideo = (index, offset) => setContent((current) => {
    const videos = [...current.videos];
    const target = index + offset;
    if (target < 0 || target >= videos.length) return current;
    [videos[index], videos[target]] = [videos[target], videos[index]];
    return { ...current, videos };
  });

  async function uploadVideo(event, index) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!['video/mp4', 'video/webm'].includes(file.type) && !['mp4', 'webm'].includes(fileExtension)) { setError('Choose an MP4 or WebM video.'); return; }
    if (file.size > 50 * 1024 * 1024) { setError('Video must be 50 MB or smaller.'); return; }
    setUploadingIndex(index); setError(''); setMessage('');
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
          } catch (error) { workerError = error; throw error; }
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
      setContent((current) => ({
        ...current,
        videoAssets: [asset, ...(current.videoAssets || []).filter((item) => item._id !== asset._id)],
        videos: current.videos.map((reel, rowIndex) => rowIndex === index ? {
          ...reel, video: asset._id,
          heading: reel.heading || file.name.replace(/\.[^.]+$/, '').slice(0, 100),
        } : reel),
      }));
      setMessage('Video uploaded. Save changes to publish it on the customer site.');
    } catch (err) {
      if (uploadId) await api.delete(`/assets/admin/video-uploads/${uploadId}`).catch(() => {});
      setError(err.message || 'Video upload failed.');
    } finally { setUploadingIndex(null); setProgress(''); }
  }

  async function save(event) {
    event.preventDefault();
    if (!content.videos.length || content.videos.some((reel) => !reel.video || !reel.heading?.trim())) {
      setError('Add a video and heading to every reel before saving.');
      return;
    }
    setSaving(true); setError(''); setMessage('');
    try {
      const { reviewsUrl, writeReviewUrl, instagramUrl, faq, videos, version, reelsHeading, reelsDescription } = content;
      const { data } = await api.put(endpoint, {
        reviewsUrl, writeReviewUrl, instagramUrl, faq, version, reelsHeading, reelsDescription,
        videos: videos.map(({ video, poster, heading, content: reelContent, caption }) => ({
          video, poster: poster || undefined, heading: heading.trim(), content: reelContent?.trim() || '', caption: heading.trim() || caption,
        })),
      });
      setContent((current) => ({ ...current, version: data.data.version }));
      setMessage('Changes saved and published on the customer site.');
    } catch (err) { setError(err.message || 'Could not save reels.'); }
    finally { setSaving(false); }
  }

  async function deleteVideo(index) {
    const reel = content.videos[index];
    const asset = content.videoAssets.find((item) => item._id === reel.video);
    if (!asset) {
      setContent((current) => ({ ...current, videos: current.videos.filter((_, i) => i !== index) }));
      return;
    }
    const remaining = content.videos.filter((_, i) => i !== index);
    if (!remaining.length) { setError('Keep at least one reel on the homepage.'); return; }
    if (!window.confirm(`Delete “${asset.originalFilename || asset.filename}” and remove it from the homepage?`)) return;
    setSaving(true); setError(''); setMessage('');
    try {
      const { reviewsUrl, writeReviewUrl, instagramUrl, faq, reelsHeading, reelsDescription } = content;
      const saved = await api.put(endpoint, {
        reviewsUrl, writeReviewUrl, instagramUrl, faq, reelsHeading, reelsDescription, version: content.version,
        videos: remaining.map(({ video, poster, heading, content: reelContent, caption }) => ({
          video, poster: poster || undefined, heading: heading || caption, content: reelContent || '', caption: heading || caption,
        })),
      });
      await api.delete(`/assets/admin/videos/${asset._id}`);
      setContent((current) => ({
        ...current, version: saved.data.data.version, videos: remaining,
        videoAssets: current.videoAssets.filter((item) => item._id !== asset._id),
      }));
      setMessage('Video deleted and homepage updated.');
    } catch (err) {
      setError(err.message || 'Could not delete video. It may still be used elsewhere.');
      await load();
    } finally { setSaving(false); }
  }

  return <main className="admin-page reels-management-page">
    <PageHeader title="Reels Videos" subtitle="Update the video section shown above Shop by category on the customer homepage." />
    {error && <ErrorState message={error} onRetry={load} />}
    {message && <p className="reels-feedback" role="status">{message}</p>}
    {loading ? <LoadingState /> : content?.readOnly ? <FormCard title="Reels unavailable"><p>The reels editor is unavailable on this server.</p></FormCard> : content && <form className="reels-form" onSubmit={save}>
      <FormCard title="Video section heading and content">
        <div className="reels-section-settings">
          <label>Section heading<input maxLength={100} value={content.reelsHeading} onChange={(event) => setContent((current) => ({ ...current, reelsHeading: event.target.value }))} disabled={!canEdit || saving || uploadingIndex !== null} /></label>
          <label>Section content<textarea maxLength={500} rows={3} value={content.reelsDescription} onChange={(event) => setContent((current) => ({ ...current, reelsDescription: event.target.value }))} disabled={!canEdit || saving || uploadingIndex !== null} placeholder="Add a short introduction for your videos" /></label>
        </div>
      </FormCard>
      <FormCard title={`Homepage videos (${content.videos.length})`}>
        <p className="reels-help">Upload an MP4 or WebM video up to 50 MB. Add a heading and optional content for each video.</p>
        <div className="reels-admin-list">
          {content.videos.map((reel, index) => <article className="reels-admin-card" key={`${reel.video || 'new'}-${index}`}>
            <header><strong>Video {index + 1}</strong><div className="reels-order-actions">
              <button type="button" className="button secondary" disabled={!canEdit || saving || uploadingIndex !== null} onClick={() => changeVideo(index, '_editing', !reel._editing)}>{reel._editing ? 'Done editing' : 'Edit'}</button>
              <button type="button" className="button secondary" disabled={!canEdit || saving || uploadingIndex !== null || index === 0} onClick={() => moveVideo(index, -1)}>Move up</button>
              <button type="button" className="button secondary" disabled={!canEdit || saving || uploadingIndex !== null || index === content.videos.length - 1} onClick={() => moveVideo(index, 1)}>Move down</button>
              <button type="button" className="button secondary reels-delete-button" disabled={!canDelete || saving || uploadingIndex !== null || content.videos.length <= 1} onClick={() => deleteVideo(index)}>Delete</button>
            </div></header>
            <div className="reels-editor-grid">
              <div className="reels-video-preview">{reel.video ? <video src={videoUrl(reel.video)} controls preload="metadata" playsInline /> : <span>Video preview</span>}</div>
              {reel._editing ? <div className="reels-fields">
                  <label>Upload or replace video<input type="file" accept="video/mp4,video/webm" disabled={!canUpload || saving || uploadingIndex !== null} onChange={(event) => uploadVideo(event, index)} /></label>
                  {uploadingIndex === index && <p className="reels-upload-progress" role="status">{progress || 'Starting upload…'}</p>}
                  <label>Video heading<input required maxLength={100} value={reel.heading || ''} onChange={(event) => changeVideo(index, 'heading', event.target.value)} disabled={!canEdit || saving || uploadingIndex !== null} placeholder="For example: The Blumaq sparkle" /></label>
                  <label>Video content<textarea maxLength={500} rows={3} value={reel.content || ''} onChange={(event) => changeVideo(index, 'content', event.target.value)} disabled={!canEdit || saving || uploadingIndex !== null} placeholder="Add a short description" /></label>
                </div> : <div className="reels-details"><strong>{reel.heading || 'No heading yet'}</strong><p>{reel.content || 'No additional content'}</p><span>{content.videoAssets.find((asset) => asset._id === reel.video)?.originalFilename || 'No video uploaded'}</span></div>}
            </div>
          </article>)}
        </div>
        <button type="button" className="button secondary" disabled={!canEdit || saving || uploadingIndex !== null || content.videos.length >= 12} onClick={() => setContent((current) => ({ ...current, videos: [...current.videos, { video: '', heading: '', content: '', caption: '', _editing: true }] }))}>Add video</button>
      </FormCard>
      <div className="reels-save-bar"><button className="button" disabled={!canEdit || saving || uploadingIndex !== null || !content.videos.length}>{saving ? 'Saving…' : 'Save changes and publish'}</button></div>
    </form>}
  </main>;
}
