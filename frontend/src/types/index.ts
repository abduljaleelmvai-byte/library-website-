export type UserRole = 'SUPER_ADMIN' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  /** May upload Book Review videos (Super Admins always may). */
  canUploadVideos?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  codeNumber: number;
  name: string;
  nameMalayalam?: string | null;
  description: string | null;
}

export type BookLanguage = 'MALAYALAM' | 'ENGLISH';

export interface Book {
  id: string;
  bookCode: string | null;
  callNo: string | null;
  title: string;
  titleMalayalam: string | null;
  author: string;
  authorMalayalam: string | null;
  language: BookLanguage;
  categoryId: string;
  category: Category;
  section: string | null;
  genre: string | null;
  genreMalayalam: string | null;
  originalCategory: string | null;
  isbn: string | null;
  publisher: string | null;
  publishedYear: number | null;
  shelfLocation: string | null;
  donorName?: string | null;
  description: string | null;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'ASSIGNED_TO_STUDENT'
  | 'DELIVERED'
  | 'RETURNED'
  | 'REJECTED';

export interface Enquiry {
  id: string;
  bookId: string;
  book: Book;
  requesterName: string;
  phoneNumber: string;
  place: string;
  landmark: string | null;
  isPalliative: boolean;
  palliativeName: string | null;
  status: EnquiryStatus;
  assignedStudentName: string | null;
  assignedStudentPhone: string | null;
  adminNotes: string | null;
  approvedById: string | null;
  approvedBy?: User | null;
  approvedAt: string | null;
  assignedAt: string | null;
  deliveredAt: string | null;
  returnedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExcelImportResult {
  language: BookLanguage;
  totalRows: number;
  createdCount: number;
  skippedCount: number;
  errors: Array<{ row: number; reason: string }>;
}

export interface PaginatedBooksResponse {
  items: Book[];
  total: number;
  availableCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LibraryAnalytics {
  books: {
    total: number;
    available: number;
    unavailable: number;
    malayalam: number;
    english: number;
  };
  enquiries: {
    total: number;
    normal: number;
    palliative: number;
    distributedTotal?: number;
    currentlyOut?: number;
    PENDING: number;
    APPROVED: number;
    ASSIGNED_TO_STUDENT: number;
    DELIVERED: number;
    RETURNED: number;
    REJECTED: number;
  };
  categoryBreakdown: Array<{
    id: string;
    codeNumber: number;
    name: string;
    nameMalayalam?: string | null;
    total: number;
    available: number;
    unavailable: number;
  }>;
  topLocalities: Array<{ place: string; count: number }>;
  volunteers: Array<{
    name: string;
    total: number;
    active: number;
    completed: number;
  }>;
  topRequestedBooks: Array<{
    bookId: string;
    title: string;
    language: string;
    count: number;
  }>;
}
