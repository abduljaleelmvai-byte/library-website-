import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

type DonationStatus = 'NEW' | 'CONTACTED' | 'COLLECTED';

interface Donation {
  id: string;
  donorName: string;
  location: string;
  phoneNumber: string;
  description: string | null;
  status: DonationStatus;
  createdAt: string;
}

const STATUS: Record<DonationStatus, { label: string; cls: string }> = {
  NEW: { label: 'New', cls: 'badge-pending' },
  CONTACTED: { label: 'Contacted', cls: 'badge-approved' },
  COLLECTED: { label: 'Books Collected', cls: 'badge-delivered' },
};

/** Admin tab: people who offered to donate books from the home page. */
export function DonationsAdmin({
  notify,
  onNewCountChange,
}: {
  notify: (type: 'success' | 'error', text: string) => void;
  onNewCountChange?: (count: number) => void;
}) {
  const [rows, setRows] = useState<Donation[]>([]);

  const load = useCallback(async () => {
    const list = await api.get<Donation[]>('/donations');
    setRows(list);
    onNewCountChange?.(list.filter((d) => d.status === 'NEW').length);
  }, [onNewCountChange]);

  useEffect(() => {
    load().catch((err) => notify('error', (err as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = async (d: Donation, status: DonationStatus) => {
    try {
      await api.patch(`/donations/${d.id}/status`, { status });
      await load();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const remove = async (d: Donation) => {
    if (!window.confirm(`Delete the donation offer from ${d.donorName}?`)) return;
    try {
      await api.delete(`/donations/${d.id}`);
      notify('success', 'Donation offer deleted.');
      await load();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  return (
    <section aria-label="Book donation offers">
      <div className="panel-card">
        <h2>Book Donation Offers ({rows.length})</h2>
        <p className="field-hint">
          Sent from the <strong>Donate a Book</strong> form on the home page.
          Call the donor, then mark the offer as Contacted and finally Books Collected.
        </p>
      </div>
      <div tabIndex={0} role="region" aria-label="Donation offers table" className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Donor</th>
              <th>Location</th>
              <th>Phone</th>
              <th>Description</th>
              <th>Received</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>
                  No donation offers yet.
                </td>
              </tr>
            ) : (
              rows.map((d) => (
                <tr key={d.id}>
                  <th>{d.donorName}</th>
                  <td data-label="Location">{d.location}</td>
                  <td data-label="Phone">
                    <a href={`tel:${d.phoneNumber.replace(/[^\d+]/g, '')}`}>{d.phoneNumber}</a>
                  </td>
                  <td data-label="Description" style={{ whiteSpace: 'pre-wrap', maxWidth: '26ch' }}>
                    {d.description || <span className="field-hint">—</span>}
                  </td>
                  <td data-label="Received">{new Date(d.createdAt).toLocaleString()}</td>
                  <td data-label="Status">
                    <span className={`badge ${STATUS[d.status].cls}`}>{STATUS[d.status].label}</span>
                  </td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      <select
                        aria-label={`Status for ${d.donorName}`}
                        value={d.status}
                        onChange={(e) => setStatus(d, e.target.value as DonationStatus)}
                      >
                        {(Object.keys(STATUS) as DonationStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {STATUS[s].label}
                          </option>
                        ))}
                      </select>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(d)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
