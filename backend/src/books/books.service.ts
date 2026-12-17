import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, IsNull, Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { Book, BookLanguage } from '../entities/book.entity';
import { Category } from '../entities/category.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import {
  buildBookSearchFields,
  normalizeMalayalamText,
  toPhoneticKey,
} from './search-normalizer';

export interface ExcelImportResult {
  language: BookLanguage;
  totalRows: number;
  createdCount: number;
  skippedCount: number;
  errors: Array<{ row: number; reason: string }>;
}

@Injectable()
export class BooksService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepo: Repository<Book>,
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
  ) {}

  async onApplicationBootstrap() {
    try {
      const pending = await this.booksRepo.find({
        where: { searchText: IsNull() },
      });
      if (pending.length === 0) return;

      for (const b of pending) {
        const { searchText, searchPhonetic } = buildBookSearchFields(b);
        b.searchText = searchText;
        b.searchPhonetic = searchPhonetic;
      }
      const chunkSize = 250;
      for (let i = 0; i < pending.length; i += chunkSize) {
        await this.booksRepo.save(pending.slice(i, i + chunkSize));
      }
    } catch {
      // Ignore if migrations have not run yet
    }
  }

  async findAll(query: QueryBooksDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 24;

    const qb = this.booksRepo
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.category', 'category')
      .orderBy('book.createdAt', 'DESC');

    if (query.language) {
      qb.andWhere('book.language = :language', { language: query.language });
    }

    if (query.categoryNumber !== undefined) {
      qb.andWhere('category.codeNumber = :codeNumber', {
        codeNumber: query.categoryNumber,
      });
    }

    if (query.available === 'true') {
      qb.andWhere('book.isAvailable = true');
    } else if (query.available === 'false') {
      qb.andWhere('book.isAvailable = false');
    }

    if (query.search && query.search.trim().length > 0) {
      const tokens = query.search
        .trim()
        .split(/\s+/)
        .filter((t) => t.length > 0);

      tokens.forEach((token, idx) => {
        const rawTerm = `%${normalizeMalayalamText(token)}%`;
        const phonetic = toPhoneticKey(token);
        const phoneticTerm = phonetic ? `%${phonetic}%` : '';

        qb.andWhere(
          new Brackets((sub) => {
            sub
              .where(`COALESCE(book.searchText, '') LIKE :rawTerm${idx}`, {
                [`rawTerm${idx}`]: rawTerm,
              })
              .orWhere(`LOWER(book.title) LIKE :rawTerm${idx}`)
              .orWhere(`LOWER(book.author) LIKE :rawTerm${idx}`)
              .orWhere(`LOWER(category.name) LIKE :rawTerm${idx}`);

            if (phoneticTerm) {
              sub.orWhere(
                `COALESCE(book.searchPhonetic, '') LIKE :phoneticTerm${idx}`,
                { [`phoneticTerm${idx}`]: phoneticTerm },
              );
            }
          }),
        );
      });
    }

    const availableCountPromise =
      query.available === 'false'
        ? Promise.resolve(0)
        : query.available === 'true'
          ? null
          : qb.clone().andWhere('book.isAvailable = true').getCount();

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    const availableCount =
      availableCountPromise === null ? total : await availableCountPromise;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items,
      total,
      availableCount,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(id: string) {
    const book = await this.booksRepo.findOne({ where: { id } });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

  private async resolveCategory(
    categoryNumber?: number,
    categoryId?: string,
  ): Promise<Category> {
    if (categoryNumber !== undefined) {
      const cat = await this.categoriesRepo.findOne({
        where: { codeNumber: categoryNumber },
      });
      if (!cat) {
        throw new NotFoundException(
          `Category number ${categoryNumber} does not exist. Please pick a valid category number.`,
        );
      }
      return cat;
    }

    if (categoryId) {
      const cat = await this.categoriesRepo.findOne({
        where: { id: categoryId },
      });
      if (!cat) {
        throw new NotFoundException('Selected category does not exist');
      }
      return cat;
    }

    throw new BadRequestException(
      'Please provide categoryNumber (or categoryId)',
    );
  }

  async create(dto: CreateBookDto) {
    const category = await this.resolveCategory(
      dto.categoryNumber,
      dto.categoryId,
    );

    const baseBook = {
      bookCode: dto.bookCode?.trim() || null,
      callNo: dto.callNo?.trim() || null,
      title: dto.title.trim(),
      titleMalayalam: dto.titleMalayalam?.trim() || null,
      author: dto.author.trim(),
      authorMalayalam: dto.authorMalayalam?.trim() || null,
      language: dto.language,
      categoryId: category.id,
      category,
      section: dto.section?.trim() || null,
      genre: dto.genre?.trim() || null,
      genreMalayalam: dto.genreMalayalam?.trim() || null,
      originalCategory: dto.originalCategory?.trim() || null,
      isbn: dto.isbn?.trim() || null,
      publisher: dto.publisher?.trim() || null,
      publishedYear: dto.publishedYear ?? null,
      shelfLocation: dto.shelfLocation?.trim() || null,
      description: dto.description?.trim() || null,
      isAvailable: dto.isAvailable ?? true,
    };

    const { searchText, searchPhonetic } = buildBookSearchFields(baseBook);

    const book = this.booksRepo.create({
      ...baseBook,
      searchText,
      searchPhonetic,
    });

    const saved = await this.booksRepo.save(book);
    return this.findOne(saved.id);
  }

  async update(id: string, dto: UpdateBookDto) {
    const book = await this.findOne(id);

    if (dto.categoryNumber !== undefined || dto.categoryId !== undefined) {
      const category = await this.resolveCategory(
        dto.categoryNumber,
        dto.categoryId,
      );
      book.categoryId = category.id;
      book.category = category;
    }

    if (dto.bookCode !== undefined) {
      book.bookCode = dto.bookCode ? dto.bookCode.trim() : null;
    }
    if (dto.callNo !== undefined) {
      book.callNo = dto.callNo ? dto.callNo.trim() : null;
    }
    if (dto.title !== undefined) {
      book.title = dto.title.trim();
    }
    if (dto.titleMalayalam !== undefined) {
      book.titleMalayalam = dto.titleMalayalam
        ? dto.titleMalayalam.trim()
        : null;
    }
    if (dto.author !== undefined) {
      book.author = dto.author.trim();
    }
    if (dto.authorMalayalam !== undefined) {
      book.authorMalayalam = dto.authorMalayalam
        ? dto.authorMalayalam.trim()
        : null;
    }
    if (dto.language !== undefined) {
      book.language = dto.language;
    }
    if (dto.section !== undefined) {
      book.section = dto.section ? dto.section.trim() : null;
    }
    if (dto.genre !== undefined) {
      book.genre = dto.genre ? dto.genre.trim() : null;
    }
    if (dto.genreMalayalam !== undefined) {
      book.genreMalayalam = dto.genreMalayalam
        ? dto.genreMalayalam.trim()
        : null;
    }
    if (dto.originalCategory !== undefined) {
      book.originalCategory = dto.originalCategory
        ? dto.originalCategory.trim()
        : null;
    }
    if (dto.isbn !== undefined) {
      book.isbn = dto.isbn ? dto.isbn.trim() : null;
    }
    if (dto.publisher !== undefined) {
      book.publisher = dto.publisher ? dto.publisher.trim() : null;
    }
    if (dto.publishedYear !== undefined) {
      book.publishedYear = dto.publishedYear;
    }
    if (dto.shelfLocation !== undefined) {
      book.shelfLocation = dto.shelfLocation ? dto.shelfLocation.trim() : null;
    }
    if (dto.description !== undefined) {
      book.description = dto.description ? dto.description.trim() : null;
    }
    if (dto.isAvailable !== undefined) {
      book.isAvailable = dto.isAvailable;
    }

    const { searchText, searchPhonetic } = buildBookSearchFields(book);
    book.searchText = searchText;
    book.searchPhonetic = searchPhonetic;

    await this.booksRepo.save(book);
    return this.findOne(id);
  }

  async remove(id: string) {
    const book = await this.findOne(id);
    await this.booksRepo.remove(book);
    return { deleted: true, id };
  }

  private extractCellText(value: ExcelJS.CellValue): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'string') {
      return value.trim();
    }
    if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value).trim();
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === 'object') {
      if ('richText' in value && Array.isArray(value.richText)) {
        return value.richText
          .map((part) => part.text || '')
          .join('')
          .trim();
      }
      if ('text' in value && typeof value.text === 'string') {
        return value.text.trim();
      }
      if ('result' in value && value.result !== undefined) {
        return String(value.result).trim();
      }
    }
    return String(value).trim();
  }

  private normalizeHeader(header: string): string {
    return header.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  private async resolveOrCreateCategoryForImport(
    rawCategory: string,
    categoriesByNumber: Map<number, Category>,
    categoriesByName: Map<string, Category>,
  ): Promise<Category> {
    const trimmed = rawCategory.trim();

    if (trimmed) {
      const numericMatch = trimmed.match(/^\d+$/);
      if (numericMatch) {
        const num = Number(trimmed);
        const existing = categoriesByNumber.get(num);
        if (existing) {
          return existing;
        }
        const created = await this.categoriesRepo.save(
          this.categoriesRepo.create({
            codeNumber: num,
            name: `Category ${num}`,
            description: 'Auto-created from Excel import',
          }),
        );
        categoriesByNumber.set(created.codeNumber, created);
        categoriesByName.set(created.name.toLowerCase(), created);
        return created;
      }

      const byName = categoriesByName.get(trimmed.toLowerCase());
      if (byName) {
        return byName;
      }

      const maxCode =
        categoriesByNumber.size > 0
          ? Math.max(...Array.from(categoriesByNumber.keys()))
          : 0;
      const created = await this.categoriesRepo.save(
        this.categoriesRepo.create({
          codeNumber: maxCode + 1,
          name: trimmed.slice(0, 120),
          description: 'Auto-created from Excel import',
        }),
      );
      categoriesByNumber.set(created.codeNumber, created);
      categoriesByName.set(created.name.toLowerCase(), created);
      return created;
    }

    const fallback =
      categoriesByNumber.get(10) ||
      Array.from(categoriesByNumber.values())[0] ||
      (await this.categoriesRepo.save(
        this.categoriesRepo.create({
          codeNumber: 10,
          name: 'General & Miscellaneous',
          description: 'Default category',
        }),
      ));
    categoriesByNumber.set(fallback.codeNumber, fallback);
    categoriesByName.set(fallback.name.toLowerCase(), fallback);
    return fallback;
  }

  private pickBooksWorksheet(
    workbook: ExcelJS.Workbook,
    language: BookLanguage,
  ): ExcelJS.Worksheet | undefined {
    if (language === BookLanguage.ENGLISH) {
      const named = workbook.worksheets.find((ws) =>
        ws.name.toLowerCase().includes('english'),
      );
      if (named) return named;
    }
    return (
      workbook.worksheets.find(
        (ws) => !ws.name.toLowerCase().includes('summary'),
      ) || workbook.worksheets[0]
    );
  }

  async importFromExcel(
    buffer: Buffer,
    language: BookLanguage,
  ): Promise<ExcelImportResult> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException('Uploaded Excel file is empty');
    }

    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
    } catch {
      throw new BadRequestException(
        'Could not read file. Please upload a valid .xlsx Excel workbook.',
      );
    }

    const worksheet = this.pickBooksWorksheet(workbook, language);
    if (!worksheet || worksheet.rowCount < 2) {
      throw new BadRequestException(
        'The Excel sheet is empty or has no data rows beneath the header.',
      );
    }

    const headerRow = worksheet.getRow(1);
    const columnMap = new Map<string, number>();
    const rawHeaders: string[] = [];
    for (let c = 1; c <= Math.max(worksheet.columnCount, 12); c++) {
      const txt = this.extractCellText(headerRow.getCell(c).value);
      rawHeaders[c] = txt;
      const normalized = this.normalizeHeader(txt);
      if (normalized && !columnMap.has(normalized)) {
        columnMap.set(normalized, c);
      }
    }

    const findCol = (...candidates: string[]): number | undefined => {
      for (const candidate of candidates) {
        const idx = columnMap.get(candidate);
        if (idx !== undefined) return idx;
      }
      return undefined;
    };

    // Detect the exact 11-column Malayalam format:
    // Col 1: Accession Number/book number, Col 2: Call No., Col 3: Shelf,
    // Col 4: Author (English), Col 5: Author in Malayalam, Col 6: Title (English),
    // Col 7: Title in Malayalam, Col 8: Language, Col 9: Original Category,
    // Col 10: Genre - Malayalam, Col 11: Genre (English)
    const isMalayalamFormatLayout =
      language === BookLanguage.MALAYALAM &&
      (columnMap.has('accessionnumberbooknumber') ||
        rawHeaders.some((h) => h.includes('Author in Malayalam')) ||
        rawHeaders.some((h) => h.includes('Title in Malayalam')) ||
        columnMap.has('genreenglish'));

    // Detect English categorised format:
    // Accession No., Call No., Shelf, Author, Title, Language, Category (original), Section, Genre / Subject (Librarian), Librarian's Note
    const titleCol = isMalayalamFormatLayout
      ? 6
      : findCol('title', 'bookname', 'booktitle', 'name');
    const titleMalCol = isMalayalamFormatLayout
      ? 7
      : findCol('titlemalayalam', 'titleinmalayalam');
    const authorCol = isMalayalamFormatLayout
      ? 4
      : findCol('author', 'authorname', 'writer');
    const authorMalCol = isMalayalamFormatLayout
      ? 5
      : findCol('authormalayalam', 'authorinmalayalam');
    const codeCol = isMalayalamFormatLayout
      ? 1
      : findCol(
          'accessionno',
          'accessionnumberbooknumber',
          'accessionnumber',
          'bookcode',
          'code',
        );
    const callNoCol = isMalayalamFormatLayout
      ? 2
      : findCol('callno', 'callnumber');
    const shelfCol = isMalayalamFormatLayout
      ? 3
      : findCol('shelf', 'shelflocation', 'rack', 'location');
    const origCatCol = isMalayalamFormatLayout
      ? 9
      : findCol('categoryoriginal', 'originalcategory');
    const sectionCol = findCol('section');
    const genreCol = isMalayalamFormatLayout
      ? 11
      : findCol(
          'genresubjectlibrarian',
          'genresubject',
          'genreenglish',
          'genre',
        );
    const genreMalCol = isMalayalamFormatLayout
      ? 10
      : findCol('genremalayalam');
    const catNumberCol = findCol(
      'categorynumber',
      'categoryno',
      'categorycode',
      'catno',
      'category',
    );
    const isbnCol = findCol('isbn', 'isbn13', 'isbn10');
    const publisherCol = findCol('publisher', 'publication');
    const yearCol = findCol('publishedyear', 'year', 'publishyear');
    const descCol = findCol(
      'librariansnote',
      'librariannote',
      'description',
      'summary',
      'notes',
    );
    const availCol = findCol('available', 'isavailable', 'status');

    if (!titleCol && !titleMalCol) {
      throw new BadRequestException(
        'Excel header must include a "Title" (or Malayalam format) column.',
      );
    }

    const allCategories = await this.categoriesRepo.find();
    const categoriesByNumber = new Map<number, Category>(
      allCategories.map((c) => [c.codeNumber, c]),
    );
    const categoriesByName = new Map<string, Category>(
      allCategories.map((c) => [c.name.toLowerCase(), c]),
    );

    const errors: Array<{ row: number; reason: string }> = [];
    const booksToCreate: Book[] = [];
    let totalRows = 0;

    for (let rowIdx = 2; rowIdx <= worksheet.rowCount; rowIdx++) {
      const row = worksheet.getRow(rowIdx);
      const getVal = (col?: number) =>
        col ? this.extractCellText(row.getCell(col).value) : '';

      const rawTitleEn = getVal(titleCol);
      const rawTitleMal = getVal(titleMalCol);
      const rawAuthorEn = getVal(authorCol);
      const rawAuthorMal = getVal(authorMalCol);
      const bookCode = getVal(codeCol);
      const callNo = getVal(callNoCol);
      const shelfLocation = getVal(shelfCol);
      const section = getVal(sectionCol);
      const genre = getVal(genreCol);
      const genreMalayalam = getVal(genreMalCol);
      const originalCategory = getVal(origCatCol);

      const hasAnyValue = [
        rawTitleEn,
        rawTitleMal,
        rawAuthorEn,
        rawAuthorMal,
        bookCode,
        callNo,
      ].some(Boolean);
      if (!hasAnyValue) {
        continue;
      }

      totalRows++;

      const title = rawTitleEn || rawTitleMal;
      if (!title) {
        errors.push({ row: rowIdx, reason: 'Missing Book Title' });
        continue;
      }

      const author = rawAuthorEn || rawAuthorMal || 'Unknown Author';

      const rawCategoryForLookup =
        getVal(catNumberCol) ||
        genre ||
        section ||
        genreMalayalam ||
        originalCategory;

      const category = await this.resolveOrCreateCategoryForImport(
        rawCategoryForLookup,
        categoriesByNumber,
        categoriesByName,
      );

      const rawYear = getVal(yearCol);
      const parsedYear =
        rawYear && /^\d{4}$/.test(rawYear) ? Number(rawYear) : null;

      const rawAvail = getVal(availCol).toLowerCase();
      let isAvailable = true;
      if (
        rawAvail === 'false' ||
        rawAvail === 'no' ||
        rawAvail === '0' ||
        rawAvail === 'not available' ||
        rawAvail === 'issued'
      ) {
        isAvailable = false;
      }

      const bookFields = {
        bookCode: bookCode || null,
        callNo: callNo || null,
        title: title.slice(0, 255),
        titleMalayalam: rawTitleMal ? rawTitleMal.slice(0, 255) : null,
        author: author.slice(0, 255),
        authorMalayalam: rawAuthorMal ? rawAuthorMal.slice(0, 255) : null,
        language,
        categoryId: category.id,
        section: section ? section.slice(0, 150) : null,
        genre: genre ? genre.slice(0, 180) : null,
        genreMalayalam: genreMalayalam ? genreMalayalam.slice(0, 180) : null,
        originalCategory: originalCategory
          ? originalCategory.slice(0, 150)
          : null,
        isbn: getVal(isbnCol) || null,
        publisher: getVal(publisherCol) || null,
        publishedYear: parsedYear,
        shelfLocation: shelfLocation ? shelfLocation.slice(0, 120) : null,
        description: getVal(descCol) || null,
        isAvailable,
      };
      const { searchText, searchPhonetic } = buildBookSearchFields(bookFields);

      booksToCreate.push(
        this.booksRepo.create({
          ...bookFields,
          searchText,
          searchPhonetic,
        }),
      );
    }

    const chunkSize = 250;
    for (let i = 0; i < booksToCreate.length; i += chunkSize) {
      await this.booksRepo.save(booksToCreate.slice(i, i + chunkSize));
    }

    return {
      language,
      totalRows,
      createdCount: booksToCreate.length,
      skippedCount: errors.length,
      errors,
    };
  }

  async generateTemplate(language: BookLanguage): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();

    if (language === BookLanguage.MALAYALAM) {
      const sheet = workbook.addWorksheet('Sheet1');
      sheet.columns = [
        { header: 'Accession Number/book number', key: 'acc', width: 26 },
        { header: 'Call No.', key: 'callNo', width: 16 },
        { header: 'Shelf', key: 'shelf', width: 10 },
        { header: 'Author (English)', key: 'authorEn', width: 24 },
        {
          header: 'ഗ്രന്ഥകർത്താവ് (Author in Malayalam)',
          key: 'authorMl',
          width: 30,
        },
        { header: 'Title (English)', key: 'titleEn', width: 26 },
        {
          header: 'പുസ്തകത്തിൻ്റെ പേര് (Title in Malayalam)',
          key: 'titleMl',
          width: 34,
        },
        { header: 'Language', key: 'language', width: 12 },
        { header: 'Category (original)', key: 'origCat', width: 18 },
        {
          header: 'സാഹിത്യവിഭാഗം (Genre - Malayalam)',
          key: 'genreMl',
          width: 28,
        },
        { header: 'Genre (English)', key: 'genreEn', width: 24 },
      ];
      sheet.getRow(1).font = { bold: true };
      sheet.addRow({
        acc: 449,
        callNo: 'BAS/K 8M2.2',
        shelf: '13B',
        authorEn: 'Vaikom Muhammed Basheer',
        authorMl: 'വൈക്കം മുഹമ്മദ് ബഷീർ',
        titleEn: 'Kathabeejam',
        titleMl: 'കഥാബീജം',
        language: 'Malayalam',
        origCat: 'DRAMA',
        genreMl: 'നാടകങ്ങൾ / തിരക്കഥകൾ',
        genreEn: 'Plays & Screenplays',
      });
      sheet.addRow({
        acc: 1631,
        callNo: 'SRE/V 8M3',
        shelf: '8C',
        authorEn: 'Sreeranjini Chevayur',
        authorMl: 'ശ്രീരഞ്ജിനി ചേവായൂർ',
        titleEn: 'Veyilpakshikal Chirikkumpol',
        titleMl: 'വെയിൽപ്പക്ഷികൾ ചിരിക്കുമ്പോൾ',
        language: 'Malayalam',
        origCat: 'NOVEL',
        genreMl: 'നോവലുകൾ',
        genreEn: 'Novels',
      });
    } else {
      const sheet = workbook.addWorksheet('English Books');
      sheet.columns = [
        { header: 'Accession No.', key: 'accession', width: 15 },
        { header: 'Call No.', key: 'callNo', width: 16 },
        { header: 'Shelf', key: 'shelf', width: 10 },
        { header: 'Author', key: 'author', width: 24 },
        { header: 'Title', key: 'title', width: 32 },
        { header: 'Language', key: 'language', width: 12 },
        { header: 'Category (original)', key: 'origCat', width: 18 },
        { header: 'Section', key: 'section', width: 18 },
        { header: 'Genre / Subject (Librarian)', key: 'genre', width: 28 },
        { header: "Librarian's Note", key: 'note', width: 28 },
      ];
      sheet.getRow(1).font = { bold: true };
      sheet.addRow({
        accession: 1620,
        callNo: 'NAR/M 823',
        shelf: '1B',
        author: 'R.K. NARAYAN',
        title: 'MALGUDI DAYS',
        language: 'ENG',
        origCat: 'NOVEL',
        section: 'Literature',
        genre: 'Short Stories',
        note: 'Classic Indian short stories',
      });
      sheet.addRow({
        accession: 1965,
        callNo: 'JAW/T 921E',
        shelf: '11D',
        author: 'JAWAHARLAL NEHRU',
        title: 'THE DISCOVERY OF INDIA',
        language: 'ENG',
        origCat: 'AUTOBIOGRAPHY',
        section: 'Life Writing',
        genre: 'Autobiography & Memoir',
        note: '',
      });
    }

    const arrayBuffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }
}
