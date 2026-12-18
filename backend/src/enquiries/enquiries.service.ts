import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { Enquiry, EnquiryStatus } from '../entities/enquiry.entity';
import { Book, BookLanguage } from '../entities/book.entity';
import { Category } from '../entities/category.entity';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { AssignStudentDto } from './dto/assign-student.dto';
import { AdminNotesDto } from './dto/admin-notes.dto';

@Injectable()
export class EnquiriesService {
  constructor(
    @InjectRepository(Enquiry)
    private readonly enquiriesRepo: Repository<Enquiry>,
    @InjectRepository(Book)
    private readonly booksRepo: Repository<Book>,
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateEnquiryDto) {
    const book = await this.booksRepo.findOne({ where: { id: dto.bookId } });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    if (!book.isAvailable) {
      throw new BadRequestException(
        'This book is currently not available for enquiry.',
      );
    }

    const isPalliative = dto.isPalliative === true;
    const palliativeName = isPalliative
      ? dto.palliativeName?.trim() || null
      : null;

    if (isPalliative && !palliativeName) {
      throw new BadRequestException(
        'Name of the Palliative is required when Palliative is selected.',
      );
    }

    const enquiry = this.enquiriesRepo.create({
      bookId: book.id,
      requesterName: dto.requesterName.trim(),
      phoneNumber: dto.phoneNumber.trim(),
      place: dto.place.trim(),
      landmark: dto.landmark?.trim() || null,
      isPalliative,
      palliativeName,
      status: EnquiryStatus.PENDING,
    });

    const saved = await this.enquiriesRepo.save(enquiry);
    return this.findOne(saved.id);
  }

  async findAll(status?: EnquiryStatus, palliative?: string) {
    const qb = this.enquiriesRepo
      .createQueryBuilder('enquiry')
      .leftJoinAndSelect('enquiry.book', 'book')
      .leftJoinAndSelect('book.category', 'category')
      .leftJoinAndSelect('enquiry.approvedBy', 'approvedBy')
      .orderBy('enquiry.createdAt', 'DESC');

    if (status) {
      qb.andWhere('enquiry.status = :status', { status });
    }

    if (palliative === 'true') {
      qb.andWhere('enquiry.isPalliative = true');
    } else if (palliative === 'false') {
      qb.andWhere('enquiry.isPalliative = false');
    }

    return qb.getMany();
  }

  async findOne(id: string) {
    const enquiry = await this.enquiriesRepo.findOne({
      where: { id },
      relations: ['book', 'book.category', 'approvedBy'],
    });
    if (!enquiry) {
      throw new NotFoundException('Enquiry not found');
    }
    return enquiry;
  }

  async approve(id: string, adminUserId: string, dto?: AdminNotesDto) {
    await this.dataSource.transaction(async (manager) => {
      const enquiry = await manager.findOne(Enquiry, {
        where: { id },
      });
      if (!enquiry) {
        throw new NotFoundException('Enquiry not found');
      }
      if (enquiry.status !== EnquiryStatus.PENDING) {
        throw new BadRequestException(
          `Cannot approve enquiry in status ${enquiry.status}`,
        );
      }

      const book = await manager
        .createQueryBuilder(Book, 'book')
        .setLock('pessimistic_write')
        .where('book.id = :id', { id: enquiry.bookId })
        .getOne();
      if (!book) {
        throw new NotFoundException('Associated book not found');
      }
      if (!book.isAvailable) {
        throw new BadRequestException(
          'This book is already marked as Not Available (possibly approved for another request).',
        );
      }

      book.isAvailable = false;
      await manager.save(Book, book);

      enquiry.status = EnquiryStatus.APPROVED;
      enquiry.approvedById = adminUserId;
      enquiry.approvedAt = new Date();
      if (dto?.adminNotes !== undefined) {
        enquiry.adminNotes = dto.adminNotes.trim() || null;
      }
      await manager.save(Enquiry, enquiry);
    });

    return this.findOne(id);
  }

  async assignStudent(id: string, dto: AssignStudentDto) {
    const enquiry = await this.findOne(id);
    if (
      enquiry.status !== EnquiryStatus.APPROVED &&
      enquiry.status !== EnquiryStatus.ASSIGNED_TO_STUDENT
    ) {
      throw new BadRequestException(
        'Enquiry must be approved before assigning a student for delivery.',
      );
    }

    enquiry.status = EnquiryStatus.ASSIGNED_TO_STUDENT;
    enquiry.assignedStudentName = dto.studentName.trim();
    enquiry.assignedStudentPhone = dto.studentPhone?.trim() || null;
    enquiry.assignedAt = new Date();
    if (dto.adminNotes !== undefined) {
      enquiry.adminNotes = dto.adminNotes.trim() || null;
    }

    await this.enquiriesRepo.save(enquiry);
    return this.findOne(id);
  }

  async markDelivered(id: string, dto?: AdminNotesDto) {
    const enquiry = await this.findOne(id);
    if (
      enquiry.status !== EnquiryStatus.APPROVED &&
      enquiry.status !== EnquiryStatus.ASSIGNED_TO_STUDENT
    ) {
      throw new BadRequestException(
        'Enquiry must be approved or assigned to a student before marking delivered.',
      );
    }

    enquiry.status = EnquiryStatus.DELIVERED;
    enquiry.deliveredAt = new Date();
    if (dto?.adminNotes !== undefined) {
      enquiry.adminNotes = dto.adminNotes.trim() || null;
    }

    await this.enquiriesRepo.save(enquiry);
    return this.findOne(id);
  }

  async markReturned(id: string, dto?: AdminNotesDto) {
    await this.dataSource.transaction(async (manager) => {
      const enquiry = await manager.findOne(Enquiry, { where: { id } });
      if (!enquiry) {
        throw new NotFoundException('Enquiry not found');
      }
      if (
        enquiry.status !== EnquiryStatus.APPROVED &&
        enquiry.status !== EnquiryStatus.ASSIGNED_TO_STUDENT &&
        enquiry.status !== EnquiryStatus.DELIVERED
      ) {
        throw new BadRequestException(
          `Cannot mark enquiry returned from status ${enquiry.status}`,
        );
      }

      const book = await manager
        .createQueryBuilder(Book, 'book')
        .setLock('pessimistic_write')
        .where('book.id = :id', { id: enquiry.bookId })
        .getOne();
      if (book) {
        book.isAvailable = true;
        await manager.save(Book, book);
      }

      enquiry.status = EnquiryStatus.RETURNED;
      enquiry.returnedAt = new Date();
      if (dto?.adminNotes !== undefined) {
        enquiry.adminNotes = dto.adminNotes.trim() || null;
      }
      await manager.save(Enquiry, enquiry);
    });

    return this.findOne(id);
  }

  async reject(id: string, dto?: AdminNotesDto) {
    const enquiry = await this.findOne(id);
    if (enquiry.status !== EnquiryStatus.PENDING) {
      throw new BadRequestException(
        'Only pending enquiries can be rejected.',
      );
    }

    enquiry.status = EnquiryStatus.REJECTED;
    if (dto?.adminNotes !== undefined) {
      enquiry.adminNotes = dto.adminNotes.trim() || null;
    }
    await this.enquiriesRepo.save(enquiry);
    return this.findOne(id);
  }

  async getAnalytics() {
    const [books, categories, enquiries] = await Promise.all([
      this.booksRepo.find(),
      this.categoriesRepo.find({ order: { codeNumber: 'ASC' } }),
      this.enquiriesRepo.find({
        relations: ['book'],
        order: { createdAt: 'DESC' },
      }),
    ]);

    const totalBooks = books.length;
    const availableBooks = books.filter((b) => b.isAvailable).length;
    const unavailableBooks = totalBooks - availableBooks;
    const malayalamBooks = books.filter(
      (b) => b.language === BookLanguage.MALAYALAM,
    ).length;
    const englishBooks = books.filter(
      (b) => b.language === BookLanguage.ENGLISH,
    ).length;

    const statusCounts: Record<EnquiryStatus, number> = {
      [EnquiryStatus.PENDING]: 0,
      [EnquiryStatus.APPROVED]: 0,
      [EnquiryStatus.ASSIGNED_TO_STUDENT]: 0,
      [EnquiryStatus.DELIVERED]: 0,
      [EnquiryStatus.RETURNED]: 0,
      [EnquiryStatus.REJECTED]: 0,
    };

    const localityMap = new Map<string, number>();
    const volunteerMap = new Map<
      string,
      { name: string; total: number; active: number; completed: number }
    >();
    const bookReqMap = new Map<
      string,
      { bookId: string; title: string; language: string; count: number }
    >();

    for (const enq of enquiries) {
      statusCounts[enq.status] = (statusCounts[enq.status] || 0) + 1;

      const placeKey = enq.place.trim();
      if (placeKey) {
        localityMap.set(placeKey, (localityMap.get(placeKey) || 0) + 1);
      }

      if (enq.assignedStudentName) {
        const vKey = enq.assignedStudentName.trim();
        const curr = volunteerMap.get(vKey) || {
          name: vKey,
          total: 0,
          active: 0,
          completed: 0,
        };
        curr.total += 1;
        if (
          enq.status === EnquiryStatus.ASSIGNED_TO_STUDENT ||
          enq.status === EnquiryStatus.DELIVERED
        ) {
          curr.active += 1;
        } else if (enq.status === EnquiryStatus.RETURNED) {
          curr.completed += 1;
        }
        volunteerMap.set(vKey, curr);
      }

      if (enq.book) {
        const currBook = bookReqMap.get(enq.bookId) || {
          bookId: enq.bookId,
          title: enq.book.titleMalayalam
            ? `${enq.book.titleMalayalam} (${enq.book.title})`
            : enq.book.title,
          language: enq.book.language,
          count: 0,
        };
        currBook.count += 1;
        bookReqMap.set(enq.bookId, currBook);
      }
    }

    const categoryBreakdown = categories.map((cat) => {
      const catBooks = books.filter((b) => b.categoryId === cat.id);
      const avail = catBooks.filter((b) => b.isAvailable).length;
      return {
        id: cat.id,
        codeNumber: cat.codeNumber,
        name: cat.name,
        nameMalayalam: cat.nameMalayalam,
        total: catBooks.length,
        available: avail,
        unavailable: catBooks.length - avail,
      };
    });

    const topLocalities = Array.from(localityMap.entries())
      .map(([place, count]) => ({ place, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const volunteers = Array.from(volunteerMap.values()).sort(
      (a, b) => b.total - a.total,
    );

    const topRequestedBooks = Array.from(bookReqMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const currentlyOut =
      statusCounts[EnquiryStatus.APPROVED] +
      statusCounts[EnquiryStatus.ASSIGNED_TO_STUDENT] +
      statusCounts[EnquiryStatus.DELIVERED];
    const distributedTotal = currentlyOut + statusCounts[EnquiryStatus.RETURNED];

    return {
      books: {
        total: totalBooks,
        available: availableBooks,
        unavailable: unavailableBooks,
        malayalam: malayalamBooks,
        english: englishBooks,
      },
      enquiries: {
        total: enquiries.length,
        normal: enquiries.filter((e) => !e.isPalliative).length,
        palliative: enquiries.filter((e) => e.isPalliative).length,
        distributedTotal,
        currentlyOut,
        ...statusCounts,
      },
      categoryBreakdown,
      topLocalities,
      volunteers,
      topRequestedBooks,
    };
  }

  async exportAnalyticsExcel(filters: {
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    type?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<Buffer> {
    const [analytics, enquiries] = await Promise.all([
      this.getAnalytics(),
      this.enquiriesRepo.find({
        relations: ['book', 'book.category'],
        order: { createdAt: 'DESC' },
      }),
    ]);

    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: 'base',
    });

    const filtered = enquiries
      .filter((enq) => {
        if (filters.type === 'NORMAL' && enq.isPalliative) return false;
        if (filters.type === 'PALLIATIVE' && !enq.isPalliative) return false;

        if (filters.status === 'DISTRIBUTED') {
          if (
            enq.status !== EnquiryStatus.APPROVED &&
            enq.status !== EnquiryStatus.ASSIGNED_TO_STUDENT &&
            enq.status !== EnquiryStatus.DELIVERED &&
            enq.status !== EnquiryStatus.RETURNED
          ) {
            return false;
          }
        } else if (
          filters.status &&
          filters.status !== 'ALL' &&
          enq.status !== filters.status
        ) {
          return false;
        }

        if (filters.search && filters.search.trim()) {
          const q = filters.search.trim().toLowerCase();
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
        if (filters.dateFrom && rowDate < filters.dateFrom) return false;
        if (filters.dateTo && rowDate > filters.dateTo) return false;
        return true;
      })
      .sort((a, b) => {
        const factor = filters.sortOrder === 'ascending' ? 1 : -1;
        if (filters.sortBy === 'name') {
          return factor * collator.compare(a.requesterName, b.requesterName);
        }
        if (filters.sortBy === 'phone') {
          return factor * collator.compare(a.phoneNumber, b.phoneNumber);
        }
        return (
          factor *
          (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        );
      });

    const workbook = new ExcelJS.Workbook();

    const recordsSheet = workbook.addWorksheet('Distribution Records');
    recordsSheet.columns = [
      { header: 'Person Name', key: 'requesterName', width: 24 },
      { header: 'Phone Number', key: 'phoneNumber', width: 16 },
      { header: 'Enquiry Date', key: 'createdAt', width: 22 },
      { header: 'Type', key: 'type', width: 14 },
      { header: 'Palliative Name', key: 'palliativeName', width: 24 },
      { header: 'Book Title', key: 'bookTitle', width: 28 },
      { header: 'Malayalam Title', key: 'bookTitleMl', width: 28 },
      { header: 'Language', key: 'language', width: 12 },
      { header: 'Place', key: 'place', width: 20 },
      { header: 'Landmark', key: 'landmark', width: 22 },
      { header: 'NSS Volunteer', key: 'volunteer', width: 20 },
      { header: 'Volunteer Phone', key: 'volunteerPhone', width: 16 },
      { header: 'Status', key: 'status', width: 22 },
      { header: 'Approved At', key: 'approvedAt', width: 22 },
      { header: 'Delivered At', key: 'deliveredAt', width: 22 },
      { header: 'Returned At', key: 'returnedAt', width: 22 },
    ];
    recordsSheet.getRow(1).font = { bold: true };

    for (const enq of filtered) {
      recordsSheet.addRow({
        requesterName: enq.requesterName,
        phoneNumber: enq.phoneNumber,
        createdAt: new Date(enq.createdAt).toLocaleString(),
        type: enq.isPalliative ? 'Palliative' : 'Normal',
        palliativeName: enq.palliativeName || '',
        bookTitle: enq.book?.title || '',
        bookTitleMl: enq.book?.titleMalayalam || '',
        language: enq.book?.language || '',
        place: enq.place,
        landmark: enq.landmark || '',
        volunteer: enq.assignedStudentName || '',
        volunteerPhone: enq.assignedStudentPhone || '',
        status: enq.status,
        approvedAt: enq.approvedAt
          ? new Date(enq.approvedAt).toLocaleString()
          : '',
        deliveredAt: enq.deliveredAt
          ? new Date(enq.deliveredAt).toLocaleString()
          : '',
        returnedAt: enq.returnedAt
          ? new Date(enq.returnedAt).toLocaleString()
          : '',
      });
    }

    const summarySheet = workbook.addWorksheet('Summary & Counts');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 34 },
      { header: 'Count / Value', key: 'value', width: 20 },
    ];
    summarySheet.getRow(1).font = { bold: true };
    summarySheet.addRows([
      { metric: 'Total Books', value: analytics.books.total },
      { metric: 'Malayalam Books', value: analytics.books.malayalam },
      { metric: 'English Books', value: analytics.books.english },
      { metric: 'Available Books', value: analytics.books.available },
      { metric: 'Not Available (Reserved/Issued)', value: analytics.books.unavailable },
      { metric: 'Total Enquiries', value: analytics.enquiries.total },
      { metric: 'Normal Enquiries', value: analytics.enquiries.normal },
      { metric: 'Palliative Enquiries', value: analytics.enquiries.palliative },
      { metric: 'Books Distributed (Total)', value: analytics.enquiries.distributedTotal },
      { metric: 'Currently Out (With Volunteers/Neighbours)', value: analytics.enquiries.currentlyOut },
      { metric: 'Pending Approval', value: analytics.enquiries.PENDING },
      { metric: 'Approved', value: analytics.enquiries.APPROVED },
      { metric: 'With NSS Volunteer', value: analytics.enquiries.ASSIGNED_TO_STUDENT },
      { metric: 'Delivered to Neighbours', value: analytics.enquiries.DELIVERED },
      { metric: 'Returned', value: analytics.enquiries.RETURNED },
      { metric: 'Rejected', value: analytics.enquiries.REJECTED },
    ]);

    const catSheet = workbook.addWorksheet('Category Breakdown');
    catSheet.columns = [
      { header: 'Category Number', key: 'codeNumber', width: 18 },
      { header: 'Category Name', key: 'name', width: 32 },
      { header: 'Total Books', key: 'total', width: 14 },
      { header: 'Available', key: 'available', width: 14 },
      { header: 'Not Available', key: 'unavailable', width: 14 },
    ];
    catSheet.getRow(1).font = { bold: true };
    catSheet.addRows(analytics.categoryBreakdown);

    const arrayBuffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }
}
