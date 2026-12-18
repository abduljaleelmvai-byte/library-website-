import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Book,
  Category,
  Enquiry,
  EnquiryStatus,
  ExcelImportResult,
  LibraryAnalytics,
  PaginatedBooksResponse,
  User,
  UserRole,
} from '../types';
import { BookFormModal } from '../components/BookFormModal';
import { ModalDialog } from '../components/ModalDialog';
import { Pagination } from '../components/Pagination';
import { NewArrivalsAdmin } from '../components/NewArrivalsAdmin';
import { ReviewVideosAdmin } from '../components/ReviewVideosAdmin';
import { DonationsAdmin } from '../components/DonationsAdmin';
import { CheckedOutAdmin } from '../components/CheckedOutAdmin';
import { catName as categoryName, catNo } from '../categoryLabel';

type AdminTab =
  | 'enquiries'
  | 'palliative'
  | 'books'
  | 'checkedOut'
  | 'categories'
  | 'newArrivals'
  | 'reviewVideos'
  | 'donations'
  | 'analytics'
  | 'users';

const STATUS_LABELS: Record<EnquiryStatus, { label: string; cls: string }> = {
  PENDING: { label: 'Pending Approval', cls: 'badge-pending' },
  APPROVED: { label: 'Approved (Book Reserved)', cls: 'badge-approved' },
  ASSIGNED_TO_STUDENT: { label: 'With NSS Volunteer', cls: 'badge-assigned' },
  DELIVERED: { label: 'Delivered to Location', cls: 'badge-delivered' },
  RETURNED: { label: 'Returned (Available)', cls: 'badge-returned' },
  REJECTED: { label: 'Rejected', cls: 'badge-rejected' },
};

export function AdminDashboardPage({
  initialTab = 'enquiries',
}: {
  initialTab?: AdminTab;
}) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [newArrivalsCount, setNewArrivalsCount] = useState<number | null>(null);
  const [reviewVideosCount, setReviewVideosCount] = useState<number | null>(null);
  const [newDonationsCount, setNewDonationsCount] = useState<number | null>(null);

  // Counts for the New Arrivals / Review Videos / Donations tab labels
  useEffect(() => {
    api.get<unknown[]>('/new-arrivals').then((l) => setNewArrivalsCount(l.length)).catch(() => {});
    api.get<unknown[]>('/book-reviews').then((l) => setReviewVideosCount(l.length)).catch(() => {});
    api
      .get<{ status: string }[]>('/donations')
      .then((l) => setNewDonationsCount(l.filter((d) => d.status === 'NEW').length))
      .catch(() => {});
  }, []);
  const [analytics, setAnalytics] = useState<LibraryAnalytics | null>(null);
  const [allEnquiries, setAllEnquiries] = useState<Enquiry[]>([]);
  const [distQuery, setDistQuery] = useState('');
  const [distDateFrom, setDistDateFrom] = useState('');
  const [distDateTo, setDistDateTo] = useState('');
  const [distType, setDistType] = useState<'ALL' | 'NORMAL' | 'PALLIATIVE'>(
    'ALL',
  );
  const [distStatus, setDistStatus] = useState<string>('ALL');
  const [sortCol, setSortCol] = useState<'name' | 'phone' | 'date'>('date');
  const [sortDir, setSortDir] = useState<'ascending' | 'descending'>(
    'descending',
  );
  const [sortStatusMsg, setSortStatusMsg] = useState('');
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Enquiries state
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<string>('ALL');
  const [assignModalEnquiry, setAssignModalEnquiry] = useState<Enquiry | null>(
    null,
  );
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  // Books & Excel state
  const [books, setBooks] = useState<Book[]>([]);
  const [booksTotal, setBooksTotal] = useState(0);
  const [booksPage, setBooksPage] = useState(1);
  const [booksLimit, setBooksLimit] = useState(24);
  const [booksTotalPages, setBooksTotalPages] = useState(1);
  const [bookSearch, setBookSearch] = useState('');
  const [bookLangFilter, setBookLangFilter] = useState('ALL');
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const [malayalamFile, setMalayalamFile] = useState<File | null>(null);
  const [englishFile, setEnglishFile] = useState<File | null>(null);
  const [uploadingLang, setUploadingLang] = useState<
    'MALAYALAM' | 'ENGLISH' | null
  >(null);
  const [importSummary, setImportSummary] = useState<ExcelImportResult | null>(
    null,
  );

  // Categories state
  const [categories, setCategories] = useState<Category[]>([]);
  const [catNumber, setCatNumber] = useState('');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catNameMl, setCatNameMl] = useState('');

  const resetCategoryForm = () => {
    setEditingCat(null);
    setCatNumber('');
    setCatName('');
    setCatNameMl('');
    setCatDesc('');
  };
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  // Users state (Super Admin only)
  const [users, setUsers] = useState<User[]>([]);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('ADMIN');
  const [newUserCanVideo, setNewUserCanVideo] = useState(false);

  const [checkedOutCount, setCheckedOutCount] = useState<number | null>(null);

  useEffect(() => {
    api
      .get<unknown[]>('/books/checked-out')
      .then((rows) => setCheckedOutCount(rows.length))
      .catch(() => {});
  }, []);

  const notify = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
  };

  const loadEnquiries = useCallback(async () => {
    const qs =
      enquiryFilter !== 'ALL' ? `?status=${encodeURIComponent(enquiryFilter)}` : '';
    const data = await api.get<Enquiry[]>(`/enquiries${qs}`);
    setEnquiries(data);
  }, [enquiryFilter]);

  const loadBooks = useCallback(async () => {
    const params = new URLSearchParams();
    params.set('page', String(booksPage));
    params.set('limit', String(booksLimit));
    if (bookSearch.trim()) params.set('search', bookSearch.trim());
    if (bookLangFilter !== 'ALL') params.set('language', bookLangFilter);
    const data = await api.get<PaginatedBooksResponse>(
      `/books?${params.toString()}`,
    );
    setBooks(data.items);
    setBooksTotal(data.total);
    setBooksTotalPages(data.totalPages);
  }, [bookSearch, bookLangFilter, booksPage, booksLimit]);

  const loadCategories = useCallback(async () => {
    const data = await api.get<Category[]>('/categories');
    setCategories(data);
  }, []);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadAnalytics = useCallback(async () => {
    const [stats, records] = await Promise.all([
      api.get<LibraryAnalytics>('/enquiries/analytics'),
      api.get<Enquiry[]>('/enquiries'),
    ]);
    setAnalytics(stats);
    setAllEnquiries(records);
  }, []);

  const loadUsers = useCallback(async () => {
    if (user?.role !== 'SUPER_ADMIN') return;
    const data = await api.get<User[]>('/users');
    setUsers(data);
  }, [user]);

  useEffect(() => {
    loadCategories().catch(() => {});
  }, [loadCategories]);

  useEffect(() => {
    loadEnquiries().catch((err) => notify('error', (err as Error).message));
  }, [loadEnquiries]);

  useEffect(() => {
    loadBooks().catch((err) => notify('error', (err as Error).message));
  }, [loadBooks]);

  useEffect(() => {
    loadAnalytics().catch(() => {});
  }, [loadAnalytics]);

  useEffect(() => {
    loadUsers().catch(() => {});
  }, [loadUsers]);

  // Enquiry actions
  const handleApproveEnquiry = async (enquiry: Enquiry) => {
    try {
      await api.patch(`/enquiries/${enquiry.id}/approve`);
      notify(
        'success',
        `Approved request from ${enquiry.requesterName}. "${enquiry.book.title}" is now marked Not Available.`,
      );
      await Promise.all([loadEnquiries(), loadBooks(), loadAnalytics()]);
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleRejectEnquiry = async (enquiry: Enquiry) => {
    try {
      await api.patch(`/enquiries/${enquiry.id}/reject`);
      notify('success', `Rejected enquiry from ${enquiry.requesterName}.`);
      await loadEnquiries();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const openAssignStudentModal = (enquiry: Enquiry) => {
    setAssignModalEnquiry(enquiry);
    setStudentName(enquiry.assignedStudentName || '');
    setStudentPhone(enquiry.assignedStudentPhone || '');
    setAdminNotes(enquiry.adminNotes || '');
  };

  const handleAssignStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalEnquiry) return;
    try {
      await api.patch(`/enquiries/${assignModalEnquiry.id}/assign-student`, {
        studentName,
        studentPhone: studentPhone.trim() || undefined,
        adminNotes: adminNotes.trim() || undefined,
      });
      notify(
        'success',
        `Assigned book delivery to NSS Volunteer ${studentName} for ${assignModalEnquiry.place}.`,
      );
      setAssignModalEnquiry(null);
      await loadEnquiries();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleMarkDelivered = async (enquiry: Enquiry) => {
    try {
      await api.patch(`/enquiries/${enquiry.id}/deliver`);
      notify(
        'success',
        `Marked delivered to ${enquiry.requesterName} at ${enquiry.place}.`,
      );
      await loadEnquiries();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleMarkReturned = async (enquiry: Enquiry) => {
    try {
      await api.patch(`/enquiries/${enquiry.id}/return`);
      notify(
        'success',
        `Book returned! "${enquiry.book.title}" is now marked Available again.`,
      );
      await Promise.all([loadEnquiries(), loadBooks(), loadAnalytics()]);
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  // Excel upload
  const handleExcelUpload = async (
    lang: 'MALAYALAM' | 'ENGLISH',
    file: File | null,
  ) => {
    if (!file) {
      notify('error', `Please select an Excel (.xlsx) file for ${lang} books.`);
      return;
    }

    setUploadingLang(lang);
    setImportSummary(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const endpoint =
        lang === 'MALAYALAM' ? '/books/upload/malayalam' : '/books/upload/english';
      const result = await api.post<ExcelImportResult>(endpoint, formData);
      setImportSummary(result);
      notify(
        'success',
        `Imported ${result.createdCount} ${lang.toLowerCase()} book(s) (${result.skippedCount} skipped).`,
      );
      if (lang === 'MALAYALAM') setMalayalamFile(null);
      else setEnglishFile(null);
      await Promise.all([loadBooks(), loadCategories()]);
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setUploadingLang(null);
    }
  };

  const handleToggleAvailability = async (book: Book) => {
    try {
      await api.patch(`/books/${book.id}`, { isAvailable: !book.isAvailable });
      await loadBooks();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleDeleteBook = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}" from the library?`)) return;
    try {
      await api.delete(`/books/${book.id}`);
      notify('success', `Deleted "${book.title}".`);
      await loadBooks();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  // Categories
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        codeNumber: Number(catNumber),
        name: catName.trim(),
        nameMalayalam: catNameMl.trim(),
        description: catDesc.trim() || undefined,
      };
      if (editingCat) {
        await api.patch(`/categories/${editingCat.id}`, payload);
        notify('success', `Updated Category ${catNo(payload.codeNumber)}.`);
      } else {
        await api.post('/categories', payload);
        notify('success', `Created Category ${catNo(payload.codeNumber)}.`);
      }
      resetCategoryForm();
      await loadCategories();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (
      !window.confirm(
        `Delete Category ${catNo(cat.codeNumber)} (${categoryName(cat, 'both')})?`,
      )
    ) {
      return;
    }
    try {
      await api.delete(`/categories/${cat.id}`);
      notify('success', `Deleted Category ${catNo(cat.codeNumber)}.`);
      await loadCategories();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  // Users (Super Admin)
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/users', {
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole,
        canUploadVideos: newUserCanVideo,
      });
      notify('success', `Created user account for ${newUserEmail.trim()}.`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserRole('ADMIN');
      setNewUserCanVideo(false);
      await loadUsers();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleToggleVideoPermission = async (target: User) => {
    try {
      await api.patch(`/users/${target.id}`, {
        canUploadVideos: !target.canUploadVideos,
      });
      notify(
        'success',
        target.canUploadVideos
          ? `${target.name} can no longer upload review videos.`
          : `${target.name} can now upload review videos.`,
      );
      await loadUsers();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const handleToggleUserActive = async (target: User) => {
    try {
      await api.patch(`/users/${target.id}`, { isActive: !target.isActive });
      await loadUsers();
    } catch (err) {
      notify('error', (err as Error).message);
    }
  };

  const normalEnquiries = enquiries.filter((e) => !e.isPalliative);
  const palliativeEnquiries = enquiries.filter((e) => e.isPalliative);
  const toggleSort = (column: 'name' | 'phone' | 'date', label: string) => {
    const nextDir: 'ascending' | 'descending' =
      sortCol === column
        ? sortDir === 'ascending'
          ? 'descending'
          : 'ascending'
        : 'ascending';
    setSortCol(column);
    setSortDir(nextDir);
    setSortStatusMsg(`Sorted by ${label}, ${nextDir}`);
  };

  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base',
  });

  const filteredSortedRecords = allEnquiries
    .filter((enq) => {
      if (distType === 'NORMAL' && enq.isPalliative) return false;
      if (distType === 'PALLIATIVE' && !enq.isPalliative) return false;

      if (distStatus === 'DISTRIBUTED') {
        if (
          enq.status !== 'APPROVED' &&
          enq.status !== 'ASSIGNED_TO_STUDENT' &&
          enq.status !== 'DELIVERED' &&
          enq.status !== 'RETURNED'
        ) {
          return false;
        }
      } else if (distStatus !== 'ALL' && enq.status !== distStatus) {
        return false;
      }

      if (distQuery.trim()) {
        const q = distQuery.trim().toLowerCase();
        const hay = [
          enq.requesterName,
          enq.phoneNumber,
          enq.place,
          enq.palliativeName || '',
          enq.assignedStudentName || '',
          enq.book?.title || '',
          enq.book?.titleMalayalam || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const rowDate = new Date(enq.createdAt).toISOString().slice(0, 10);
      if (distDateFrom && rowDate < distDateFrom) return false;
      if (distDateTo && rowDate > distDateTo) return false;

      return true;
    })
    .sort((a, b) => {
      const factor = sortDir === 'ascending' ? 1 : -1;
      if (sortCol === 'name') {
        return factor * collator.compare(a.requesterName, b.requesterName);
      }
      if (sortCol === 'phone') {
        return factor * collator.compare(a.phoneNumber, b.phoneNumber);
      }
      return (
        factor *
        (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      );
    });

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (distQuery.trim()) params.set('search', distQuery.trim());
      if (distDateFrom) params.set('dateFrom', distDateFrom);
      if (distDateTo) params.set('dateTo', distDateTo);
      if (distType !== 'ALL') params.set('type', distType);
      if (distStatus !== 'ALL') params.set('status', distStatus);
      params.set('sortBy', sortCol);
      params.set('sortOrder', sortDir);
      const dateTag = new Date().toISOString().slice(0, 10);
      await api.downloadBlob(
        `/enquiries/analytics/export?${params.toString()}`,
        `dhohss-nss-analytics-${dateTag}.xlsx`,
      );
      notify('success', 'Exported Analytics Excel report (.xlsx).');
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setExporting(false);
    }
  };

  const handleExportCsv = () => {
    const escapeCsv = (val: unknown) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };
    const headers = [
      'Person Name',
      'Phone Number',
      'Date',
      'Type',
      'Palliative Name',
      'Book Title',
      'Malayalam Title',
      'Place',
      'Landmark',
      'NSS Volunteer',
      'Status',
    ];
    const rows = filteredSortedRecords.map((enq) => [
      enq.requesterName,
      enq.phoneNumber,
      new Date(enq.createdAt).toLocaleString(),
      enq.isPalliative ? 'Palliative' : 'Normal',
      enq.palliativeName || '',
      enq.book?.title || '',
      enq.book?.titleMalayalam || '',
      enq.place,
      enq.landmark || '',
      enq.assignedStudentName || '',
      enq.status,
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhohss-nss-distribution-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('success', `Exported ${filteredSortedRecords.length} record(s) to CSV.`);
  };

  const normalPendingCount = normalEnquiries.filter(
    (e) => e.status === 'PENDING',
  ).length;
  const palliativePendingCount = palliativeEnquiries.filter(
    (e) => e.status === 'PENDING',
  ).length;

  const renderEnquirySection = (
    list: Enquiry[],
    isPalliativeSection: boolean,
  ) => (
    <section
      aria-label={
        isPalliativeSection
          ? 'Palliative enquiries and delivery workflow'
          : 'Normal enquiries and delivery workflow'
      }
    >
      <div className="panel-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ marginBottom: '0.25rem' }}>
              {isPalliativeSection
                ? 'Palliative Enquiries & NSS Delivery'
                : 'Normal Enquiries & NSS Delivery'}
            </h2>
            <p className="field-hint" style={{ margin: 0 }}>
              {isPalliativeSection
                ? 'Separate listing for Palliative Care requests (shows Name of the Palliative). Approve → Pass to NSS Volunteer → Deliver → Return.'
                : 'Standard neighbour requests. Approve → Book becomes Not Available → Pass to NSS Volunteer → Deliver → Return.'}
            </p>
          </div>
          <div style={{ minWidth: '220px' }}>
            <label htmlFor={`enquiry-status-filter-${isPalliativeSection ? 'pal' : 'norm'}`}>
              Filter Status
            </label>
            <select
              id={`enquiry-status-filter-${isPalliativeSection ? 'pal' : 'norm'}`}
              value={enquiryFilter}
              onChange={(e) => setEnquiryFilter(e.target.value)}
            >
              <option value="ALL">All Enquiries</option>
              <option value="PENDING">Pending Approval</option>
              <option value="APPROVED">Approved (Reserved)</option>
              <option value="ASSIGNED_TO_STUDENT">With NSS Volunteer</option>
              <option value="DELIVERED">Delivered</option>
              <option value="RETURNED">Returned</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={`enquiries-table-caption-${isPalliativeSection ? 'pal' : 'norm'}`}
        className="table-wrapper"
      >
        <table className="data-table">
          <caption
            id={`enquiries-table-caption-${isPalliativeSection ? 'pal' : 'norm'}`}
            className="visually-hidden"
          >
            {isPalliativeSection
              ? 'Palliative book enquiry requests and NSS volunteer delivery statuses'
              : 'Normal book enquiry requests and NSS volunteer delivery statuses'}
          </caption>
          <thead>
            <tr>
              <th>Book</th>
              {isPalliativeSection && <th>Palliative Name</th>}
              <th>Requester</th>
              <th>Location (Place &amp; Landmark)</th>
              <th>Status</th>
              <th>NSS Volunteer</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td
                  colSpan={isPalliativeSection ? 7 : 6}
                  style={{ textAlign: 'center', padding: '2rem' }}
                >
                  {isPalliativeSection
                    ? 'No palliative enquiries found for this filter.'
                    : 'No normal enquiries found for this filter.'}
                </td>
              </tr>
            ) : (
              list.map((enq) => {
                const badge = STATUS_LABELS[enq.status];
                return (
                  <tr key={enq.id}>
                    <th>
                      <div>
                        {enq.book?.titleMalayalam
                          ? `${enq.book.titleMalayalam} (${enq.book.title})`
                          : enq.book?.title}
                      </div>
                      <small className="field-hint">
                        {enq.book?.language === 'MALAYALAM'
                          ? 'Malayalam'
                          : 'English'}{' '}
                        {enq.book?.bookCode ? `• ${enq.book.bookCode}` : ''}
                      </small>
                    </th>
                    {isPalliativeSection && (
                      <td data-label="Palliative">
                        <span className="badge badge-malayalam">Palliative</span>
                        <div style={{ marginTop: '0.25rem' }}>
                          <strong>{enq.palliativeName || '—'}</strong>
                        </div>
                      </td>
                    )}
                    <td data-label="Requester">
                      <strong>{enq.requesterName}</strong>
                      <div>{enq.phoneNumber}</div>
                    </td>
                    <td data-label="Location">
                      <div>
                        <strong>Place:</strong> {enq.place}
                      </div>
                      {enq.landmark && (
                        <div className="field-hint">
                          <strong>Landmark:</strong> {enq.landmark}
                        </div>
                      )}
                    </td>
                    <td data-label="Status">
                      <span className={`badge ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td data-label="NSS Volunteer">
                      {enq.assignedStudentName ? (
                        <div>
                          <strong>{enq.assignedStudentName}</strong>
                          {enq.assignedStudentPhone && (
                            <div className="field-hint">
                              {enq.assignedStudentPhone}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="field-hint">Not assigned yet</span>
                      )}
                    </td>
                    <td data-label="Actions">
                      <div className="row-actions">
                        {enq.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleApproveEnquiry(enq)}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleRejectEnquiry(enq)}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {(enq.status === 'APPROVED' ||
                          enq.status === 'ASSIGNED_TO_STUDENT') && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openAssignStudentModal(enq)}
                          >
                            {enq.assignedStudentName
                              ? 'Update Volunteer'
                              : 'Pass to NSS Volunteer'}
                          </button>
                        )}

                        {(enq.status === 'APPROVED' ||
                          enq.status === 'ASSIGNED_TO_STUDENT') && (
                          <button
                            type="button"
                            className="btn btn-amber btn-sm"
                            onClick={() => handleMarkDelivered(enq)}
                          >
                            Mark Delivered
                          </button>
                        )}

                        {(enq.status === 'APPROVED' ||
                          enq.status === 'ASSIGNED_TO_STUDENT' ||
                          enq.status === 'DELIVERED') && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleMarkReturned(enq)}
                          >
                            Mark Returned
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <main className="container admin-shell">
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h1>Library Admin Dashboard</h1>
          <p className="field-hint" style={{ margin: 0 }}>
            Signed in as <strong>{user?.name}</strong> ({user?.role})
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`alert ${
            feedback.type === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role="status"
          aria-live="polite"
        >
          {feedback.text}
        </div>
      )}

      <div className="tabs" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'enquiries'}
          onClick={() => setActiveTab('enquiries')}
        >
          Normal Enquiries ({normalPendingCount} Pending)
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'palliative'}
          onClick={() => setActiveTab('palliative')}
        >
          Palliative Enquiries ({palliativePendingCount} Pending)
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'books'}
          onClick={() => setActiveTab('books')}
        >
          Books &amp; Excel Upload ({booksTotal})
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'categories'}
          onClick={() => setActiveTab('categories')}
        >
          Categories by Number ({categories.length})
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'newArrivals'}
          onClick={() => setActiveTab('newArrivals')}
        >
          New Arrivals{newArrivalsCount !== null ? ` (${newArrivalsCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'reviewVideos'}
          onClick={() => setActiveTab('reviewVideos')}
        >
          Review Videos{reviewVideosCount !== null ? ` (${reviewVideosCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'checkedOut'}
          onClick={() => setActiveTab('checkedOut')}
        >
          Checked-Out Books{checkedOutCount !== null ? ` (${checkedOutCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'donations'}
          onClick={() => setActiveTab('donations')}
        >
          Book Donations{newDonationsCount !== null ? ` (${newDonationsCount} New)` : ''}
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={activeTab === 'analytics'}
          onClick={() => {
            setActiveTab('analytics');
            loadAnalytics().catch(() => {});
          }}
        >
          Analytics
        </button>
        {user?.role === 'SUPER_ADMIN' && (
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
          >
            Create &amp; Manage Users ({users.length})
          </button>
        )}
      </div>

      {/* TAB 1: NORMAL ENQUIRIES */}
      {activeTab === 'enquiries' && renderEnquirySection(normalEnquiries, false)}

      {/* TAB 1B: PALLIATIVE ENQUIRIES (SEPARATE LISTING) */}
      {activeTab === 'palliative' &&
        renderEnquirySection(palliativeEnquiries, true)}

      {/* TAB 2: BOOKS & 2 EXCEL UPLOADS */}
      {activeTab === 'books' && (
        <section aria-label="Books management and Excel uploads">
          <div className="excel-grid">
            <div className="excel-card">
              <h3>1. Upload Malayalam Books Excel</h3>
              <p className="field-hint">
                Columns: Book No. (Accession Number), Shelf, Title (English /
                Manglish &amp; മലയാളം), Author (English / Manglish &amp;
                മലയാളം), Category (pick from the drop-down) and, optionally,
                സംഭാവന ചെയ്തയാൾ (donor&apos;s name in Malayalam). Download the
                Sample Template, fill it in and upload it here.
              </p>
              <div className="field">
                <label htmlFor="excel-malayalam">Select Malayalam .xlsx</label>
                <input
                  id="excel-malayalam"
                  type="file"
                  accept=".xlsx"
                  onChange={(e) =>
                    setMalayalamFile(e.target.files?.[0] || null)
                  }
                />
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-amber btn-sm"
                  disabled={uploadingLang === 'MALAYALAM'}
                  onClick={() =>
                    handleExcelUpload('MALAYALAM', malayalamFile)
                  }
                >
                  {uploadingLang === 'MALAYALAM'
                    ? 'Uploading...'
                    : 'Upload Malayalam Excel'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    api
                      .downloadBlob(
                        '/books/template/malayalam',
                        'malayalam-books-template.xlsx',
                      )
                      .catch((err) => notify('error', (err as Error).message))
                  }
                >
                  Sample Template
                </button>
              </div>
            </div>

            <div className="excel-card">
              <h3>2. Upload English Books Excel</h3>
              <p className="field-hint">
                Columns: Book No. (Accession Number), Shelf, Author Name, Book
                Name, Category (pick from the drop-down) and, optionally,
                Donated By (donor&apos;s name). Download the Sample Template,
                fill it in and upload it here.
              </p>
              <div className="field">
                <label htmlFor="excel-english">Select English .xlsx</label>
                <input
                  id="excel-english"
                  type="file"
                  accept=".xlsx"
                  onChange={(e) => setEnglishFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={uploadingLang === 'ENGLISH'}
                  onClick={() => handleExcelUpload('ENGLISH', englishFile)}
                >
                  {uploadingLang === 'ENGLISH'
                    ? 'Uploading...'
                    : 'Upload English Excel'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    api
                      .downloadBlob(
                        '/books/template/english',
                        'english-books-template.xlsx',
                      )
                      .catch((err) => notify('error', (err as Error).message))
                  }
                >
                  Sample Template
                </button>
              </div>
            </div>
          </div>

          {importSummary && (
            <div className="alert alert-info">
              <strong>
                Import Result ({importSummary.language}):
              </strong>{' '}
              Processed {importSummary.totalRows} row(s), created{' '}
              {importSummary.createdCount}, skipped {importSummary.skippedCount}.
              {importSummary.errors.length > 0 && (
                <ul style={{ margin: '0.5rem 0 0 1.2rem' }}>
                  {importSummary.errors.map((er, i) => (
                    <li key={i}>
                      Row {er.row}: {er.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="panel-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'end',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '0.85rem',
                  flexWrap: 'wrap',
                  flex: '1 1 420px',
                }}
              >
                <div className="field" style={{ flex: '2 1 220px', marginBottom: 0 }}>
                  <label htmlFor="admin-book-search">
                    Search (English, മലയാളം, Manglish)
                  </label>
                  <input
                    id="admin-book-search"
                    type="search"
                    value={bookSearch}
                    onChange={(e) => {
                      setBookSearch(e.target.value);
                      setBooksPage(1);
                    }}
                    placeholder="Title, മലയാളം, Manglish, author, code..."
                  />
                </div>
                <div className="field" style={{ flex: '1 1 160px', marginBottom: 0 }}>
                  <label htmlFor="admin-book-lang">Language</label>
                  <select
                    id="admin-book-lang"
                    value={bookLangFilter}
                    onChange={(e) => {
                      setBookLangFilter(e.target.value);
                      setBooksPage(1);
                    }}
                  >
                    <option value="ALL">All</option>
                    <option value="MALAYALAM">Malayalam</option>
                    <option value="ENGLISH">English</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingBook(null);
                  setBookModalOpen(true);
                }}
              >
                + Add Book Manually
              </button>
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="books-table-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <caption id="books-table-caption" className="visually-hidden">
                Complete book inventory management table
              </caption>
              <thead>
                <tr>
                  <th>Title &amp; Author</th>
                  <th>Language</th>
                  <th>Category No.</th>
                  <th>Code / Shelf</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                      No books found. Upload an Excel sheet or add a book manually.
                    </td>
                  </tr>
                ) : (
                  books.map((book) => (
                    <tr key={book.id}>
                      <th>
                        {book.titleMalayalam && (
                          <div lang="ml">{book.titleMalayalam}</div>
                        )}
                        <div>{book.title}</div>
                        <small className="field-hint">
                          by{' '}
                          {book.authorMalayalam
                            ? `${book.authorMalayalam} (${book.author})`
                            : book.author}
                        </small>
                      </th>
                      <td data-label="Language">
                        <span
                          className={`badge ${
                            book.language === 'MALAYALAM'
                              ? 'badge-malayalam'
                              : 'badge-english'
                          }`}
                        >
                          {book.language === 'MALAYALAM'
                            ? 'Malayalam'
                            : 'English'}
                        </span>
                      </td>
                      <td data-label="Category">
                        {catNo(book.category?.codeNumber)} —{' '}
                        {categoryName(book.category, 'both')}
                      </td>
                      <td data-label="Code / Shelf">
                        <div>{book.bookCode || '—'}</div>
                        <small className="field-hint">
                          {[book.callNo, book.shelfLocation]
                            .filter(Boolean)
                            .join(' • ')}
                        </small>
                      </td>
                      <td data-label="Availability">
                        <span
                          className={`badge ${
                            book.isAvailable
                              ? 'badge-available'
                              : 'badge-unavailable'
                          }`}
                        >
                          {book.isAvailable ? 'Available' : 'Not Available'}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setEditingBook(book);
                              setBookModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleToggleAvailability(book)}
                          >
                            {book.isAvailable
                              ? 'Mark Unavailable'
                              : 'Mark Available'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteBook(book)}
                          >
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

          <div style={{ marginTop: '1rem' }}>
            <Pagination
              page={booksPage}
              totalPages={booksTotalPages}
              total={booksTotal}
              limit={booksLimit}
              onPageChange={setBooksPage}
              onLimitChange={(nextLimit) => {
                setBooksLimit(nextLimit);
                setBooksPage(1);
              }}
            />
          </div>
        </section>
      )}

      {/* TAB 3: NUMBERED CATEGORIES */}
      {activeTab === 'reviewVideos' && (
        <ReviewVideosAdmin
          notify={notify}
          onCountChange={setReviewVideosCount}
          canUpload={user?.role === 'SUPER_ADMIN' || Boolean(user?.canUploadVideos)}
        />
      )}

      {activeTab === 'checkedOut' && (
        <CheckedOutAdmin notify={notify} onCountChange={setCheckedOutCount} />
      )}

      {activeTab === 'donations' && (
        <DonationsAdmin notify={notify} onNewCountChange={setNewDonationsCount} />
      )}

      {/* TAB: NEW ARRIVALS COVER PAGES */}
      {activeTab === 'newArrivals' && (
        <NewArrivalsAdmin notify={notify} onCountChange={setNewArrivalsCount} />
      )}

      {activeTab === 'categories' && (
        <section aria-label="Numbered categories">
          <div className="panel-card">
            <h2>
              {editingCat
                ? `Edit Category ${catNo(editingCat.codeNumber)}`
                : 'Add Numbered Category'}
            </h2>
            <form
              onSubmit={handleSaveCategory}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '0.85rem',
                alignItems: 'end',
              }}
            >
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="cat-number">Category No.</label>
                <input
                  id="cat-number"
                  type="number"
                  min={1}
                  required
                  value={catNumber}
                  onChange={(e) => setCatNumber(e.target.value)}
                  placeholder="e.g. 46"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="cat-name-ml">മലയാളം (Malayalam)</label>
                <input
                  id="cat-name-ml"
                  type="text"
                  lang="ml"
                  value={catNameMl}
                  onChange={(e) => setCatNameMl(e.target.value)}
                  placeholder="e.g. നോവലുകൾ"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="cat-name">English</label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Novels"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="cat-desc">Description (Optional)</label>
                <input
                  id="cat-desc"
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description"
                />
              </div>
              <div className="row-actions">
                <button type="submit" className="btn btn-primary">
                  {editingCat ? 'Update' : 'Add Category'}
                </button>
                {editingCat && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetCategoryForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="categories-table-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <caption id="categories-table-caption" className="visually-hidden">
                Library categories mapped by number
              </caption>
              <thead>
                <tr>
                  <th>Number</th>
                  <th>മലയാളം</th>
                  <th>English</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <th>{catNo(cat.codeNumber)}</th>
                    <td data-label="മലയാളം" lang="ml">
                      {cat.nameMalayalam || '—'}
                    </td>
                    <td data-label="English">{cat.name}</td>
                    <td data-label="Description">{cat.description || '—'}</td>
                    <td data-label="Actions">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setEditingCat(cat);
                            setCatNumber(String(cat.codeNumber));
                            setCatName(cat.name);
                            setCatNameMl(cat.nameMalayalam || '');
                            setCatDesc(cat.description || '');
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteCategory(cat)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: ANALYTICS */}
      {activeTab === 'analytics' && (
        <section aria-label="Library and NSS volunteer analytics">
          <div className="panel-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h2 style={{ marginBottom: '0.25rem' }}>
                  DHOHSS NSS — Library Analytics
                </h2>
                <p className="field-hint" style={{ margin: 0 }}>
                  Live overview of book inventory, language split, enquiry
                  approvals, neighbour localities, and NSS volunteer deliveries.
                </p>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-amber btn-sm"
                  disabled={exporting}
                  onClick={handleExportExcel}
                >
                  {exporting ? 'Exporting...' : 'Export Excel (.xlsx)'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleExportCsv}
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => loadAnalytics()}
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {!analytics ? (
            <div className="empty-state">Loading analytics...</div>
          ) : (
            <>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-card__label">Total Books</span>
                  <strong className="kpi-card__val">
                    {analytics.books.total}
                  </strong>
                  <span className="kpi-card__sub">
                    {analytics.books.malayalam} Malayalam •{' '}
                    {analytics.books.english} English
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-card__label">Available Now</span>
                  <strong
                    className="kpi-card__val"
                    style={{ color: 'var(--sea)' }}
                  >
                    {analytics.books.available}
                  </strong>
                  <span className="kpi-card__sub">
                    {analytics.books.unavailable} currently reserved/issued
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-card__label">Books Distributed</span>
                  <strong className="kpi-card__val">
                    {analytics.enquiries.distributedTotal ??
                      analytics.enquiries.APPROVED +
                        analytics.enquiries.ASSIGNED_TO_STUDENT +
                        analytics.enquiries.DELIVERED +
                        analytics.enquiries.RETURNED}
                  </strong>
                  <span className="kpi-card__sub">
                    {analytics.enquiries.currentlyOut ??
                      analytics.enquiries.APPROVED +
                        analytics.enquiries.ASSIGNED_TO_STUDENT +
                        analytics.enquiries.DELIVERED}{' '}
                    currently out • {analytics.enquiries.DELIVERED} delivered
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-card__label">Total Enquiries</span>
                  <strong className="kpi-card__val">
                    {analytics.enquiries.total}
                  </strong>
                  <span className="kpi-card__sub">
                    {analytics.enquiries.normal} Normal •{' '}
                    {analytics.enquiries.palliative} Palliative
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-card__label">Active Deliveries</span>
                  <strong className="kpi-card__val">
                    {analytics.enquiries.APPROVED +
                      analytics.enquiries.ASSIGNED_TO_STUDENT +
                      analytics.enquiries.DELIVERED}
                  </strong>
                  <span className="kpi-card__sub">
                    {analytics.enquiries.ASSIGNED_TO_STUDENT} with NSS
                    volunteers
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-card__label">Completed Returns</span>
                  <strong
                    className="kpi-card__val"
                    style={{ color: 'var(--sea)' }}
                  >
                    {analytics.enquiries.RETURNED}
                  </strong>
                  <span className="kpi-card__sub">
                    {analytics.enquiries.REJECTED} rejected
                  </span>
                </div>
              </div>

              <div className="analytics-split">
                <div className="panel-card" style={{ marginBottom: 0 }}>
                  <h3>Enquiry &amp; Delivery Funnel</h3>
                  {(
                    [
                      ['Pending Approval', analytics.enquiries.PENDING, false],
                      ['Approved (Reserved)', analytics.enquiries.APPROVED, false],
                      [
                        'With NSS Volunteer',
                        analytics.enquiries.ASSIGNED_TO_STUDENT,
                        false,
                      ],
                      [
                        'Delivered to Neighbours',
                        analytics.enquiries.DELIVERED,
                        true,
                      ],
                      ['Returned (Available)', analytics.enquiries.RETURNED, true],
                      ['Rejected', analytics.enquiries.REJECTED, false],
                    ] as Array<[string, number, boolean]>
                  ).map(([label, count, sea]) => {
                    const pct =
                      analytics.enquiries.total > 0
                        ? Math.round((count / analytics.enquiries.total) * 100)
                        : 0;
                    return (
                      <div key={label} className="bar-row">
                        <div className="bar-row__meta">
                          <span>{label}</span>
                          <span>
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className={`bar-fill ${sea ? 'bar-fill--sea' : ''}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="panel-card" style={{ marginBottom: 0 }}>
                  <h3>Top Neighbour Localities</h3>
                  {analytics.topLocalities.length === 0 ? (
                    <p className="field-hint">
                      No locality enquiries recorded yet.
                    </p>
                  ) : (
                    analytics.topLocalities.map((loc) => {
                      const pct =
                        analytics.enquiries.total > 0
                          ? Math.round(
                              (loc.count / analytics.enquiries.total) * 100,
                            )
                          : 0;
                      return (
                        <div key={loc.place} className="bar-row">
                          <div className="bar-row__meta">
                            <span>{loc.place}</span>
                            <span>{loc.count} request(s)</span>
                          </div>
                          <div className="bar-track">
                            <div
                              className="bar-fill bar-fill--sea"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="analytics-split">
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="analytics-volunteers-caption"
                  className="table-wrapper"
                >
                  <table className="data-table">
                    <caption
                      id="analytics-volunteers-caption"
                      className="visually-hidden"
                    >
                      NSS Volunteer delivery activity
                    </caption>
                    <thead>
                      <tr>
                        <th>NSS Volunteer</th>
                        <th>Total Handled</th>
                        <th>Active</th>
                        <th>Returned</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.volunteers.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center' }}>
                            No NSS volunteers assigned yet.
                          </td>
                        </tr>
                      ) : (
                        analytics.volunteers.map((v) => (
                          <tr key={v.name}>
                            <th>{v.name}</th>
                            <td data-label="Total">{v.total}</td>
                            <td data-label="Active">{v.active}</td>
                            <td data-label="Returned">{v.completed}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="analytics-books-caption"
                  className="table-wrapper"
                >
                  <table className="data-table">
                    <caption
                      id="analytics-books-caption"
                      className="visually-hidden"
                    >
                      Most requested books
                    </caption>
                    <thead>
                      <tr>
                        <th>Most Requested Book</th>
                        <th>Language</th>
                        <th>Enquiries</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topRequestedBooks.length === 0 ? (
                        <tr>
                          <td colSpan={3} style={{ textAlign: 'center' }}>
                            No book enquiries yet.
                          </td>
                        </tr>
                      ) : (
                        analytics.topRequestedBooks.map((b) => (
                          <tr key={b.bookId}>
                            <th>{b.title}</th>
                            <td data-label="Language">{b.language}</td>
                            <td data-label="Enquiries">{b.count}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="analytics-categories-caption"
                className="table-wrapper"
                style={{ marginBottom: '1.5rem' }}
              >
                <table className="data-table">
                  <caption
                    id="analytics-categories-caption"
                    className="visually-hidden"
                  >
                    Inventory breakdown by numbered category
                  </caption>
                  <thead>
                    <tr>
                      <th>Category No.</th>
                      <th>Category Name</th>
                      <th>Total Books</th>
                      <th>Available</th>
                      <th>Not Available</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.categoryBreakdown.map((cat) => (
                      <tr key={cat.id}>
                        <th>{catNo(cat.codeNumber)}</th>
                        <td data-label="Name">{categoryName(cat, 'both')}</td>
                        <td data-label="Total">{cat.total}</td>
                        <td data-label="Available">{cat.available}</td>
                        <td data-label="Not Available">{cat.unavailable}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* SORTABLE DISTRIBUTION RECORDS BY PHONE, NAME, AND DATE */}
              <div className="panel-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div>
                    <h3 style={{ marginBottom: '0.2rem' }}>
                      Distributed &amp; Enquiry Records (Sort by Name, Phone,
                      Date)
                    </h3>
                    <p className="field-hint" style={{ margin: 0 }}>
                      Showing {filteredSortedRecords.length} of{' '}
                      {allEnquiries.length} record(s). Click column headers or
                      use the controls below to sort.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: '0.85rem',
                    alignItems: 'end',
                  }}
                >
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-search">
                      Search Name / Phone / Book
                    </label>
                    <input
                      id="dist-search"
                      type="search"
                      value={distQuery}
                      onChange={(e) => setDistQuery(e.target.value)}
                      placeholder="Name, phone, place, palliative..."
                    />
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-date-from">From Date</label>
                    <input
                      id="dist-date-from"
                      type="date"
                      value={distDateFrom}
                      onChange={(e) => setDistDateFrom(e.target.value)}
                    />
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-date-to">To Date</label>
                    <input
                      id="dist-date-to"
                      type="date"
                      value={distDateTo}
                      onChange={(e) => setDistDateTo(e.target.value)}
                    />
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-type">Type</label>
                    <select
                      id="dist-type"
                      value={distType}
                      onChange={(e) =>
                        setDistType(
                          e.target.value as 'ALL' | 'NORMAL' | 'PALLIATIVE',
                        )
                      }
                    >
                      <option value="ALL">All Types</option>
                      <option value="NORMAL">Normal</option>
                      <option value="PALLIATIVE">Palliative</option>
                    </select>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-status">Status</label>
                    <select
                      id="dist-status"
                      value={distStatus}
                      onChange={(e) => setDistStatus(e.target.value)}
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="DISTRIBUTED">
                        Distributed (Approved / Out / Returned)
                      </option>
                      <option value="PENDING">Pending Approval</option>
                      <option value="APPROVED">Approved</option>
                      <option value="ASSIGNED_TO_STUDENT">
                        With NSS Volunteer
                      </option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="RETURNED">Returned</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-sort-col">Sort By</label>
                    <select
                      id="dist-sort-col"
                      value={sortCol}
                      onChange={(e) =>
                        setSortCol(e.target.value as 'name' | 'phone' | 'date')
                      }
                    >
                      <option value="date">Date</option>
                      <option value="name">Person Name</option>
                      <option value="phone">Phone Number</option>
                    </select>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="dist-sort-dir">Order</label>
                    <select
                      id="dist-sort-dir"
                      value={sortDir}
                      onChange={(e) =>
                        setSortDir(
                          e.target.value as 'ascending' | 'descending',
                        )
                      }
                    >
                      <option value="descending">Descending (Z-A / Newest)</option>
                      <option value="ascending">Ascending (A-Z / Oldest)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div role="status" className="visually-hidden">
                {sortStatusMsg}
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="analytics-distribution-caption"
                className="table-wrapper"
              >
                <table className="data-table">
                  <caption
                    id="analytics-distribution-caption"
                    className="visually-hidden"
                  >
                    Sortable distribution and enquiry records by person name,
                    phone number, and date
                  </caption>
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        {...(sortCol === 'name' ? { 'aria-sort': sortDir } : {})}
                      >
                        <button
                          type="button"
                          className="sort-btn"
                          aria-description="Sortable"
                          onClick={() => toggleSort('name', 'Person Name')}
                        >
                          Person Name
                        </button>
                      </th>
                      <th
                        scope="col"
                        {...(sortCol === 'phone' ? { 'aria-sort': sortDir } : {})}
                      >
                        <button
                          type="button"
                          className="sort-btn"
                          aria-description="Sortable"
                          onClick={() => toggleSort('phone', 'Phone Number')}
                        >
                          Phone Number
                        </button>
                      </th>
                      <th
                        scope="col"
                        {...(sortCol === 'date' ? { 'aria-sort': sortDir } : {})}
                      >
                        <button
                          type="button"
                          className="sort-btn"
                          aria-description="Sortable"
                          onClick={() => toggleSort('date', 'Date')}
                        >
                          Date
                        </button>
                      </th>
                      <th>Type</th>
                      <th>Book</th>
                      <th>Place &amp; NSS Volunteer</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSortedRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          style={{ textAlign: 'center', padding: '2rem' }}
                        >
                          No matching records found.
                        </td>
                      </tr>
                    ) : (
                      filteredSortedRecords.map((enq) => {
                        const badge = STATUS_LABELS[enq.status];
                        const formattedDate = new Date(
                          enq.createdAt,
                        ).toLocaleString();
                        return (
                          <tr key={enq.id}>
                            <th>{enq.requesterName}</th>
                            <td data-label="Phone Number">{enq.phoneNumber}</td>
                            <td data-label="Date">
                              <time dateTime={enq.createdAt}>
                                {formattedDate}
                              </time>
                            </td>
                            <td data-label="Type">
                              {enq.isPalliative ? (
                                <>
                                  <span className="badge badge-malayalam">
                                    Palliative
                                  </span>
                                  <div className="field-hint">
                                    {enq.palliativeName}
                                  </div>
                                </>
                              ) : (
                                <span className="badge badge-english">
                                  Normal
                                </span>
                              )}
                            </td>
                            <td data-label="Book">
                              {enq.book?.titleMalayalam
                                ? `${enq.book.titleMalayalam} (${enq.book.title})`
                                : enq.book?.title}
                            </td>
                            <td data-label="Place & Volunteer">
                              <div>{enq.place}</div>
                              {enq.assignedStudentName && (
                                <small className="field-hint">
                                  NSS: {enq.assignedStudentName}
                                </small>
                              )}
                            </td>
                            <td data-label="Status">
                              <span className={`badge ${badge.cls}`}>
                                {badge.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 5: USERS (SUPER ADMIN ONLY) */}
      {activeTab === 'users' && user?.role === 'SUPER_ADMIN' && (
        <section aria-label="User creation and management">
          <div className="panel-card">
            <h2>Create New Admin / Staff User</h2>
            <p className="field-hint">
              As the main Super Admin, you can create additional user accounts
              who can sign in with JWT to manage books and enquiries.
            </p>

            <form
              onSubmit={handleCreateUser}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '0.85rem',
                alignItems: 'end',
              }}
            >
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="new-user-name">Full Name</label>
                <input
                  id="new-user-name"
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Librarian Name"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="new-user-email">Email</label>
                <input
                  id="new-user-email"
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="staff@library.local"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="new-user-password">Password</label>
                <input
                  id="new-user-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Min 6 characters"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="new-user-role">Role</label>
                <select
                  id="new-user-role"
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                >
                  <option value="ADMIN">Librarian / Admin</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>
              <label className="perm-check" style={{ marginBottom: 0 }}>
                <input
                  type="checkbox"
                  checked={newUserRole === 'SUPER_ADMIN' || newUserCanVideo}
                  disabled={newUserRole === 'SUPER_ADMIN'}
                  onChange={(e) => setNewUserCanVideo(e.target.checked)}
                />
                <span>Can upload Book Review videos</span>
              </label>
              <button type="submit" className="btn btn-primary">
                Create User
              </button>
            </form>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="users-table-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <caption id="users-table-caption" className="visually-hidden">
                Registered library admin and staff users
              </caption>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Review Videos</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <th>{u.name}</th>
                    <td data-label="Email">{u.email}</td>
                    <td data-label="Role">{u.role}</td>
                    <td data-label="Status">
                      <span
                        className={`badge ${
                          u.isActive ? 'badge-available' : 'badge-unavailable'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td data-label="Review Videos">
                      {u.role === 'SUPER_ADMIN' ? (
                        <span className="badge badge-available">Always allowed</span>
                      ) : (
                        <label className="perm-check">
                          <input
                            type="checkbox"
                            checked={Boolean(u.canUploadVideos)}
                            onChange={() => handleToggleVideoPermission(u)}
                          />
                          <span>{u.canUploadVideos ? 'Can upload' : 'Not allowed'}</span>
                        </label>
                      )}
                    </td>
                    <td data-label="Actions">
                      {u.id !== user.id ? (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleUserActive(u)}
                        >
                          {u.isActive ? 'Disable' : 'Activate'}
                        </button>
                      ) : (
                        <span className="field-hint">Current User</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Book Add/Edit Modal */}
      <BookFormModal
        open={bookModalOpen}
        editingBook={editingBook}
        categories={categories}
        onClose={() => setBookModalOpen(false)}
        onSaved={loadBooks}
      />

      {/* Assign NSS Volunteer Delivery Modal */}
      <ModalDialog
        open={Boolean(assignModalEnquiry)}
        title="Pass Book to NSS Volunteer for Delivery"
        onClose={() => setAssignModalEnquiry(null)}
      >
        {assignModalEnquiry && (
          <>
            <div className="alert alert-info">
              <strong>{assignModalEnquiry.book?.title}</strong>
              <br />
              <span>
                Deliver to: <strong>{assignModalEnquiry.requesterName}</strong>{' '}
                ({assignModalEnquiry.phoneNumber})
              </span>
              <br />
              <span>
                Locality: <strong>{assignModalEnquiry.place}</strong>
                {assignModalEnquiry.landmark
                  ? ` • Landmark: ${assignModalEnquiry.landmark}`
                  : ''}
              </span>
            </div>

            <form onSubmit={handleAssignStudentSubmit}>
              <div className="field">
                <label htmlFor="assign-student-name">
                  NSS Volunteer Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="assign-student-name"
                  type="text"
                  required
                  autoFocus
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Name of NSS volunteer delivering the book"
                />
              </div>
              <div className="field">
                <label htmlFor="assign-student-phone">
                  NSS Volunteer Phone (Optional)
                </label>
                <input
                  id="assign-student-phone"
                  type="tel"
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="NSS volunteer contact number"
                />
              </div>
              <div className="field">
                <label htmlFor="assign-admin-notes">
                  Delivery Notes (Optional)
                </label>
                <textarea
                  id="assign-admin-notes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Instructions for reaching the locality"
                />
              </div>
              <div className="dialog-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAssignModalEnquiry(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Assign to NSS Volunteer
                </button>
              </div>
            </form>
          </>
        )}
      </ModalDialog>
    </main>
  );
}
