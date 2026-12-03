import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import {
  downloadBooksCsvTemplate,
  downloadReadersCsvTemplate,
  parseBulkBooks,
  parseBulkReaders,
} from '../../utils/bulkCatalogImport';

interface BulkCatalogUploadModalProps {
  type: 'books' | 'readers';
  onClose: () => void;
}

export const BulkCatalogUploadModal: React.FC<BulkCatalogUploadModalProps> = ({
  type,
  onClose,
}) => {
  const { books, readers, punchDesign, bulkAddBooks, bulkAddReaders } = useLibrary();

  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBooks = type === 'books';

  const parsedBooks = useMemo(() => {
    if (!isBooks || !rawText.trim()) return null;
    return parseBulkBooks(rawText, {
      existingBooks: books,
      defaultAccPrefix: punchDesign.accPrefix || 'ACC-',
      skipDuplicates,
    });
  }, [isBooks, rawText, books, punchDesign.accPrefix, skipDuplicates]);

  const parsedReaders = useMemo(() => {
    if (isBooks || !rawText.trim()) return null;
    return parseBulkReaders(rawText, {
      existingReaders: readers,
      defaultReaderPrefix: punchDesign.readerPrefix || 'RD-',
      skipDuplicates,
    });
  }, [isBooks, rawText, readers, punchDesign.readerPrefix, skipDuplicates]);

  const validCount = isBooks
    ? parsedBooks?.validRows.length || 0
    : parsedReaders?.validRows.length || 0;
  const duplicateCount = isBooks
    ? parsedBooks?.duplicateCount || 0
    : parsedReaders?.duplicateCount || 0;
  const issues = isBooks ? parsedBooks?.issues || [] : parsedReaders?.issues || [];
  const totalInputRows = isBooks
    ? parsedBooks?.totalInputRows || 0
    : parsedReaders?.totalInputRows || 0;

  const handleFileSelected = async (file: File | null) => {
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    setRawText(text);
  };

  const handleConfirmUpload = async () => {
    if (validCount === 0 || uploading) return;
    setUploading(true);
    try {
      let added = 0;
      if (isBooks && parsedBooks) {
        added = await bulkAddBooks(parsedBooks.validRows);
      } else if (!isBooks && parsedReaders) {
        added = await bulkAddReaders(parsedReaders.validRows);
      }
      if (added > 0) {
        onClose();
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isBooks ? 'පොත් නාමාවලිය බල්ක් උඩුගත කිරීම' : 'පාඨක නාමාවලිය බල්ක් උඩුගත කිරීම'}
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono font-semibold text-[#0F5132]">
              {isBooks ? 'BULK BOOKS IMPORT (CSV / EXCEL)' : 'BULK READERS IMPORT (CSV / EXCEL)'}
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              {isBooks
                ? 'පොත් නාමාවලිය — බල්ක් උඩුගත කිරීම (Bulk Upload)'
                : 'පාඨක නාමාවලිය — බල්ක් උඩුගත කිරීම (Bulk Upload)'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isBooks
                ? 'Excel හෝ Google Sheets වලින් පොත් 1,000ක් දක්වා එකවර CSV ගොනුවකින් හෝ Copy-Paste මගින් ඇතුළත් කරන්න.'
                : 'සිසුන් සහ ගුරුවරුන් 1,000ක් දක්වා එකවර CSV ගොනුවකින් හෝ Copy-Paste මගින් ඇතුළත් කරන්න.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Template Download Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-700 space-y-0.5">
              <div className="font-semibold text-slate-900">
                1. ආදර්ශ CSV ගොනුව බාගෙන Excel මගින් පුරවන්න (UTF-8 සිංහල සහිතයි)
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                {isBooks
                  ? 'තීරු පිළිවෙළ: AccessionNo, ClassificationNo, Title, Author, Category, ShelfNo'
                  : 'තීරු පිළිවෙළ: ReaderID, FullName, RoleType (student/teacher), Grade, ClassName, ValidUntil'}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                isBooks
                  ? downloadBooksCsvTemplate(punchDesign.accPrefix)
                  : downloadReadersCsvTemplate(punchDesign.readerPrefix)
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F5132] bg-white border border-[#0F5132]/30 rounded-lg hover:bg-emerald-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              ආදර්ශ CSV ගොනුව
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <button
              type="button"
              onClick={() => setInputMode('file')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                inputMode === 'file'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              CSV / TXT ගොනුවක් තෝරන්න
            </button>
            <button
              type="button"
              onClick={() => setInputMode('paste')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                inputMode === 'paste'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Excel / Sheets වෙතින් Paste කරන්න
            </button>
          </div>

          {inputMode === 'file' ? (
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center bg-slate-50/50">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,text/csv,text/plain"
                className="hidden"
                onChange={(e) => void handleFileSelected(e.target.files?.[0] || null)}
              />
              <Upload className="w-7 h-7 text-[#0F5132] mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-900">
                {fileName ? `තෝරාගත් ගොනුව: ${fileName}` : 'CSV ගොනුව මෙහි තෝරන්න'}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Excel හිදී <strong>CSV UTF-8 (Comma delimited)</strong> ලෙස Save කර උඩුගත කරන්න.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                ගොනුව තෝරන්න (Choose CSV)
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Excel හෝ Google Sheets හි පේළි Copy කර පහත කොටුවේ Paste (Ctrl+V) කරන්න:
              </label>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => {
                  setFileName('');
                  setRawText(e.target.value);
                }}
                placeholder={
                  isBooks
                    ? `${punchDesign.accPrefix}0001, 891.483, මඩොල් දූව, මාර්ටින් වික්‍රමසිංහ, සාහිත්‍යය, S-01\n${punchDesign.accPrefix}0002, 500, නවීන විද්‍යාව, ඩී. එස්. පෙරේරා, විද්‍යාව, S-03`
                    : `${punchDesign.readerPrefix}0001, කසුන් චාමර බණ්ඩාර, student, 10 ශ්‍රේණිය, A, 2026-12-31\n${punchDesign.readerPrefix}T001, කේ. එම්. ජයසිංහ, teacher, ගුරු මණ්ඩලය, -, 2026-12-31`
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
              />
            </div>
          )}

          {/* Validation Summary & Duplicate Toggle */}
          {totalInputRows > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#0F5132]" />
                    උඩුගත කිරීමට සූදානම්:{' '}
                    <span className="font-mono tabular-nums">{validCount}</span>
                  </span>
                  {duplicateCount > 0 && (
                    <span className="text-slate-600">
                      දැනට ඇති අංක (මඟහැරුණු):{' '}
                      <strong className="font-mono tabular-nums">{duplicateCount}</strong>
                    </span>
                  )}
                  {issues.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      දෝෂ සහිත පේළි:{' '}
                      <strong className="font-mono tabular-nums">{issues.length}</strong>
                    </span>
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={skipDuplicates}
                    onChange={(e) => setSkipDuplicates(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F5132] focus:ring-[#0F5132]"
                  />
                  දැනට ඇති අංක මඟහරින්න
                </label>
              </div>

              {/* Row Issues */}
              {issues.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 space-y-1 max-h-28 overflow-y-auto">
                  <div className="font-semibold">පහත පේළි මඟහරිනු ලැබේ:</div>
                  {issues.slice(0, 15).map((iss, idx) => (
                    <div key={idx} className="font-mono text-[11px]">
                      පේළිය #{iss.rowNumber}: {iss.reasonSi}{' '}
                      {iss.rawPreview && <span className="opacity-70">({iss.rawPreview})</span>}
                    </div>
                  ))}
                  {issues.length > 15 && (
                    <div className="text-[11px] opacity-80">
                      ...තවත් පේළි {issues.length - 15}ක්
                    </div>
                  )}
                </div>
              )}

              {/* Preview Table */}
              {validCount > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 flex items-center justify-between">
                    <span>දත්ත පෙරදසුන (මුල් පේළි {Math.min(25, validCount)} / {validCount})</span>
                    {validCount > 1000 && (
                      <span className="text-amber-700">වරකට උපරිම 1,000ක් උඩුගත වේ</span>
                    )}
                  </div>
                  <div className="max-h-52 overflow-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] text-slate-600">
                          {isBooks ? (
                            <>
                              <th className="py-1.5 px-3">Acc No</th>
                              <th className="py-1.5 px-3">DDC</th>
                              <th className="py-1.5 px-3">පොතේ නම</th>
                              <th className="py-1.5 px-3">කර්තෘ</th>
                              <th className="py-1.5 px-3">රාක්කය</th>
                            </>
                          ) : (
                            <>
                              <th className="py-1.5 px-3">Reader ID</th>
                              <th className="py-1.5 px-3">සම්පූර්ණ නම</th>
                              <th className="py-1.5 px-3">වර්ගය</th>
                              <th className="py-1.5 px-3">ශ්‍රේණිය / පන්තිය</th>
                              <th className="py-1.5 px-3">වලංගු දිනය</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {isBooks
                          ? parsedBooks?.validRows.slice(0, 25).map((b, i) => (
                              <tr key={i}>
                                <td className="py-1.5 px-3 font-mono text-slate-800">{b.accessionNo}</td>
                                <td className="py-1.5 px-3 font-mono text-slate-600">{b.classificationNo}</td>
                                <td className="py-1.5 px-3 font-medium text-slate-900">{b.title}</td>
                                <td className="py-1.5 px-3 text-slate-600">{b.author}</td>
                                <td className="py-1.5 px-3 font-mono text-slate-600">{b.shelfNo}</td>
                              </tr>
                            ))
                          : parsedReaders?.validRows.slice(0, 25).map((r, i) => (
                              <tr key={i}>
                                <td className="py-1.5 px-3 font-mono text-slate-800">{r.readerIdCode}</td>
                                <td className="py-1.5 px-3 font-medium text-slate-900">{r.fullName}</td>
                                <td className="py-1.5 px-3 text-slate-600">
                                  {r.roleType === 'teacher'
                                    ? 'ගුරු'
                                    : r.roleType === 'other'
                                    ? 'වෙනත්'
                                    : 'සිසු'}
                                </td>
                                <td className="py-1.5 px-3 text-slate-600">
                                  {r.grade} {r.className !== '-' ? r.className : ''}
                                </td>
                                <td className="py-1.5 px-3 font-mono text-slate-600">{r.validUntil}</td>
                              </tr>
                            ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            අවලංගු කරන්න
          </button>
          <button
            type="button"
            disabled={validCount === 0 || uploading}
            onClick={() => void handleConfirmUpload()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {uploading
              ? 'උඩුගත වෙමින් පවතී...'
              : isBooks
              ? `පොත් ${Math.min(1000, validCount)}ක් උඩුගත කරන්න`
              : `පාඨකයන් ${Math.min(1000, validCount)}ක් උඩුගත කරන්න`}
          </button>
        </div>
      </div>
    </div>
  );
};
