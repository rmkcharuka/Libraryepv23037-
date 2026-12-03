import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Download,
  FileArchive,
  FileCheck2,
  FileDown,
  FileText,
  ImagePlus,
  Layers,
  Loader2,
  Palette,
  Printer,
  RotateCcw,
  Ruler,
  Save,
  Scissors,
  Trash2,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import {
  DEFAULT_PUNCH_CARD_DESIGN,
  PUNCH_CARD_THEMES,
  PUNCH_SYSTEM_TEMPLATE_SPECS,
} from '../../data/templatesAndDefaults';
import type {
  PunchAccentColor,
  PunchBorderStyle,
  PunchCardDesignConfig,
  PunchCardLanguage,
  PunchEmblemStyle,
  PunchHeaderStyle,
  PunchHolePosition,
  PunchLibraryTheme,
  PunchLogoPlacement,
  TemplateId,
} from '../../types/library';
import { processSchoolLogoFile } from '../../utils/logoProcessor';
import {
  buildAndDownloadPrintPackageZip,
  downloadElementsAsPdf,
  exportElementsToPdfBlob,
  triggerExactScalePrint,
} from '../../utils/pdfExport';
import { TemplateSheetRenderer } from '../print/TemplateSheetRenderer';

interface DocumentPrintStudioViewProps {
  initialTemplateId?: TemplateId;
  onPreparePrintPortal: (node: React.ReactNode) => void;
}

const ACCENT_SWATCHES: { color: PunchAccentColor; labelSi: string }[] = [
  { color: '#0F5132', labelSi: 'පුස්තකාල කොළ' },
  { color: '#1E3A8A', labelSi: 'රාජකීය නිල්' },
  { color: '#7F1D1D', labelSi: 'මෙරූන් රතු' },
  { color: '#115E59', labelSi: 'ටීල් කොළ' },
  { color: '#78350F', labelSi: 'දුඹුරු' },
  { color: '#111827', labelSi: 'සම්භාව්‍ය කළු' },
];

const EMBLEM_OPTIONS: { id: PunchEmblemStyle; labelSi: string }[] = [
  { id: 'crest', labelSi: 'පළිහ (Crest)' },
  { id: 'monogram', labelSi: 'මුල් අකුරු මුද්‍රාව' },
  { id: 'book', labelSi: 'විවෘත පොත' },
  { id: 'lamp', labelSi: 'පහන (ප්‍රඥාව)' },
  { id: 'lotus', labelSi: 'නෙළුම් මල' },
  { id: 'none', labelSi: 'ලාංඡන නැත' },
];

const PUNCH_POSITION_OPTIONS: { id: PunchHolePosition; labelSi: string }[] = [
  { id: 'bottom-center', labelSi: 'පහළ මැද කූර (සම්මත)' },
  { id: 'top-left', labelSi: 'ඉහළ වම් මුදුව' },
  { id: 'top-center', labelSi: 'ඉහළ මැද එල්ලුම' },
  { id: 'side-edge', labelSi: 'වම් පැති කට්ටය' },
  { id: 'none', labelSi: 'පන්ච් සිදුරක් නැත' },
];

export const DocumentPrintStudioView: React.FC<DocumentPrintStudioViewProps> = ({
  initialTemplateId,
  onPreparePrintPortal,
}) => {
  const {
    schoolProfile,
    punchDesign,
    savePunchDesign,
    books,
    readers,
    calculatedRequirements,
    isSaving,
    showToast,
  } = useLibrary();

  const [roleFilter, setRoleFilter] = useState<'all' | 'card' | 'register'>('all');
  const [leftTab, setLeftTab] = useState<'templates' | 'customize'>('templates');

  const filteredTemplates = useMemo(() => {
    if (roleFilter === 'all') return PUNCH_SYSTEM_TEMPLATE_SPECS;
    return PUNCH_SYSTEM_TEMPLATE_SPECS.filter((t) => t.punchSystemRole === roleFilter);
  }, [roleFilter]);

  const [selectedId, setSelectedId] = useState<TemplateId>(
    initialTemplateId && PUNCH_SYSTEM_TEMPLATE_SPECS.some((t) => t.id === initialTemplateId)
      ? initialTemplateId
      : PUNCH_SYSTEM_TEMPLATE_SPECS[0].id
  );

  // Live School Design draft (updates preview in real time; saves to Firestore on click)
  const [draftDesign, setDraftDesign] = useState<PunchCardDesignConfig>(punchDesign);

  useEffect(() => {
    setDraftDesign(punchDesign);
  }, [punchDesign]);

  const [prefillData, setPrefillData] = useState(false);
  const [colorMode, setColorMode] = useState<'bw' | 'color'>('color');
  const [showCutMarks, setShowCutMarks] = useState(true);
  const [showPunchMarks, setShowPunchMarks] = useState(true);
  const [pageCount, setPageCount] = useState(1);
  const [previewPageIdx, setPreviewPageIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<'sample' | 'print'>('print');

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<{ label: string; current: number; total: number } | null>(null);
  const [offscreenBatch, setOffscreenBatch] = useState<{
    templateId: TemplateId;
    pages: number;
    mode: 'print' | 'sample';
  } | null>(null);

  const offscreenRef = useRef<HTMLDivElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);

  const handleUploadSchoolLogo = async (file: File | null) => {
    if (!file) return;
    setLogoUploading(true);
    setLogoError(null);
    try {
      const dataUrl = await processSchoolLogoFile(file);
      const nextDesign: PunchCardDesignConfig = {
        ...draftDesign,
        customLogoDataUrl: dataUrl,
        emblemStyle: 'custom',
      };
      setDraftDesign(nextDesign);
      await savePunchDesign(nextDesign);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ලාංඡනය පූරණය කළ නොහැකි විය.';
      setLogoError(msg);
      showToast(msg);
    } finally {
      setLogoUploading(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleRemoveSchoolLogo = async () => {
    setLogoError(null);
    const nextDesign: PunchCardDesignConfig = {
      ...draftDesign,
      customLogoDataUrl: '',
      emblemStyle: draftDesign.emblemStyle === 'custom' ? 'crest' : draftDesign.emblemStyle,
    };
    setDraftDesign(nextDesign);
    await savePunchDesign(nextDesign);
  };

  const handleSelectTheme = (theme: PunchLibraryTheme) => {
    setDraftDesign((prev) => ({
      ...prev,
      themeId: theme.id,
      accentColor: theme.accentColor,
      borderStyle: theme.borderStyle,
      headerStyle: theme.headerStyle,
    }));
    setColorMode(theme.recommendedColorMode);
  };

  useEffect(() => {
    if (initialTemplateId && PUNCH_SYSTEM_TEMPLATE_SPECS.some((t) => t.id === initialTemplateId)) {
      setSelectedId(initialTemplateId);
      setPreviewPageIdx(0);
      setPageCount(initialTemplateId === 'punch-guide-cards' ? 8 : 1);
    }
  }, [initialTemplateId]);

  const selectedSpec =
    PUNCH_SYSTEM_TEMPLATE_SPECS.find((t) => t.id === selectedId) ||
    PUNCH_SYSTEM_TEMPLATE_SPECS[0];

  const matchingReq = calculatedRequirements.find((r) => r.templateId === selectedSpec.id);

  const hasUnsavedDesign = useMemo(
    () => JSON.stringify(draftDesign) !== JSON.stringify(punchDesign),
    [draftDesign, punchDesign]
  );

  const handleSelectTemplate = (id: TemplateId) => {
    setSelectedId(id);
    setPreviewPageIdx(0);
    setPageCount(id === 'punch-guide-cards' ? 8 : 1);
  };

  const updateDraft = <K extends keyof PunchCardDesignConfig>(
    key: K,
    value: PunchCardDesignConfig[K]
  ) => {
    setDraftDesign((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveDesign = async () => {
    await savePunchDesign(draftDesign);
  };

  const handleResetDesign = () => {
    setDraftDesign(DEFAULT_PUNCH_CARD_DESIGN);
    showToast('පෙරනිමි සැලසුමට යළි සකසන ලදී — සුරැකීමට "සුරකින්න" ඔබන්න.');
  };

  const supportsPrefill = [
    'book-card',
    'book-pocket',
    'reader-card',
    'date-due-slip',
    'book-label',
    'accession-register',
  ].includes(selectedSpec.id);

  const effectiveProfileWithDraft = useMemo(
    () => ({ ...schoolProfile, punchDesign: draftDesign }),
    [schoolProfile, draftDesign]
  );

  const renderPagesIntoPdf = async (
    targetTemplateId: TemplateId,
    pagesToRender: number,
    mode: 'print' | 'sample' = 'print'
  ): Promise<Blob | null> => {
    setOffscreenBatch({ templateId: targetTemplateId, pages: pagesToRender, mode });
    await new Promise((r) => setTimeout(r, 170));
    const container = offscreenRef.current;
    if (!container) return null;
    const sheetElements = Array.from(
      container.querySelectorAll<HTMLElement>('.print-sheet-page')
    );
    if (sheetElements.length === 0) return null;
    return exportElementsToPdfBlob(sheetElements, {
      format: 'a4',
      orientation: 'portrait',
      pixelRatio: 2.1,
    });
  };

  // Clean printable template PDF (NO filled sample page mixed in)
  const handleDownloadPdf = async (customPageCount?: number) => {
    const pages = Math.max(1, Math.min(25, customPageCount ?? pageCount));
    setBusyAction('pdf');
    try {
      setOffscreenBatch({ templateId: selectedSpec.id, pages, mode: 'print' });
      await new Promise((r) => setTimeout(r, 170));
      const container = offscreenRef.current;
      const sheetElements = container
        ? Array.from(container.querySelectorAll<HTMLElement>('.print-sheet-page'))
        : [];
      if (sheetElements.length > 0) {
        await downloadElementsAsPdf(
          sheetElements,
          `${selectedSpec.code}_${selectedSpec.id}_${pages}pages_A4.pdf`,
          { format: 'a4', orientation: 'portrait', pixelRatio: 2.1 }
        );
        showToast(`${selectedSpec.nameSi} මුද්‍රණ PDF ගොනුව (පිටු ${pages}) බාගත විය.`);
      }
    } finally {
      setOffscreenBatch(null);
      setBusyAction(null);
    }
  };

  // Separate Completed Sample + Visual Sketch Guide PDF (1 A4 page)
  const handleDownloadSampleGuidePdf = async () => {
    setBusyAction('sample');
    try {
      setOffscreenBatch({ templateId: selectedSpec.id, pages: 1, mode: 'sample' });
      await new Promise((r) => setTimeout(r, 170));
      const container = offscreenRef.current;
      const sheetElements = container
        ? Array.from(container.querySelectorAll<HTMLElement>('.print-sheet-page'))
        : [];
      if (sheetElements.length > 0) {
        await downloadElementsAsPdf(
          sheetElements,
          `${selectedSpec.code}_${selectedSpec.id}_Completed_Sample_and_Sketch_A4.pdf`,
          { format: 'a4', orientation: 'portrait', pixelRatio: 2.1 }
        );
        showToast(`${selectedSpec.nameSi} සම්පූර්ණ කළ ආදර්ශය සහ දළ සටහන වෙනම PDF ලෙස බාගත විය.`);
      }
    } finally {
      setOffscreenBatch(null);
      setBusyAction(null);
    }
  };

  // Exact 100% Scale Print — Clean printable sheets only (no filled sample wasted on cardstock)
  const handleExactPrint = (customPageCount?: number) => {
    const pages = Math.max(1, Math.min(25, customPageCount ?? pageCount));
    onPreparePrintPortal(
      <>
        {Array.from({ length: pages }).map((_, idx) => (
          <TemplateSheetRenderer
            key={`${selectedSpec.id}-${idx}`}
            templateId={selectedSpec.id}
            schoolProfile={effectiveProfileWithDraft}
            punchDesign={draftDesign}
            books={books}
            readers={readers}
            prefillData={prefillData}
            isSampleGuide={false}
            colorMode={colorMode}
            showCutMarks={showCutMarks}
            showPunchMarks={showPunchMarks}
            paperSize="a4"
            pageIndex={idx}
          />
        ))}
      </>
    );
    showToast(
      `100% ප්‍රමාණයෙන් මුද්‍රණය සූදානම් (පිරිසිදු මුද්‍රණ පිටු ${pages}). Printer හි Scale = 100% තෝරන්න.`
    );
    triggerExactScalePrint();
  };

  const handleDownloadKitZip = async () => {
    setBusyAction('zip');
    try {
      await buildAndDownloadPrintPackageZip({
        schoolProfile: effectiveProfileWithDraft,
        requirements: calculatedRequirements,
        templateFilter: 'punch-card',
        renderTemplatePdf: async (tplId) => {
          const pagesForZip = tplId === 'punch-guide-cards' ? 8 : 1;
          return renderPagesIntoPdf(tplId as TemplateId, pagesForZip, 'print');
        },
        renderSampleGuidePdf: async (tplId) => {
          return renderPagesIntoPdf(tplId as TemplateId, 1, 'sample');
        },
        onProgress: (label, current, total) => setZipProgress({ label, current, total }),
      });
      showToast('මුද්‍රණ සැලසුම් 10 සහ සම්පූර්ණ කළ ආදර්ශ + දළ සටහන් 10 වෙනම ගොනු ලෙස ZIP බාගත විය.');
    } finally {
      setOffscreenBatch(null);
      setZipProgress(null);
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Clean Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#0F5132]">
            PUNCH-CARD SYSTEM STUDIO · 10 ESSENTIAL TEMPLATES
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            පන්ච් කාඩ් අභිරුචි සැලසුම සහ මුද්‍රණය
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            පන්ච් කාඩ් ක්‍රමය ක්‍රියාත්මක කිරීමට අවශ්‍ය අත්‍යවශ්‍ය ලේඛන 10 පමණක් මෙහි ඇත. ඔබේ පාසලේ ලාංඡනය, ආදර්ශ පාඨය, වර්ණය, පන්ච් සිදුරු පිහිටීම හා බැහැර දීමේ නීති සකසා 100% ප්‍රමාණයෙන් මුද්‍රණය කරන්න.
          </p>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={() => void handleDownloadKitZip()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {busyAction === 'zip' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileArchive className="w-4 h-4" />
          )}
          සම්පූර්ණ පන්ච් කාඩ් කට්ටලය (10 ZIP)
        </button>
      </div>

      {/* ZIP Progress Strip */}
      {zipProgress && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-xs text-emerald-950 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#0F5132] shrink-0" />
            <span>{zipProgress.label}</span>
          </div>
          <span className="font-mono tabular-nums font-semibold">
            {zipProgress.current} / {zipProgress.total}
          </span>
        </div>
      )}

      {/* Main 2-Column Studio: Left Inspector (Templates + School Customizer) | Right Live A4 Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inspector */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* 2-Tab Switcher */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => setLeftTab('templates')}
              className={`inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold border-b-2 transition-colors ${
                leftTab === 'templates'
                  ? 'border-[#0F5132] text-[#0F5132] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              ලේඛන 10 තෝරන්න
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('customize')}
              className={`inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold border-b-2 transition-colors ${
                leftTab === 'customize'
                  ? 'border-[#0F5132] text-[#0F5132] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              පාසලට අනන්‍ය සැලසුම
            </button>
          </div>

          {leftTab === 'templates' ? (
            <>
              {/* Clean 3-Button Role Filter */}
              <div className="p-2.5 border-b border-slate-100 flex items-center gap-1 bg-slate-50/50">
                {[
                  { id: 'all' as const, label: 'සියල්ල (10)' },
                  { id: 'card' as const, label: 'කාඩ්පත් (6)' },
                  { id: 'register' as const, label: 'ලේඛන පොත් (4)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRoleFilter(tab.id);
                      const nextList =
                        tab.id === 'all'
                          ? PUNCH_SYSTEM_TEMPLATE_SPECS
                          : PUNCH_SYSTEM_TEMPLATE_SPECS.filter(
                              (t) => t.punchSystemRole === tab.id
                            );
                      if (nextList.length > 0 && !nextList.some((t) => t.id === selectedId)) {
                        handleSelectTemplate(nextList[0].id);
                      }
                    }}
                    className={`flex-1 py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                      roleFilter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* 10 Core Templates List */}
              <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
                {filteredTemplates.map((tpl) => {
                  const isSelected = tpl.id === selectedSpec.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl.id)}
                      className={`w-full text-left px-4 py-3 transition-colors ${
                        isSelected
                          ? 'bg-emerald-50/80 text-slate-900'
                          : 'bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-snug text-slate-900">
                            {tpl.nameSi}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {tpl.nameEn}
                          </div>
                          <div className="text-[11px] font-mono text-slate-600 mt-1">
                            {tpl.widthMm}×{tpl.heightMm} mm · {tpl.gsm} GSM · A4/{tpl.cardsPerA4}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-semibold shrink-0 px-1.5 py-0.5 rounded ${
                            isSelected
                              ? 'bg-[#0F5132] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tpl.code}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* Tab 2: School-Specific Punch-Card Customizer */
            <div className="p-4 space-y-4 max-h-[720px] overflow-y-auto text-xs">
              {/* Group 1: Library Visual Themes (Colors & Shapes) */}
              <div className="space-y-2.5">
                <div className="font-bold text-slate-900 border-b border-slate-100 pb-1">
                  1. පුස්තකාල තීම් තෝරන්න (වර්ණ සහ හැඩතල)
                </div>
                <p className="text-[11px] text-slate-500">
                  පාසල් පුස්තකාලයට ගැලපෙන වර්ණය, රාමු හැඩය සහ ශීර්ෂ ශෛලිය එක් ක්ලික් එකකින් තෝරන්න.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {PUNCH_CARD_THEMES.map((theme) => {
                    const isActive = draftDesign.themeId === theme.id;
                    const frameBorderStyle =
                      theme.borderStyle === 'double'
                        ? `3px double ${theme.accentColor}`
                        : `1.5px solid ${theme.accentColor}`;
                    const frameRadius = theme.borderStyle === 'rounded' ? '6px' : '2px';
                    const headerBg =
                      theme.headerStyle === 'solid-banner'
                        ? theme.accentColor
                        : theme.headerStyle === 'tinted-band'
                        ? theme.tintColor
                        : '#FFFFFF';
                    const headerTextColor =
                      theme.headerStyle === 'solid-banner' ? '#FFFFFF' : theme.accentColor;

                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => handleSelectTheme(theme)}
                        className={`text-left p-2 rounded-lg border transition-colors ${
                          isActive
                            ? 'border-[#0F5132] bg-emerald-50/70 ring-1 ring-[#0F5132]'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        {/* Mini Card Shape & Color Swatch */}
                        <div
                          className="w-full h-11 bg-white mb-1.5 overflow-hidden flex flex-col justify-between p-1"
                          style={{ border: frameBorderStyle, borderRadius: frameRadius }}
                        >
                          <div
                            className="w-full px-1 py-0.5 flex items-center justify-between"
                            style={{
                              backgroundColor: headerBg,
                              borderTop:
                                theme.headerStyle === 'framed-classic'
                                  ? `1px solid ${theme.accentColor}`
                                  : 'none',
                              borderRight:
                                theme.headerStyle === 'framed-classic'
                                  ? `1px solid ${theme.accentColor}`
                                  : 'none',
                              borderBottom:
                                theme.headerStyle === 'minimal-line'
                                  ? `1.5px solid ${theme.accentColor}`
                                  : theme.headerStyle === 'framed-classic'
                                  ? `1px solid ${theme.accentColor}`
                                  : 'none',
                              borderLeft:
                                theme.headerStyle === 'framed-classic'
                                  ? `1px solid ${theme.accentColor}`
                                  : 'none',
                              borderRadius:
                                theme.borderStyle === 'rounded' ? '3px' : '0px',
                            }}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                              style={{
                                backgroundColor:
                                  theme.headerStyle === 'solid-banner'
                                    ? '#FFFFFF'
                                    : theme.accentColor,
                              }}
                            />
                            <span
                              className="h-1 flex-1 mx-1 rounded-sm opacity-80"
                              style={{ backgroundColor: headerTextColor }}
                            />
                          </div>
                          <div className="space-y-1 px-0.5">
                            <div className="h-0.5 w-4/5 bg-slate-300" />
                            <div className="h-0.5 w-3/5 bg-slate-200" />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-slate-900 leading-tight truncate">
                            {theme.nameSi}
                          </span>
                          {isActive && (
                            <Check className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 leading-snug line-clamp-2">
                          {theme.descriptionSi}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Group 2: School Identity & Official Logo */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="font-bold text-slate-900 border-b border-slate-100 pb-1">
                  2. පාසල් අනන්‍යතාව සහ නිළ ලාංඡනය
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    පුස්තකාල නාමය
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draftDesign.libraryTitleSi}
                    onChange={(e) => updateDraft('libraryTitleSi', e.target.value)}
                    placeholder="පාසල් පුස්තකාලය"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    පාසල් ආදර්ශ පාඨය (School Motto)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={draftDesign.schoolMotto}
                    onChange={(e) => updateDraft('schoolMotto', e.target.value)}
                    placeholder="විද්‍යා දදාති විනයං"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                {/* Official School Logo Upload Box (Native Label + Immediate Save) */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-900">
                      පාසලේ නිළ ලාංඡනය (Official School Logo)
                    </span>
                    {draftDesign.customLogoDataUrl && (
                      <button
                        type="button"
                        disabled={logoUploading}
                        onClick={() => void handleRemoveSchoolLogo()}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-red-600 hover:underline disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        ඉවත් කරන්න
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                      {draftDesign.customLogoDataUrl ? (
                        <img
                          src={draftDesign.customLogoDataUrl}
                          alt="පාසල් නිළ ලාංඡනය"
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <ImagePlus className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <label
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F5132] bg-white border border-[#0F5132]/30 rounded-md hover:bg-emerald-50 cursor-pointer select-none ${
                          logoUploading ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        <input
                          ref={logoInputRef}
                          type="file"
                          accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
                          disabled={logoUploading}
                          className="sr-only"
                          onChange={(e) => void handleUploadSchoolLogo(e.target.files?.[0] || null)}
                        />
                        {logoUploading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="w-3.5 h-3.5" />
                        )}
                        {logoUploading
                          ? 'ලාංඡනය සකසමින්...'
                          : draftDesign.customLogoDataUrl
                          ? 'වෙනත් නිළ ලාංඡනයක් තෝරන්න'
                          : 'නිළ ලාංඡනය උඩුගත කරන්න (PNG / JPG)'}
                      </label>
                      <div className="text-[10px] text-slate-500">
                        {draftDesign.customLogoDataUrl
                          ? 'නිළ ලාංඡනය සක්‍රීයයි ✓ — පොත් සාක්කුව සහ කාඩ්පත් මත ස්වයංක්‍රීයව මුද්‍රණය වේ.'
                          : 'පොත් සාක්කුව, පන්ච් කාඩ්පත් සහ ලේඛන මත ස්වයංක්‍රීයව මුද්‍රණය වේ.'}
                      </div>
                      {logoError && (
                        <div className="text-[10px] font-medium text-red-600">{logoError}</div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                      ලාංඡනය භාවිතා කරන ස්ථාන (අවශ්‍යතාවය අනුව)
                    </label>
                    <select
                      value={draftDesign.logoPlacement || 'all'}
                      onChange={(e) =>
                        updateDraft('logoPlacement', e.target.value as PunchLogoPlacement)
                      }
                      className="w-full px-2 py-1.5 text-[11px] border border-slate-300 rounded-md bg-white"
                    >
                      <option value="all">සියලු ලේඛන, කාඩ්පත් සහ පොත් සාක්කුවේ</option>
                      <option value="pocket-and-cards">පොත් සාක්කුව සහ කාඩ්පත්වල පමණි</option>
                      <option value="pocket-only">පොත් සාක්කුවේ පමණි (Book Pocket Only)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    ලාංඡන ශෛලිය තෝරන්න (Emblem)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {draftDesign.customLogoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateDraft('emblemStyle', 'custom')}
                        className={`col-span-2 px-2 py-1.5 text-[11px] font-medium rounded-md border text-left transition-colors ${
                          draftDesign.emblemStyle === 'custom'
                            ? 'bg-emerald-50 border-[#0F5132] text-[#0F5132] font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        ✓ උඩුගත කළ පාසලේ නිළ ලාංඡනය භාවිතා කරන්න
                      </button>
                    )}
                    {EMBLEM_OPTIONS.map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => updateDraft('emblemStyle', em.id)}
                        className={`px-2 py-1.5 text-[11px] font-medium rounded-md border text-left transition-colors ${
                          draftDesign.emblemStyle === em.id
                            ? 'bg-emerald-50 border-[#0F5132] text-[#0F5132] font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {em.labelSi}
                      </button>
                    ))}
                  </div>
                </div>

                {draftDesign.emblemStyle === 'monogram' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      පාසල් මුල් අකුරු (උපරිම අකුරු 6)
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={draftDesign.monogramText}
                      onChange={(e) => updateDraft('monogramText', e.target.value.toUpperCase())}
                      placeholder="SVM"
                      className="w-full px-2.5 py-1.5 text-xs font-mono uppercase border border-slate-300 rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    පාසල් වර්ණය (School Color)
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ACCENT_SWATCHES.map((sw) => (
                      <button
                        key={sw.color}
                        type="button"
                        onClick={() => {
                          updateDraft('accentColor', sw.color);
                          setColorMode('color');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md border text-[11px] transition-colors ${
                          draftDesign.accentColor === sw.color
                            ? 'border-slate-900 bg-slate-50 font-semibold text-slate-900'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: sw.color }}
                        />
                        <span className="truncate">{sw.labelSi}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      රාමු ශෛලිය (Border)
                    </label>
                    <select
                      value={draftDesign.borderStyle}
                      onChange={(e) => updateDraft('borderStyle', e.target.value as PunchBorderStyle)}
                      className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="solid">තනි රේඛාව (Solid)</option>
                      <option value="double">ද්විත්ව රේඛාව (Double)</option>
                      <option value="rounded">වටකුරු කොන් (Rounded)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      ශීර්ෂ හැඩය (Header)
                    </label>
                    <select
                      value={draftDesign.headerStyle || 'tinted-band'}
                      onChange={(e) => updateDraft('headerStyle', e.target.value as PunchHeaderStyle)}
                      className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="tinted-band">ලා වර්ණ තීරුව (Tinted)</option>
                      <option value="solid-banner">තද වර්ණ පටිය (Solid)</option>
                      <option value="framed-classic">රාමු ශීර්ෂය (Framed)</option>
                      <option value="minimal-line">සරල රේඛාව (Ink Saver)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    කාඩ්පත් භාෂාව
                  </label>
                  <select
                    value={draftDesign.cardLanguage}
                    onChange={(e) => updateDraft('cardLanguage', e.target.value as PunchCardLanguage)}
                    className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="si-en">සිංහල + English</option>
                    <option value="si-only">සිංහල පමණයි</option>
                  </select>
                </div>
              </div>

              {/* Group 3: Physical Punch-Card Geometry */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="font-bold text-slate-900">
                  3. පන්ච් සිදුරු සහ කාඩ්පත් හැඩය
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      පන්ච් සිදුරු පිහිටීම
                    </label>
                    <select
                      value={draftDesign.punchPosition}
                      onChange={(e) =>
                        updateDraft('punchPosition', e.target.value as PunchHolePosition)
                      }
                      className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      {PUNCH_POSITION_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.labelSi}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      සිදුරු ප්‍රමාණය (mm)
                    </label>
                    <select
                      value={draftDesign.punchHoleDiameterMm}
                      onChange={(e) =>
                        updateDraft('punchHoleDiameterMm', Number(e.target.value) || 5.5)
                      }
                      className="w-full px-2 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                    >
                      <option value={4}>4.0 mm (කුඩා)</option>
                      <option value={5.5}>5.5 mm (සම්මත)</option>
                      <option value={6}>6.0 mm (මධ්‍යම)</option>
                      <option value={8}>8.0 mm (විශාල)</option>
                    </select>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={draftDesign.showPhotoBox}
                    onChange={(e) => updateDraft('showPhotoBox', e.target.checked)}
                    className="rounded border-slate-300 text-[#0F5132] focus:ring-[#0F5132]"
                  />
                  පාඨක කාඩ්පතේ ඡායාරූප කොටුව පෙන්වන්න
                </label>
              </div>

              {/* Group 4: Circulation Rules & Prefixes */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="font-bold text-slate-900">
                  4. පාසල් බැහැර දීමේ නීති හා අංක උපසර්ග
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      බැහැර දෙන දින ගණන
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={draftDesign.loanDays}
                      onChange={(e) =>
                        updateDraft('loanDays', Math.max(1, Math.min(60, Number(e.target.value) || 14)))
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      වරකට දෙන පොත් ගණන
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={draftDesign.maxBooksPerReader}
                      onChange={(e) =>
                        updateDraft(
                          'maxBooksPerReader',
                          Math.max(1, Math.min(10, Number(e.target.value) || 2))
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      ප්‍රවේශ අංක උපසර්ගය
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={draftDesign.accPrefix}
                      onChange={(e) => updateDraft('accPrefix', e.target.value)}
                      placeholder="ACC-"
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      පාඨක අංක උපසර්ගය
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={draftDesign.readerPrefix}
                      onChange={(e) => updateDraft('readerPrefix', e.target.value)}
                      placeholder="RD-"
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    පාඨක කාඩ්පතේ කෙටි නීති සටහන
                  </label>
                  <textarea
                    rows={2}
                    maxLength={220}
                    value={draftDesign.customCardRuleSi}
                    onChange={(e) => updateDraft('customCardRuleSi', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    පහළ සටහන (Footer Note)
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={draftDesign.cardFooterNoteSi}
                    onChange={(e) => updateDraft('cardFooterNoteSi', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Save / Reset Actions */}
              <div className="pt-3 border-t border-slate-200 flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSaveDesign()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving
                    ? 'සුරැකෙමින්...'
                    : hasUnsavedDesign
                    ? 'පාසල් සැලසුම සුරකින්න'
                    : 'සුරකින ලදී ✓'}
                </button>
                <button
                  type="button"
                  onClick={handleResetDesign}
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  title="පෙරනිමි සැලසුමට යළි සකසන්න"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  පෙරනිමි
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Controls, Live Exact-Scale A4 Preview & Specs */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-[#0F5132] font-semibold">
                  {selectedSpec.code} · {selectedSpec.widthMm} × {selectedSpec.heightMm} mm ·{' '}
                  {selectedSpec.gsm} GSM · A4 පිටුවකට {selectedSpec.cardsPerA4}
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">{selectedSpec.nameSi}</h2>
                <p className="text-xs text-slate-600 mt-1">{selectedSpec.standardNote}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {matchingReq && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-right">
                    <div className="text-[10px] text-slate-500">ඔබේ පාසලට නිර්දේශිත</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[#0F5132]">
                      A4 පිටු {matchingReq.sheetsNeeded.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Print Options Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
              {selectedSpec.cardsPerA4 > 1 && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={showCutMarks}
                    onChange={(e) => setShowCutMarks(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F5132] focus:ring-[#0F5132]"
                  />
                  <Scissors className="w-3.5 h-3.5 text-slate-500" />
                  කැපුම් ලකුණු (+)
                </label>
              )}

              {selectedSpec.supportsPunchHole && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={showPunchMarks}
                    onChange={(e) => setShowPunchMarks(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F5132] focus:ring-[#0F5132]"
                  />
                  <CircleDot className="w-3.5 h-3.5 text-[#0F5132]" />
                  පන්ච් සිදුර ({draftDesign.punchHoleDiameterMm} mm ○)
                </label>
              )}

              {supportsPrefill && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 select-none">
                  <input
                    type="checkbox"
                    checked={prefillData}
                    onChange={(e) => setPrefillData(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F5132] focus:ring-[#0F5132]"
                  />
                  නාමාවලියේ පොත්/පාඨක දත්ත පුරවන්න
                </label>
              )}

              <div className="flex items-center gap-1.5 ml-auto">
                <span className="text-slate-500">මුද්‍රණ වර්ණ:</span>
                <select
                  value={colorMode}
                  onChange={(e) => setColorMode(e.target.value as 'bw' | 'color')}
                  className="px-2 py-1 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="color">පාසල් වර්ණයෙන්</option>
                  <option value="bw">කළු-සුදු (තීන්ත ඉතිරි)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-slate-500">පිටු:</span>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={pageCount}
                  onChange={(e) => {
                    const next = Math.min(25, Math.max(1, Number(e.target.value) || 1));
                    setPageCount(next);
                    if (previewPageIdx >= next) setPreviewPageIdx(next - 1);
                  }}
                  className="w-16 px-2 py-1 text-xs font-mono tabular-nums border border-slate-300 rounded-md"
                />
              </div>
            </div>

            {/* Primary Download, Print & Separate Sample+Sketch Guide Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleDownloadPdf()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {busyAction === 'pdf' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileDown className="w-3.5 h-3.5" />
                )}
                මුද්‍රණ පිටු PDF බාගන්න ({pageCount === 1 ? 'පිටු 1' : `පිටු ${pageCount}`})
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => handleExactPrint()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5 text-[#0F5132]" />
                100% ප්‍රමාණයෙන් මුද්‍රණය (Print)
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleDownloadSampleGuidePdf()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-950 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {busyAction === 'sample' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700" />
                ) : (
                  <FileCheck2 className="w-3.5 h-3.5 text-amber-700" />
                )}
                ආදර්ශය + දළ සටහන වෙනම බාගන්න (PDF)
              </button>

              {leftTab === 'templates' && (
                <button
                  type="button"
                  onClick={() => setLeftTab('customize')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200/70 whitespace-nowrap shrink-0"
                >
                  <Palette className="w-3.5 h-3.5 text-[#0F5132]" />
                  තීම් සහ පාසල් සැලසුම
                </button>
              )}

              {selectedSpec.id === 'punch-guide-cards' && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleDownloadPdf(8)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F5132] bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  දින 01–31 සම්පූර්ණ (පිටු 8 PDF)
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <FileCheck2 className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
              <span>
                <strong>මුද්‍රණය (Print / PDF)</strong> කිරීමේදී පිරිසිදු මුද්‍රණ සැලසුම් පමණක් ලැබේ. නිවැරදිව පිරවූ ආදර්ශය සහ දළ සටහන අවශ්‍ය විට <strong>වෙනම PDF ගොනුවක් ලෙස</strong> බාගත කරගත හැකිය.
              </span>
            </div>
          </div>

          {/* Live Exact-Scale A4 Sheet Preview */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 font-medium">
                <Ruler className="w-3.5 h-3.5 text-[#0F5132]" />
                <span>
                  සජීවී පිටු පෙරදසුන (A4 · Scale 100% · {selectedSpec.paperTypeSi})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Printable Sheet vs Completed Sample + Sketch Preview Toggle */}
                <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('print')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                      previewMode === 'print'
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    මුද්‍රණ සැලසුම ({pageCount === 1 ? 'පිටු 1' : `පිටු ${pageCount}`})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('sample')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                      previewMode === 'sample'
                        ? 'bg-amber-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    සම්පූර්ණ කළ ආදර්ශය + දළ සටහන
                  </button>
                </div>

                {previewMode === 'print' && pageCount > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={previewPageIdx === 0}
                      onClick={() => setPreviewPageIdx((p) => Math.max(0, p - 1))}
                      className="p-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono tabular-nums text-[11px] px-1">
                      පිටුව {previewPageIdx + 1} / {pageCount}
                    </span>
                    <button
                      type="button"
                      disabled={previewPageIdx >= pageCount - 1}
                      onClick={() => setPreviewPageIdx((p) => Math.min(pageCount - 1, p + 1))}
                      className="p-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="overflow-x-auto pb-2 flex justify-center">
              <div
                className="shadow-md border border-slate-300 bg-white origin-top"
                style={{
                  transform: 'scale(0.76)',
                  transformOrigin: 'top center',
                  marginBottom: '-68mm',
                }}
              >
                <TemplateSheetRenderer
                  templateId={selectedSpec.id}
                  schoolProfile={effectiveProfileWithDraft}
                  punchDesign={draftDesign}
                  books={books}
                  readers={readers}
                  prefillData={previewMode === 'sample' ? false : prefillData}
                  isSampleGuide={previewMode === 'sample'}
                  colorMode={colorMode}
                  showCutMarks={showCutMarks}
                  showPunchMarks={showPunchMarks}
                  paperSize="a4"
                  pageIndex={previewMode === 'sample' ? 0 : previewPageIdx}
                />
              </div>
            </div>
          </div>

          {/* Practical Finishing Instructions */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="font-bold text-slate-900 mb-1">කඩදාසි සහ මුද්‍රණ ප්‍රමිතිය</div>
              <p className="text-slate-600 leading-relaxed">
                {selectedSpec.paperTypeSi} ({selectedSpec.gsm} GSM) · {selectedSpec.sided}. මුද්‍රණයේදී Printer හි <strong>Scale: 100% / Actual Size</strong> පමණක් තෝරන්න.
              </p>
            </div>
            <div>
              <div className="font-bold text-slate-900 mb-1">කැපීම / පන්ච් කිරීම / බැඳීම</div>
              <p className="text-slate-600 leading-relaxed">{selectedSpec.cuttingInstructionsSi}</p>
            </div>
            <div>
              <div className="font-bold text-slate-900 mb-1">නැමීම සහ භාවිතය</div>
              <p className="text-slate-600 leading-relaxed">
                {selectedSpec.foldingInstructionsSi !== 'නැමීම අවශ්‍ය නොවේ.'
                  ? `${selectedSpec.foldingInstructionsSi} ${selectedSpec.glueInstructionsSi}`
                  : selectedSpec.usageSi}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Offscreen exact-mm render target for clean Print PDFs or separate Completed Sample + Sketch PDFs */}
      {offscreenBatch && (
        <div
          ref={offscreenRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: '-10000px',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          {offscreenBatch.mode === 'sample' ? (
            <TemplateSheetRenderer
              key={`${offscreenBatch.templateId}-sample`}
              templateId={offscreenBatch.templateId}
              schoolProfile={effectiveProfileWithDraft}
              punchDesign={draftDesign}
              books={books}
              readers={readers}
              prefillData={false}
              isSampleGuide={true}
              colorMode={colorMode}
              showCutMarks={showCutMarks}
              showPunchMarks={showPunchMarks}
              paperSize="a4"
              pageIndex={0}
            />
          ) : (
            Array.from({ length: offscreenBatch.pages }).map((_, idx) => (
              <TemplateSheetRenderer
                key={`${offscreenBatch.templateId}-${idx}`}
                templateId={offscreenBatch.templateId}
                schoolProfile={effectiveProfileWithDraft}
                punchDesign={draftDesign}
                books={books}
                readers={readers}
                prefillData={prefillData}
                isSampleGuide={false}
                colorMode={colorMode}
                showCutMarks={showCutMarks}
                showPunchMarks={showPunchMarks}
                paperSize="a4"
                pageIndex={idx}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
