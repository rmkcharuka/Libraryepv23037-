import type { LibraryBook, LibraryReader } from '../types/library';
import { triggerBlobDownload } from './pdfExport';

export interface BulkRowIssue {
  rowNumber: number;
  reasonSi: string;
  rawPreview: string;
}

export interface BulkParseResult<T> {
  validRows: T[];
  duplicateCount: number;
  issues: BulkRowIssue[];
  totalInputRows: number;
  detectedHeader: boolean;
}

function clampText(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

/**
 * RFC-4180 aware parser supporting comma (,), tab (\t from Excel copy-paste), and semicolon (;).
 */
export function parseDelimitedText(rawInput: string): string[][] {
  const cleaned = rawInput.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const firstNonEmptyLine =
    cleaned
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.length > 0) || '';

  let delimiter = ',';
  const tabCount = (firstNonEmptyLine.match(/\t/g) || []).length;
  const commaCount = (firstNonEmptyLine.match(/,/g) || []).length;
  const semiCount = (firstNonEmptyLine.match(/;/g) || []).length;
  if (tabCount > 0 && tabCount >= commaCount) {
    delimiter = '\t';
  } else if (semiCount > commaCount && commaCount === 0) {
    delimiter = ';';
  }

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

function normalizeHeader(cell: string): string {
  return cell
    .toLowerCase()
    .replace(/[\s_\-()/.]/g, '')
    .trim();
}

function matchBookColumn(header: string): keyof Omit<LibraryBook, 'id'> | null {
  const h = normalizeHeader(header);
  if (
    h.includes('acc') ||
    h.includes('accession') ||
    h.includes('ප්‍රවේශ') ||
    h.includes('පරිග්‍රහණ') ||
    h === 'no'
  ) {
    return 'accessionNo';
  }
  if (
    h.includes('class') ||
    h.includes('ddc') ||
    h.includes('callno') ||
    h.includes('වර්ගීකරණ')
  ) {
    return 'classificationNo';
  }
  if (
    h.includes('title') ||
    h.includes('bookname') ||
    h.includes('පොතේනම') ||
    h.includes('පොත') ||
    h.includes('මාතෘකාව')
  ) {
    return 'title';
  }
  if (h.includes('author') || h.includes('writer') || h.includes('කර්තෘ')) {
    return 'author';
  }
  if (h.includes('cat') || h.includes('subject') || h.includes('විෂය') || h.includes('වර්ගය')) {
    return 'category';
  }
  if (h.includes('shelf') || h.includes('rack') || h.includes('රාක්ක')) {
    return 'shelfNo';
  }
  return null;
}

export function parseBulkBooks(
  rawText: string,
  options: {
    existingBooks: LibraryBook[];
    defaultAccPrefix: string;
    skipDuplicates: boolean;
  }
): BulkParseResult<Omit<LibraryBook, 'id'>> {
  const matrix = parseDelimitedText(rawText);
  if (matrix.length === 0) {
    return { validRows: [], duplicateCount: 0, issues: [], totalInputRows: 0, detectedHeader: false };
  }

  // Detect if row 0 is a header row
  const headerMatches = matrix[0].map(matchBookColumn);
  const matchedCount = headerMatches.filter(Boolean).length;
  const detectedHeader = matchedCount >= 2;

  const colIndex: Record<keyof Omit<LibraryBook, 'id'>, number> = detectedHeader
    ? {
        accessionNo: headerMatches.indexOf('accessionNo'),
        classificationNo: headerMatches.indexOf('classificationNo'),
        title: headerMatches.indexOf('title'),
        author: headerMatches.indexOf('author'),
        category: headerMatches.indexOf('category'),
        shelfNo: headerMatches.indexOf('shelfNo'),
      }
    : {
        accessionNo: 0,
        classificationNo: 1,
        title: 2,
        author: 3,
        category: 4,
        shelfNo: 5,
      };

  const dataRows = detectedHeader ? matrix.slice(1) : matrix;
  const existingAccSet = new Set(
    options.existingBooks.map((b) => b.accessionNo.trim().toLowerCase()).filter(Boolean)
  );
  const batchAccSet = new Set<string>();

  const validRows: Omit<LibraryBook, 'id'>[] = [];
  const issues: BulkRowIssue[] = [];
  let duplicateCount = 0;
  let autoSeq = options.existingBooks.length + 1;
  const prefix = (options.defaultAccPrefix || 'ACC-').trim();

  dataRows.forEach((cols, idx) => {
    const rowNumber = detectedHeader ? idx + 2 : idx + 1;
    const rawPreview = cols.slice(0, 3).join(' · ').slice(0, 70);

    const rawAcc = colIndex.accessionNo >= 0 ? cols[colIndex.accessionNo] || '' : '';
    const rawClass = colIndex.classificationNo >= 0 ? cols[colIndex.classificationNo] || '' : '';
    const rawTitle = colIndex.title >= 0 ? cols[colIndex.title] || '' : '';
    const rawAuthor = colIndex.author >= 0 ? cols[colIndex.author] || '' : '';
    const rawCategory = colIndex.category >= 0 ? cols[colIndex.category] || '' : '';
    const rawShelf = colIndex.shelfNo >= 0 ? cols[colIndex.shelfNo] || '' : '';

    const title = clampText(rawTitle, 200);
    if (!title) {
      issues.push({
        rowNumber,
        reasonSi: 'පොතේ නම (Title) හිස්ව ඇත.',
        rawPreview,
      });
      return;
    }

    let accessionNo = clampText(rawAcc, 40);
    if (!accessionNo) {
      accessionNo = clampText(`${prefix}${String(autoSeq++).padStart(4, '0')}`, 40);
    }

    const accKey = accessionNo.toLowerCase();
    if (options.skipDuplicates && (existingAccSet.has(accKey) || batchAccSet.has(accKey))) {
      duplicateCount++;
      return;
    }

    batchAccSet.add(accKey);
    validRows.push({
      accessionNo,
      classificationNo: clampText(rawClass || '000', 40),
      title,
      author: clampText(rawAuthor || '-', 140),
      category: clampText(rawCategory || 'සාමාන්‍ය', 80),
      shelfNo: clampText(rawShelf || 'S-01', 40),
    });
  });

  return {
    validRows,
    duplicateCount,
    issues,
    totalInputRows: dataRows.length,
    detectedHeader,
  };
}

function matchReaderColumn(header: string): keyof Omit<LibraryReader, 'id'> | null {
  const h = normalizeHeader(header);
  if (
    h.includes('readerid') ||
    h.includes('memberid') ||
    h.includes('idcode') ||
    h === 'id' ||
    h.includes('පාඨකඅංක') ||
    h.includes('සාමාජිකඅංක')
  ) {
    return 'readerIdCode';
  }
  if (
    h.includes('fullname') ||
    h.includes('name') ||
    h.includes('නම') ||
    h.includes('සිසුවා')
  ) {
    return 'fullName';
  }
  if (h.includes('role') || h.includes('type') || h.includes('වර්ගය') || h.includes('තනතුර')) {
    return 'roleType';
  }
  if (h.includes('grade') || h.includes('ශ්‍රේණිය')) {
    return 'grade';
  }
  if (h.includes('class') || h.includes('section') || h.includes('පන්තිය')) {
    return 'className';
  }
  if (h.includes('valid') || h.includes('expir') || h.includes('වලංගු')) {
    return 'validUntil';
  }
  return null;
}

function normalizeRoleType(raw: string): LibraryReader['roleType'] {
  const v = raw.trim().toLowerCase();
  if (v.includes('teacher') || v.includes('ගුරු') || v === 't') return 'teacher';
  if (v.includes('other') || v.includes('staff') || v.includes('වෙනත්') || v.includes('කාර්ය')) {
    return 'other';
  }
  return 'student';
}

export function parseBulkReaders(
  rawText: string,
  options: {
    existingReaders: LibraryReader[];
    defaultReaderPrefix: string;
    skipDuplicates: boolean;
  }
): BulkParseResult<Omit<LibraryReader, 'id'>> {
  const matrix = parseDelimitedText(rawText);
  if (matrix.length === 0) {
    return { validRows: [], duplicateCount: 0, issues: [], totalInputRows: 0, detectedHeader: false };
  }

  const headerMatches = matrix[0].map(matchReaderColumn);
  const matchedCount = headerMatches.filter(Boolean).length;
  const detectedHeader = matchedCount >= 2;

  const colIndex: Record<keyof Omit<LibraryReader, 'id'>, number> = detectedHeader
    ? {
        readerIdCode: headerMatches.indexOf('readerIdCode'),
        fullName: headerMatches.indexOf('fullName'),
        roleType: headerMatches.indexOf('roleType'),
        grade: headerMatches.indexOf('grade'),
        className: headerMatches.indexOf('className'),
        validUntil: headerMatches.indexOf('validUntil'),
      }
    : {
        readerIdCode: 0,
        fullName: 1,
        roleType: 2,
        grade: 3,
        className: 4,
        validUntil: 5,
      };

  const dataRows = detectedHeader ? matrix.slice(1) : matrix;
  const existingIdSet = new Set(
    options.existingReaders.map((r) => r.readerIdCode.trim().toLowerCase()).filter(Boolean)
  );
  const batchIdSet = new Set<string>();

  const validRows: Omit<LibraryReader, 'id'>[] = [];
  const issues: BulkRowIssue[] = [];
  let duplicateCount = 0;
  let autoSeq = options.existingReaders.length + 1;
  const prefix = (options.defaultReaderPrefix || 'RD-').trim();
  const defaultValidUntil = `${new Date().getFullYear()}-12-31`;

  dataRows.forEach((cols, idx) => {
    const rowNumber = detectedHeader ? idx + 2 : idx + 1;
    const rawPreview = cols.slice(0, 3).join(' · ').slice(0, 70);

    const rawId = colIndex.readerIdCode >= 0 ? cols[colIndex.readerIdCode] || '' : '';
    const rawName = colIndex.fullName >= 0 ? cols[colIndex.fullName] || '' : '';
    const rawRole = colIndex.roleType >= 0 ? cols[colIndex.roleType] || '' : '';
    const rawGrade = colIndex.grade >= 0 ? cols[colIndex.grade] || '' : '';
    const rawClass = colIndex.className >= 0 ? cols[colIndex.className] || '' : '';
    const rawValid = colIndex.validUntil >= 0 ? cols[colIndex.validUntil] || '' : '';

    const fullName = clampText(rawName, 160);
    if (!fullName) {
      issues.push({
        rowNumber,
        reasonSi: 'පාඨකයාගේ නම (Full Name) හිස්ව ඇත.',
        rawPreview,
      });
      return;
    }

    let readerIdCode = clampText(rawId, 40);
    if (!readerIdCode) {
      readerIdCode = clampText(`${prefix}${String(autoSeq++).padStart(4, '0')}`, 40);
    }

    const idKey = readerIdCode.toLowerCase();
    if (options.skipDuplicates && (existingIdSet.has(idKey) || batchIdSet.has(idKey))) {
      duplicateCount++;
      return;
    }

    const roleType = normalizeRoleType(rawRole);
    batchIdSet.add(idKey);
    validRows.push({
      readerIdCode,
      fullName,
      roleType,
      grade: clampText(rawGrade || (roleType === 'teacher' ? 'ගුරු මණ්ඩලය' : '10 ශ්‍රේණිය'), 30),
      className: clampText(rawClass || (roleType === 'teacher' ? '-' : 'A'), 30),
      validUntil: clampText(rawValid || defaultValidUntil, 30),
    });
  });

  return {
    validRows,
    duplicateCount,
    issues,
    totalInputRows: dataRows.length,
    detectedHeader,
  };
}

function escapeCsvField(value: string): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function downloadBooksCsvTemplate(accPrefix = 'ACC-'): void {
  const p = accPrefix || 'ACC-';
  const rows = [
    ['AccessionNo', 'ClassificationNo', 'Title', 'Author', 'Category', 'ShelfNo'],
    [`${p}0001`, '891.483', 'මඩොල් දූව', 'මාර්ටින් වික්‍රමසිංහ', 'සිංහල සාහිත්‍යය', 'S-01'],
    [`${p}0002`, '500', 'නවීන විද්‍යාව සහ අභ්‍යවකාශය', 'ඩී. එස්. පෙරේරා', 'විද්‍යාව', 'S-03'],
    [`${p}0003`, '954.93', 'ශ්‍රී ලංකා ඉතිහාසය', 'ආචාර්ය ඒ. බී. සිල්වා', 'ඉතිහාසය', 'S-05'],
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsvField).join(',')).join('\n');
  triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'Books_Bulk_Upload_Template.csv');
}

export function downloadReadersCsvTemplate(readerPrefix = 'RD-'): void {
  const p = readerPrefix || 'RD-';
  const year = new Date().getFullYear();
  const rows = [
    ['ReaderID', 'FullName', 'RoleType', 'Grade', 'ClassName', 'ValidUntil'],
    [`${p}0001`, 'කසුන් චාමර බණ්ඩාර', 'student', '10 ශ්‍රේණිය', 'A', `${year}-12-31`],
    [`${p}0002`, 'නිමේෂා දිල්හානි සිල්වා', 'student', '11 ශ්‍රේණිය', 'B', `${year}-12-31`],
    [`${p}T001`, 'කේ. එම්. ජයසිංහ මයා', 'teacher', 'ගුරු මණ්ඩලය', '-', `${year}-12-31`],
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsvField).join(',')).join('\n');
  triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'Readers_Bulk_Upload_Template.csv');
}

export function exportBooksToCsv(books: LibraryBook[]): void {
  const rows = [
    ['AccessionNo', 'ClassificationNo', 'Title', 'Author', 'Category', 'ShelfNo'],
    ...books.map((b) => [b.accessionNo, b.classificationNo, b.title, b.author, b.category, b.shelfNo]),
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsvField).join(',')).join('\n');
  triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'School_Library_Books_Catalog.csv');
}

export function exportReadersToCsv(readers: LibraryReader[]): void {
  const rows = [
    ['ReaderID', 'FullName', 'RoleType', 'Grade', 'ClassName', 'ValidUntil'],
    ...readers.map((r) => [r.readerIdCode, r.fullName, r.roleType, r.grade, r.className, r.validUntil]),
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsvField).join(',')).join('\n');
  triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'School_Library_Readers_Catalog.csv');
}
