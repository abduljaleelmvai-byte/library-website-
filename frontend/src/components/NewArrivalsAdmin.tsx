import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { NewArrivalItem } from './NewArrivals';

interface PendingCover {
  file: File;
  preview: string;
  title: string;
}

const MAX_SIDE = 900;

/** Shrink big photos before upload so the home page stays fast. */
async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 600 * 1024) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.88),
  );
  return blob || file;
}

/** Admin tab: upload cover pages of new arrivals and remove old ones. */
export function NewArrivalsAdmin({
  notify,
  onCountChange,
}: {
  notify: (type: 'success' | 'error', text: string) => void;
  onCountChange?: (count: number) => void;
}) {
  const [items, setItems] = useState<NewArrivalItem[]>([]);
  const [pending, setPending] = useState<PendingCover[]>([]);
  const [uploading, setUploading] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  const load = useCallback(async () => {
    const list = await api.get<NewArrivalItem[]>('/new-arrivals');
    setItems(list);
    onCountChange?.(list.length);
  }, [onCountChange]);

  useEffect(() => {
    load().catch((err) => notify('error', (err as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => pending.forEach((p) => URL.revokeObjectURL(p.preview)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const onPick = (files: FileList | null) => {
    pending.forEach((p) => URL.revokeObjectURL(p.preview));
    const chosen = Array.from(files || []).filter((f) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(f.type),
    );
    if (files && chosen.length < files.length) {
      notify('error', 'Only JPG, PNG or WebP images can be used as covers.');
    }
    setPending(
      chosen.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        title: '',
      })),
    );
  };

  const upload = async () => {
    if (pending.length === 0) {
      notify('error', 'Please choose at least one cover image.');
      return;
    }
    setUploading(true);
    let done = 0;
    try {
      for (const p of pending) {
        const blob = await shrinkImage(p.file);
        const form = new FormData();
        const name = blob === p.file ? p.file.name : 'cover.jpg';
        form.append('file', blob, name);
        if (p.title.trim()) form.append('title', p.title.trim());
        await api.post('/new-arrivals', form);
        done += 1;
      }
      notify('success', `Added ${done} new arrival cover(s) to the home page.`);
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
      setPending([]);
      setInputKey((k) => k + 1);
    } catch (err) {
      notify(
        'error',
        `Uploaded ${done} of ${pending.length}. ${(err as Error).message}`,
      );
    } finally {
      setUploading(false);
      await load().catch(() => {});
    }
  };

  const remove = async (item: NewArrivalItem) => {
    if (!window.confirm(`Remove "${item.title || 'this cover'}" from New Arrivals?`))
      return;
    try {
      await api.delete(`/new-arrivals/${item.id}`);
      notify('success', 'Cover removed from New Arrivals.');
      await load();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  return (
    <section aria-label="New arrivals cover pages">
      <div className="panel-card">
        <h2>Upload New Arrival Covers</h2>
        <p className="field-hint">
          Choose one or more cover-page images (JPG, PNG or WebP). They appear
          one by one in the <strong>New Arrivals</strong> box on the home page,
          newest first. Large photos are resized automatically.
        </p>
        <div className="field">
          <label htmlFor="na-files">Cover images</label>
          <input
            key={inputKey}
            id="na-files"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => onPick(e.target.files)}
          />
        </div>

        {pending.length > 0 && (
          <div className="na-admin-grid">
            {pending.map((p, i) => (
              <figure className="na-admin-card" key={p.preview}>
                <img src={p.preview} alt="" />
                <figcaption>
                  <input
                    type="text"
                    placeholder="Book title (optional)"
                    value={p.title}
                    maxLength={200}
                    aria-label={`Title for cover ${i + 1}`}
                    onChange={(e) =>
                      setPending((list) =>
                        list.map((x, j) =>
                          j === i ? { ...x, title: e.target.value } : x,
                        ),
                      )
                    }
                  />
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="row-actions" style={{ marginTop: '1rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={uploading || pending.length === 0}
            onClick={upload}
          >
            {uploading
              ? 'Uploading...'
              : `Upload ${pending.length || ''} Cover${pending.length === 1 ? '' : 's'}`}
          </button>
        </div>
      </div>

      <div className="panel-card">
        <h2>On the Home Page Now ({items.length})</h2>
        {items.length === 0 ? (
          <p className="field-hint">No new arrival covers yet.</p>
        ) : (
          <div className="na-admin-grid">
            {items.map((item) => (
              <figure className="na-admin-card" key={item.id}>
                <img src={item.imageUrl} alt={item.title || 'New arrival cover'} />
                <figcaption>
                  <strong>{item.title || 'Untitled'}</strong>
                  <span className="field-hint" style={{ margin: 0 }}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => remove(item)}
                  >
                    Remove
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
