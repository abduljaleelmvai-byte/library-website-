import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api, getStoredToken } from '../api/client';
import type { ReviewVideoItem } from '../pages/BookReviewsPage';

const MAX_MB = 1024;
const ACCEPT = 'video/*,.mp4,.m4v,.mov,.webm,.mkv,.ogv,.ogg,.3gp,.3g2';

function uploadWithProgress(form: FormData, onProgress: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${import.meta.env.VITE_API_URL || '/api'}/book-reviews`);
    const token = getStoredToken();
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let msg = `Upload failed (${xhr.status})`;
      try {
        const body = JSON.parse(xhr.responseText);
        if (body?.message) msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;
      } catch {
        if (xhr.status === 413) msg = `Video is too large (max ${MAX_MB} MB).`;
      }
      reject(new Error(msg));
    };
    xhr.onerror = () => reject(new Error('Network error while uploading.'));
    xhr.send(form);
  });
}

/** Admin tab: upload and remove book review videos. */
export function ReviewVideosAdmin({
  notify,
  onCountChange,
  canUpload,
}: {
  notify: (type: 'success' | 'error', text: string) => void;
  onCountChange?: (count: number) => void;
  /** Super Admin, or an admin the Super Admin allowed to upload videos */
  canUpload: boolean;
}) {
  const [videos, setVideos] = useState<ReviewVideoItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [inputKey, setInputKey] = useState(0);
  /** Result shown right under the Upload button, so it is never missed. */
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const report = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    notify(type, text);
  };

  const load = useCallback(async () => {
    const list = await api.get<ReviewVideoItem[]>('/book-reviews');
    setVideos(list);
    onCountChange?.(list.length);
  }, [onCountChange]);

  useEffect(() => {
    load().catch((err) => notify('error', (err as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!file) return report('error', 'Please choose a video file.');
    if (file.size > MAX_MB * 1024 * 1024) {
      return report(
        'error',
        `This video is ${(file.size / 1024 / 1024).toFixed(0)} MB. The limit is ${MAX_MB} MB — please trim or compress it.`,
      );
    }
    const form = new FormData();
    form.append('title', title.trim());
    if (description.trim()) form.append('description', description.trim());
    form.append('file', file);
    setProgress(0);
    try {
      await uploadWithProgress(form, setProgress);
      report('success', `Uploaded "${title.trim()}" to Book Reviews.`);
      setFile(null);
      setTitle('');
      setDescription('');
      setInputKey((k) => k + 1);
      await load();
    } catch (err) {
      report('error', (err as Error).message);
    } finally {
      setProgress(null);
    }
  };

  const remove = async (v: ReviewVideoItem) => {
    if (!window.confirm(`Delete the review video "${v.title}"?`)) return;
    try {
      await api.delete(`/book-reviews/${v.id}`);
      notify('success', 'Review video deleted.');
      await load();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  return (
    <section aria-label="Book review videos">
      {!canUpload ? (
        <div className="alert alert-info" role="status">
          <strong>Upload permission needed.</strong> Only the Super Admin and
          users they allow can upload Book Review videos. Ask the Super Admin to
          tick <em>Can upload Book Review videos</em> for your account in{' '}
          <em>Create &amp; Manage Users</em>.
        </div>
      ) : (
      <div className="panel-card">
        <h2>Upload a Book Review Video</h2>
        <p className="field-hint">
          MP4, MOV, WebM, MKV, 3GP or OGG, up to 1 GB. Videos appear on the public{' '}
          <strong>Book Reviews</strong> page, newest first.
        </p>
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="rv-title">Title *</label>
            <input
              id="rv-title"
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Review of 'Randamoozham' by Fathima, Class 9"
            />
          </div>
          <div className="field">
            <label htmlFor="rv-desc">Description (optional)</label>
            <textarea
              id="rv-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="rv-file">Video file *</label>
            <input
              key={inputKey}
              id="rv-file"
              type="file"
              accept={ACCEPT}
              required
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setMessage(null);
              }}
            />
            {file && (
              <small className="field-hint">
                {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB
              </small>
            )}
          </div>
          {progress !== null && (
            <div className="rv-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${progress}%` }} />
              <em>{progress < 100 ? `Uploading ${progress}%` : 'Saving...'}</em>
            </div>
          )}
          {message && (
            <div
              className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}
              role={message.type === 'error' ? 'alert' : 'status'}
            >
              {message.text}
            </div>
          )}
          <div className="row-actions">
            <button type="submit" className="btn btn-primary" disabled={progress !== null}>
              {progress !== null ? 'Uploading...' : 'Upload Video'}
            </button>
          </div>
        </form>
      </div>
      )}

      <div className="panel-card">
        <h2>Review Videos ({videos.length})</h2>
        {videos.length === 0 ? (
          <p className="field-hint">No review videos yet.</p>
        ) : (
          <div className="reviews-grid reviews-grid--admin">
            {videos.map((v) => (
              <article className="review-card" key={v.id}>
                <video controls preload="metadata">
                  <source src={v.videoUrl} type={v.mimeType} />
                </video>
                <div className="review-card__body">
                  <h3>{v.title}</h3>
                  {v.description && <p>{v.description}</p>}
                  <small className="field-hint">
                    {new Date(v.createdAt).toLocaleDateString()} · {(v.sizeBytes / 1024 / 1024).toFixed(1)} MB
                  </small>
                  {canUpload && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(v)}>
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
