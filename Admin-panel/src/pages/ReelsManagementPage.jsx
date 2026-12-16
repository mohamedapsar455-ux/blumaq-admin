import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState, PageHeader } from '../components/AdminComponents.jsx';
import { UploadImage } from '../components/StoreImages.jsx';

const endpoint = '/admin/content/customer-sections';
const videoUrl = (id) => `${api.defaults.baseURL}/assets/${id}`;

export function ReelsManagementPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('banner.update');
  const canUpload = hasPermission('asset.upload');
  const canDelete = hasPermission('asset.delete');
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const { data } = await api.get(endpoint); setContent(data.data); }
    catch (err) { setError(err.message || 'Could not load reels.'); }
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

  async function uploadVideo(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['video/mp4', 'video/webm'].includes(file.type)) { setError('Choose an MP4 or WebM video.'); return; }
    if (file.size > 50 * 1024 * 1024) { setError('Video must be 50 MB or smaller.'); return; }
    setUploading(true); setError(''); setMessage('');
    let uploadId;
    try {
      const started = await api.post('/assets/admin/video-uploads', { filename: file.name, size: file.size });
      ({ uploadId } = started.data.data);
      const { chunkSize, chunkCount } = started.data.data;
      for (let index = 0; index < chunkCount; index += 1) {
        const part = file.slice(index * chunkSize, Math.min(file.size, (index + 1) * chunkSize));
        await api.post(`/assets/admin/video-uploads/${uploadId}/chunks/${index}`, part, {
          headers: { 'Content-Type': 'application/octet-stream' },
        });
        setProgress(`Uploading video: ${Math.round(((index + 1) / chunkCount) * 100)}%`);
      }
      const { data } = await api.post(`/assets/admin/video-uploads/${uploadId}/complete`, {});
      const asset = data.data;
      setContent((current) => ({
        ...current,
        videoAssets: [asset, ...(current.videoAssets || []).filter((item) => item._id !== asset._id)],
        videos: [...current.videos, { video: asset._id, poster: '', caption: file.name.replace(/\.[^.]+$/, '').slice(0, 160) }],
      }));
      setMessage('Video uploaded. Save the reels section to publish it on the customer site.');
    } catch (err) {
      if (uploadId) await api.delete(`/assets/admin/video-uploads/${uploadId}`).catch(() => {});
      setError(err.message || 'Video upload failed.');
    } finally { setUploading(false); setProgress(''); }
  }

  async function save(event) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try {
      const { reviewsUrl, writeReviewUrl, instagramUrl, faq, videos, version } = content;
      const { data } = await api.put(endpoint, {
        reviewsUrl, writeReviewUrl, instagramUrl, faq, version,
        videos: videos.map(({ video, poster, caption }) => ({ video, poster: poster || undefined, caption })),
      });
      setContent((current) => ({ ...current, version: data.data.version }));
      setMessage('Reels saved and published on the customer homepage.');
    } catch (err) { setError(err.message || 'Could not save reels.'); }
    finally { setSaving(false); }
  }

  async function deleteVideo(asset) {
    const attached = content.videos.some((reel) => reel.video === asset._id);
    const remainingVideos = content.videos.filter((reel) => reel.video !== asset._id);
    if (attached && remainingVideos.length === 0) {
      setError('Add or select another reel before deleting the last homepage video.');
      return;
    }
    if (!window.confirm(`Delete “${asset.originalFilename || asset.filename}”?${attached ? ' This will also remove it from the homepage reels.' : ''}`)) return;

    setSaving(true); setError(''); setMessage('');
    try {
      let version = content.version;
      if (attached) {
        const { reviewsUrl, writeReviewUrl, instagramUrl, faq } = content;
        const { data } = await api.put(endpoint, {
          reviewsUrl, writeReviewUrl, instagramUrl, faq, version,
          videos: remainingVideos.map(({ video, poster, caption }) => ({ video, poster: poster || undefined, caption })),
        });
        version = data.data.version;
      }
      await api.delete(`/assets/admin/videos/${asset._id}`);
      setContent((current) => ({
        ...current,
        version,
        videos: current.videos.filter((reel) => reel.video !== asset._id),
        videoAssets: current.videoAssets.filter((item) => item._id !== asset._id),
      }));
      setMessage('Video deleted. The homepage reels were updated.');
    } catch (err) {
      setError(err.message || 'Could not delete video. If it is used elsewhere, remove that usage first.');
      if (attached) await load();
    } finally { setSaving(false); }
  }

  return <main className="admin-page">
    <PageHeader title="Reels Videos" subtitle="Upload and manage the short videos shown above Shop by category on the customer homepage." />
    {error && <ErrorState message={error} onRetry={load} />}
    {message && <p role="status">{message}</p>}
    {loading ? <LoadingState /> : content?.readOnly ? <FormCard title="Reels unavailable"><p>The reels editor is unavailable on this server.</p></FormCard> : content && <>
      <FormCard title="Upload a reel video"><p>MP4 or WebM, up to 50 MB. Videos upload in small resumable-safe chunks to GridFS. Uploading does not publish until you save the reels below.</p>
        <label className="button">{uploading ? 'Uploading…' : 'Choose video'}<input type="file" accept="video/mp4,video/webm" disabled={!canUpload || uploading || saving} onChange={uploadVideo} hidden /></label>
        {progress && <p role="status">{progress}</p>}
      </FormCard>
      <FormCard title={`Homepage reels (${content.videos?.length || 0})`}>
        <form className="content-form" onSubmit={save}>
          <fieldset className="customer-content-fields" disabled={!canEdit || saving || uploading}>
            {(content.videos || []).map((reel, index) => <div className="customer-content-row" key={`${reel.video}-${index}`}>
              <label>{`Reel ${index + 1} video`}<select required value={reel.video || ''} onChange={(event) => changeVideo(index, 'video', event.target.value)}>
                <option value="">Select a video</option>{content.videoAssets.map((asset) => <option key={asset._id} value={asset._id}>{asset.originalFilename || asset.filename}</option>)}
              </select></label>
              {reel.video && <button type="button" className="button secondary" disabled={!canDelete || saving || uploading} onClick={() => {
                const asset = content.videoAssets.find((item) => item._id === reel.video);
                if (asset) deleteVideo(asset);
              }}>Delete video</button>}
              {reel.video && <video src={videoUrl(reel.video)} controls preload="metadata" playsInline style={{ width: 120, maxHeight: 190, objectFit: 'cover' }} />}
              <label>Cover image<select value={reel.poster || ''} onChange={(event) => changeVideo(index, 'poster', event.target.value)}>
                <option value="">No cover image</option>{content.posterAssets.map((asset) => <option key={asset._id} value={asset._id}>{asset.originalFilename || asset.filename}</option>)}
              </select></label>
              <UploadImage label="Upload cover image" type="video_thumbnail" action="Use as cover" apply={(asset) => {
                setContent((current) => ({ ...current, posterAssets: [asset, ...(current.posterAssets || []).filter((item) => item._id !== asset._id)] }));
                changeVideo(index, 'poster', asset._id);
              }} />
              <label>Caption<input required maxLength={160} value={reel.caption || ''} onChange={(event) => changeVideo(index, 'caption', event.target.value)} /></label>
              <button type="button" className="button secondary" disabled={!canEdit || saving || uploading || index === 0} onClick={() => moveVideo(index, -1)}>Move up</button>
              <button type="button" className="button secondary" disabled={!canEdit || saving || uploading || index === content.videos.length - 1} onClick={() => moveVideo(index, 1)}>Move down</button>
              <button type="button" className="button secondary" disabled={!canEdit || saving || uploading || content.videos.length <= 1} onClick={() => setContent((current) => ({ ...current, videos: current.videos.filter((_, i) => i !== index) }))}>Remove reel</button>
            </div>)}
            <button type="button" className="button secondary" disabled={!canEdit || saving || uploading || content.videos.length >= 12} onClick={() => setContent((current) => ({ ...current, videos: [...current.videos, { video: '', caption: '' }] }))}>Add reel</button>
          </fieldset>
          <button className="button" disabled={!canEdit || saving || uploading || !content.videos.length}>{saving ? 'Saving…' : 'Save and publish reels'}</button>
        </form>
      </FormCard>
    </>}
  </main>;
}
