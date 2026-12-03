import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Database,
  Download,
  ImagePlus,
  Loader2,
  Palette,
  Plus,
  Printer,
  Save,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { PUNCH_SYSTEM_TEMPLATE_SPECS } from '../../data/templatesAndDefaults';
import type {
  LibraryReader,
  PrimaryNavId,
  PunchLogoPlacement,
  SchoolProfile,
  TemplateId,
} from '../../types/library';
import { exportBooksToCsv, exportReadersToCsv } from '../../utils/bulkCatalogImport';
import { processSchoolLogoFile } from '../../utils/logoProcessor';
import { BulkCatalogUploadModal } from '../modals/BulkCatalogUploadModal';

interface WorkspaceSetupViewProps {
  onOpenTemplate: (templateId: TemplateId) => void;
  onNavigate: (section: PrimaryNavId) => void;
}

export const WorkspaceSetupView: React.FC<WorkspaceSetupViewProps> = ({
  onOpenTemplate,
  onNavigate,
}) => {
  const {
    schoolProfile,
    punchDesign,
    saveSchoolProfile,
    savePunchDesign,
    calculatedRequirements,
    totalReadersCount,
    books,
    readers,
    addBook,
    deleteBook,
    addReader,
    deleteReader,
    isSaving,
    showToast,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState<'setup' | 'catalog'>('setup');
  const [bulkModalType, setBulkModalType] = useState<'books' | 'readers' | null>(null);
  const [form, setForm] = useState<SchoolProfile>(schoolProfile);
  const [logoBusy, setLogoBusy] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);

  const handleQuickLogoUpload = async (file: File | null) => {
    if (!file) return;
    setLogoBusy(true);
    setLogoError(null);
    try {
      const dataUrl = await processSchoolLogoFile(file);
      await savePunchDesign({ customLogoDataUrl: dataUrl, emblemStyle: 'custom' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ලාංඡනය පූරණය කළ නොහැකි විය.';
      setLogoError(msg);
      showToast(msg);
    } finally {
      setLogoBusy(false);
      if (logoFileRef.current) logoFileRef.current.value = '';
    }
  };

  // Quick Book Entry state
  const [bookAcc, setBookAcc] = useState('');
  const [bookClass, setBookClass] = useState('891.48');
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookShelf, setBookShelf] = useState('S-01');

  // Quick Reader Entry state
  const [readerId, setReaderId] = useState('');
  const [readerName, setReaderName] = useState('');
  const [readerRole, setReaderRole] = useState<LibraryReader['roleType']>('student');
  const [readerGrade, setReaderGrade] = useState('10 ශ්‍රේණිය');
  const [readerClass, setReaderClass] = useState('A');

  useEffect(() => {
    setForm(schoolProfile);
  }, [schoolProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const { punchDesign: _ignoreStaleDesign, ...profileFieldsOnly } = form;
    await saveSchoolProfile(profileFieldsOnly);
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookAcc.trim() || !bookTitle.trim()) return;
    await addBook({
      accessionNo: bookAcc.trim(),
      classificationNo: bookClass.trim() || '000',
      title: bookTitle.trim(),
      author: bookAuthor.trim() || '-',
      category: 'සාමාන්‍ය',
      shelfNo: bookShelf.trim() || 'S-01',
    });
    setBookAcc('');
    setBookTitle('');
    setBookAuthor('');
  };

  const handleAddReader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!readerId.trim() || !readerName.trim()) return;
    await addReader({
      readerIdCode: readerId.trim(),
      fullName: readerName.trim(),
      roleType: readerRole,
      grade: readerRole === 'teacher' ? 'ගුරු මණ්ඩලය' : readerGrade.trim(),
      className: readerRole === 'teacher' ? '-' : readerClass.trim(),
      validUntil: `${new Date().getFullYear()}-12-31`,
    });
    setReaderId('');
    setReaderName('');
  };

  const punchCardRows = calculatedRequirements.filter((row) => {
    if (!row.templateId) return false;
    const spec = PUNCH_SYSTEM_TEMPLATE_SPECS.find((t) => t.id === row.templateId);
    return spec?.punchSystemRole === 'card';
  });

  const punchRegisterRows = calculatedRequirements.filter((row) => {
    if (!row.templateId) return false;
    const spec = PUNCH_SYSTEM_TEMPLATE_SPECS.find((t) => t.id === row.templateId);
    return spec?.punchSystemRole === 'register';
  });

  const stationeryRows = calculatedRequirements.filter((row) => !row.templateId);

  const totalCardstockSheets = punchCardRows
    .filter((r) => r.gsm >= 180)
    .reduce((acc, r) => acc + r.sheetsNeeded, 0);

  const totalBondAndLedgerSheets = [...punchCardRows, ...punchRegisterRows]
    .filter((r) => r.gsm > 0 && r.gsm < 180)
    .reduce((acc, r) => acc + r.sheetsNeeded, 0);

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#0F5132]">
            PUNCH-CARD SCHOOL SETUP &amp; MATERIAL CALCULATOR
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            පාසල් සැකසුම සහ අමුද්‍රව්‍ය ගණනය
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            ඔබේ පාසලේ පොත් සහ පාඨක ගණන ඇතුළත් කරන්න. පන්ච් කාඩ් ක්‍රමයට අත්‍යවශ්‍ය කාඩ්පත් 6 සහ මෙහෙයුම් ලේඛන 4 සඳහා අවශ්‍ය A4 කඩදාසි ප්‍රමාණය ස්වයංක්‍රීයව ගණනය වේ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('punch-card-studio')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] transition-colors whitespace-nowrap shrink-0"
          >
            <Palette className="w-3.5 h-3.5" />
            පන්ච් කාඩ් සැලසුම සහ මුද්‍රණය
          </button>
        </div>
      </div>

      {/* Compact Key Totals Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">මුළු පොත් ගණන</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {schoolProfile.totalBooks.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            අමතර {schoolProfile.bufferPercent}% සමඟ ගණනය වේ
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">මුළු පාඨකයන් (සිසු + ගුරු)</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {totalReadersCount.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            සිසුන් {schoolProfile.totalStudents} · ගුරුවරු {schoolProfile.totalTeachers}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">අවශ්‍ය ඝන කාඩ්බෝඩ් (180–250 GSM)</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0F5132] mt-1">
            {totalCardstockSheets.toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-500">A4</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Book/Reader Cards, Pockets, Dividers
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">සාමාන්‍ය / ලෙජර් A4 (80–100 GSM)</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {totalBondAndLedgerSheets.toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-500">A4</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Date Slips, Labels, 4 Core Registers
          </div>
        </div>
      </div>

      {/* Simple 2-Tab Bar */}
      <div className="flex items-center gap-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('setup')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'setup'
              ? 'border-[#0F5132] text-[#0F5132]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4" />
          පාසල් විස්තර සහ අමුද්‍රව්‍ය ගණනය
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'catalog'
              ? 'border-[#0F5132] text-[#0F5132]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          පොත් / පාඨක නාමාවලිය සහ බල්ක් උඩුගත කිරීම ({books.length + readers.length})
        </button>
      </div>

      {activeTab === 'setup' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Compact School Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">1. පාසලේ මූලික තොරතුරු</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                මෙහි ඇතුළත් කරන පාසලේ නම, කේතය සහ පුස්තකාලයාධිපති නම පන්ච් කාඩ් ලේඛන 10හිම ස්වයංක්‍රීයව සටහන් වේ.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  පාසලේ නම (සිංහල)
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={form.schoolName}
                  onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  School Name (English)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={form.schoolNameEn}
                  onChange={(e) => setForm({ ...form, schoolNameEn: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    පාසල් කේතය (Census Code)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    placeholder="උදා: 14025"
                    value={form.schoolCode || ''}
                    onChange={(e) => setForm({ ...form, schoolCode: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    දිස්ත්‍රික්කය / කලාපය
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    placeholder="උදා: කුරුණෑගල"
                    value={form.district || ''}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  පුස්තකාලයාධිපති / භාර ගුරු නම
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={form.librarianName}
                  onChange={(e) => setForm({ ...form, librarianName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                />
              </div>

              {/* Official School Logo Section */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-800">
                    පාසලේ නිළ ලාංඡනය (පොත් සාක්කුව සහ කාඩ්පත් සඳහා)
                  </span>
                  {punchDesign.customLogoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLogoError(null);
                        void savePunchDesign({ customLogoDataUrl: '', emblemStyle: 'crest' });
                      }}
                      className="text-[11px] font-medium text-red-600 hover:underline"
                    >
                      ඉවත් කරන්න
                    </button>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                      {punchDesign.customLogoDataUrl ? (
                        <img
                          src={punchDesign.customLogoDataUrl}
                          alt="පාසල් නිළ ලාංඡනය"
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <ImagePlus className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <label
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F5132] bg-white border border-[#0F5132]/30 rounded-md hover:bg-emerald-50 cursor-pointer select-none ${
                          logoBusy ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        <input
                          ref={logoFileRef}
                          type="file"
                          accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
                          disabled={logoBusy}
                          className="sr-only"
                          onChange={(e) => void handleQuickLogoUpload(e.target.files?.[0] || null)}
                        />
                        {logoBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="w-3.5 h-3.5" />
                        )}
                        {logoBusy
                          ? 'ලාංඡනය සකසමින්...'
                          : punchDesign.customLogoDataUrl
                          ? 'නිළ ලාංඡනය වෙනස් කරන්න'
                          : 'නිළ ලාංඡනය උඩුගත කරන්න (PNG / JPG)'}
                      </label>
                      <div className="text-[11px] text-slate-500">
                        {punchDesign.customLogoDataUrl
                          ? 'නිළ ලාංඡනය සක්‍රීයයි ✓ — පොත් සාක්කුවේ සහ කාඩ්පත්වල මුද්‍රණය වේ.'
                          : 'පොත් සාක්කුවේ (Book Pocket) සහ පුස්තකාල සේවා ලේඛනවල භාවිතා වේ.'}
                      </div>
                      {logoError && (
                        <div className="text-[11px] font-medium text-red-600">{logoError}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-600 shrink-0">භාවිතා කරන ස්ථාන:</span>
                    <select
                      value={punchDesign.logoPlacement || 'all'}
                      onChange={(e) =>
                        void savePunchDesign({
                          logoPlacement: e.target.value as PunchLogoPlacement,
                        })
                      }
                      className="flex-1 px-2 py-1 text-[11px] border border-slate-300 rounded-md bg-white"
                    >
                      <option value="all">සියලු කාඩ්පත්, පොත් සාක්කු හා ලේඛනවල</option>
                      <option value="pocket-and-cards">පොත් සාක්කුව සහ කාඩ්පත්වල පමණි</option>
                      <option value="pocket-only">පොත් සාක්කුවේ පමණි</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  අමුද්‍රව්‍ය ගණනය සඳහා සංඛ්‍යාලේඛන
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">මුළු පොත් ගණන</label>
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      value={form.totalBooks}
                      onChange={(e) =>
                        setForm({ ...form, totalBooks: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">මුළු සිසුන් ගණන</label>
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      value={form.totalStudents}
                      onChange={(e) =>
                        setForm({ ...form, totalStudents: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">ගුරුවරුන් ගණන</label>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={form.totalTeachers}
                      onChange={(e) =>
                        setForm({ ...form, totalTeachers: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">අමතර සංචිතය (Buffer %)</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={form.bufferPercent}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          bufferPercent: Math.min(50, Math.max(0, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'සුරැකෙමින් පවතී...' : 'පාසල් තොරතුරු සුරකින්න'}
            </button>
          </form>

          {/* Right: 10 Core Punch-Card System Material Tables */}
          <div className="lg:col-span-7 space-y-5">
            {/* Table A: 6 Punch-Card Physical Kit Items */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    2. පන්ච් කාඩ් භෞතික කට්ටලය (කාඩ්පත් සහ ලේබල් 6)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    නිවැරදි මිලිමීටර ප්‍රමාණය සහ GSM කඩදාසි ප්‍රමිතිය අනුව අවශ්‍ය A4 පිටු ගණන
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('punch-card-studio')}
                  className="text-xs font-semibold text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
                >
                  සැලසුම් / මුද්‍රණයට →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                      <th className="py-2.5 px-4">ද්‍රව්‍යය සහ ප්‍රමිතිය</th>
                      <th className="py-2.5 px-3 text-right">අවශ්‍ය ගණන</th>
                      <th className="py-2.5 px-3 text-right">A4 පිටු</th>
                      <th className="py-2.5 px-3">කඩදාසිය (GSM)</th>
                      <th className="py-2.5 px-4 text-right">ක්‍රියාව</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {punchCardRows.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-slate-900">{row.nameSi}</div>
                          <div className="text-[11px] text-slate-500">
                            {row.nameEn} · A4/{row.cardsPerA4}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                          {row.requiredQty.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[#0F5132]">
                          {row.sheetsNeeded.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          <span className="font-mono font-semibold text-slate-800">{row.gsm} GSM</span>
                          <div className="text-[10px] text-slate-500">{row.paperType}</div>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {row.templateId && (
                            <button
                              type="button"
                              onClick={() => onOpenTemplate(row.templateId!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F5132] bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 whitespace-nowrap"
                            >
                              සැලසුම් / Print
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table B: 4 Core Punch-Card Operational Registers */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    3. පන්ච් කාඩ් මෙහෙයුම් ලේඛන පොත් (අත්‍යවශ්‍ය ලේඛන 4)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    පරිග්‍රහණ පොත, පොත් බැහැර දීමේ පොත, නැවත භාරගැනීමේ පොත සහ ප්‍රමාද දැනුම්දීම්
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTemplate('accession-register')}
                  className="text-xs font-semibold text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
                >
                  ලේඛන 4 බලන්න →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                      <th className="py-2.5 px-4">මෙහෙයුම් ලේඛනය</th>
                      <th className="py-2.5 px-3 text-right">නිර්දේශිත පිටු</th>
                      <th className="py-2.5 px-3">කඩදාසිය (GSM)</th>
                      <th className="py-2.5 px-4 text-right">ක්‍රියාව</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {punchRegisterRows.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-slate-900">{row.nameSi}</div>
                          <div className="text-[11px] text-slate-500">{row.nameEn}</div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                          {row.sheetsNeeded.toLocaleString()} A4
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          <span className="font-mono font-semibold text-slate-800">{row.gsm} GSM</span>
                          <span className="text-[11px] text-slate-500"> · {row.paperType}</span>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {row.templateId && (
                            <button
                              type="button"
                              onClick={() => onOpenTemplate(row.templateId!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 bg-slate-50 border border-slate-300 rounded-md hover:bg-slate-100 whitespace-nowrap"
                            >
                              සැලසුම් / Print
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {stationeryRows.length > 0 && (
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                  <span className="font-semibold text-slate-800">අතිරේක භෞතික උපකරණ:</span>
                  <div className="flex flex-wrap items-center gap-4">
                    {stationeryRows.map((st) => (
                      <span key={st.key}>
                        {st.nameSi}:{' '}
                        <strong className="font-mono tabular-nums text-slate-900">
                          {st.requiredQty}
                        </strong>
                      </span>
                    ))}
                    <span>
                      {punchDesign.punchHoleDiameterMm}mm Single Hole Punch:{' '}
                      <strong className="font-mono">1</strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Books & Readers Catalog Tab with Single Entry + Bulk CSV/Excel Upload + CSV Export */
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950">
            <div>
              <strong className="font-semibold">
                පොත් සහ පාඨක නාමාවලිය එකවර (Bulk) උඩුගත කර කාඩ්පත් ස්වයංක්‍රීයව පුරවන්න:
              </strong>{' '}
              මෙහි ඇතුළත් කරන දත්ත මුද්‍රණ අංශයේදී Book Cards, Reader Cards, Spine Labels සහ Accession Register මත ස්වයංක්‍රීයව පුරවා ගත හැක.
            </div>
            <button
              type="button"
              onClick={() => onOpenTemplate('book-card')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              කාඩ්පත් මුද්‍රණයට
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Books Catalog */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0F5132]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    පොත් නාමාවලිය ({books.length})
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBulkModalType('books')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    බල්ක් උඩුගත කිරීම (CSV / Excel)
                  </button>
                  {books.length > 0 && (
                    <button
                      type="button"
                      onClick={() => exportBooksToCsv(books)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                      title="CSV ලෙස බාගන්න"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handleAddBook} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder={`Acc No (${punchDesign.accPrefix}101)`}
                  value={bookAcc}
                  onChange={(e) => setBookAcc(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="DDC Class (891.48)"
                  value={bookClass}
                  onChange={(e) => setBookClass(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="රාක්කය (S-01)"
                  value={bookShelf}
                  onChange={(e) => setBookShelf(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="පොතේ නම (Title)"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="කර්තෘ (Author)"
                  value={bookAuthor}
                  onChange={(e) => setBookAuthor(e.target.value)}
                  className="col-span-2 sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  එක් කරන්න
                </button>
              </form>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {books.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-500">
                    පොත් ඇතුළත් කර නොමැත. ඉහත <strong>බල්ක් උඩුගත කිරීම</strong> මගින් පොත් සියල්ල එකවර එක් කරන්න.
                  </div>
                ) : (
                  books.map((bk) => (
                    <div
                      key={bk.id}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">{bk.title}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {bk.accessionNo} · DDC {bk.classificationNo} · {bk.author}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteBook(bk.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Delete book"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Readers Catalog */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0F5132]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    පාඨක නාමාවලිය ({readers.length})
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBulkModalType('readers')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    බල්ක් උඩුගත කිරීම (CSV / Excel)
                  </button>
                  {readers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => exportReadersToCsv(readers)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                      title="CSV ලෙස බාගන්න"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handleAddReader} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder={`Reader ID (${punchDesign.readerPrefix}001)`}
                  value={readerId}
                  onChange={(e) => setReaderId(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                />
                <select
                  value={readerRole}
                  onChange={(e) => setReaderRole(e.target.value as LibraryReader['roleType'])}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="student">සිසු (Student)</option>
                  <option value="teacher">ගුරු (Teacher)</option>
                  <option value="other">කාර්ය මණ්ඩලය</option>
                </select>
                <input
                  type="text"
                  placeholder="ශ්‍රේණිය / පන්තිය"
                  value={readerGrade}
                  onChange={(e) => setReaderGrade(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="පාඨකයාගේ සම්පූර්ණ නම"
                  value={readerName}
                  onChange={(e) => setReaderName(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  එක් කරන්න
                </button>
              </form>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {readers.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-500">
                    පාඨකයන් ඇතුළත් කර නොමැත. ඉහත <strong>බල්ක් උඩුගත කිරීම</strong> මගින් සිසුන් සහ ගුරුවරුන් එකවර එක් කරන්න.
                  </div>
                ) : (
                  readers.map((rd) => (
                    <div
                      key={rd.id}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">{rd.fullName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {rd.readerIdCode} · {rd.grade} {rd.className !== '-' ? rd.className : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteReader(rd.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Delete reader"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {bulkModalType && (
        <BulkCatalogUploadModal
          type={bulkModalType}
          onClose={() => setBulkModalType(null)}
        />
      )}
    </div>
  );
};
