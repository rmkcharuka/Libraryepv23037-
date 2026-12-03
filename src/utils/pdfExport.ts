import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { CHECKLIST_PHASES } from '../data/checklistAndWizard';
import { TEMPLATE_SPECS } from '../data/templatesAndDefaults';
import type { CalculatedRequirementRow, SchoolProfile } from '../types/library';

export type PaperFormat = 'a4' | 'a3';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

let cachedFontEmbedCss: string | null = null;
let fontFetchAttempted = false;

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Fetches and inlines Google Fonts CSS with base64 data URLs once and caches it.
 * Passing `fontEmbedCSS` directly to html-to-image prevents it from reading cross-origin
 * document.styleSheets[i].cssRules (which triggers SecurityError in browsers).
 */
async function getSafeFontEmbedCss(): Promise<string | undefined> {
  if (cachedFontEmbedCss !== null) return cachedFontEmbedCss;
  if (fontFetchAttempted) return undefined;
  fontFetchAttempted = true;

  try {
    const cssResp = await fetch(GOOGLE_FONTS_URL, { mode: 'cors' });
    if (!cssResp.ok) return undefined;
    const rawCss = await cssResp.text();

    const urlMatches = Array.from(rawCss.matchAll(/url\((https:\/\/[^)]+)\)/g));
    const uniqueUrls = Array.from(new Set(urlMatches.map((m) => m[1])));

    const replacements = new Map<string, string>();
    await Promise.all(
      uniqueUrls.map(async (fontUrl) => {
        try {
          const resp = await fetch(fontUrl, { mode: 'cors' });
          if (!resp.ok) return;
          const blob = await resp.blob();
          const dataUrl = await blobToDataUrl(blob);
          replacements.set(fontUrl, dataUrl);
        } catch {
          // skip individual font face if unreachable
        }
      })
    );

    let inlinedCss = rawCss;
    for (const [remoteUrl, dataUrl] of replacements.entries()) {
      inlinedCss = inlinedCss.split(remoteUrl).join(dataUrl);
    }
    cachedFontEmbedCss = inlinedCss;
    return cachedFontEmbedCss;
  } catch {
    return undefined;
  }
}

/**
 * Generates a high-DPI print-ready PDF from one or more DOM elements rendered at exact A4/A3 proportions.
 * Uses html-to-image (native browser HarfBuzz engine) with CORS-safe inlined fonts so complex Sinhala
 * Unicode ligatures render crisply without triggering CSSStyleSheet.cssRules SecurityErrors.
 */
export async function exportElementsToPdfBlob(
  elements: HTMLElement[],
  options: {
    format?: PaperFormat;
    orientation?: 'portrait' | 'landscape';
    pixelRatio?: number;
  } = {}
): Promise<Blob> {
  const format = options.format ?? 'a4';
  const orientation = options.orientation ?? 'portrait';
  const pixelRatio = options.pixelRatio ?? 2.2;

  const fontEmbedCSS = await getSafeFontEmbedCss();

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format,
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    // Ensure any embedded school logo data-URL images finish decoding before capture
    const imgs = Array.from(el.querySelectorAll('img'));
    await Promise.all(
      imgs.map(async (img) => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode();
          }
        } catch {
          // proceed even if decode rejects
        }
      })
    );
    const dataUrl = await toPng(el, {
      quality: 1.0,
      pixelRatio,
      backgroundColor: '#ffffff',
      cacheBust: false,
      ...(fontEmbedCSS ? { fontEmbedCSS } : { skipFonts: true }),
    });
    if (i > 0) {
      pdf.addPage(format, orientation);
    }
    pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
  }

  return pdf.output('blob');
}

export async function downloadElementsAsPdf(
  elements: HTMLElement[],
  filename: string,
  options?: { format?: PaperFormat; orientation?: 'portrait' | 'landscape'; pixelRatio?: number }
): Promise<void> {
  const blob = await exportElementsToPdfBlob(elements, options);
  triggerBlobDownload(blob, filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Triggers native 100% scale browser print targeting #print-portal-root.
 */
export function triggerExactScalePrint(): void {
  window.setTimeout(() => {
    window.print();
  }, 180);
}

/**
 * Builds the complete Print Package ZIP archive containing PDFs for all templates plus
 * Print Requirements Report, Print Instructions, Cutting Instructions, Folding Instructions, and Resource Checklist.
 */
export async function buildAndDownloadPrintPackageZip(params: {
  schoolProfile: SchoolProfile;
  requirements: CalculatedRequirementRow[];
  renderTemplatePdf: (templateId: string) => Promise<Blob | null>;
  renderSampleGuidePdf?: (templateId: string) => Promise<Blob | null>;
  templateFilter?: 'all' | 'punch-card' | 'moe-circular';
  onProgress?: (label: string, current: number, total: number) => void;
}): Promise<void> {
  const { schoolProfile, requirements, renderTemplatePdf, renderSampleGuidePdf, onProgress } = params;
  const zip = new JSZip();

  const packageTemplates = [
    // 6 Punch-Card Physical Kit Items
    { id: 'book-card', file: 'PC_01_Book_Punch_Card_75x125mm_4up.pdf', sampleFile: 'PC_01_Book_Punch_Card_Sample_and_Sketch_A4.pdf', label: 'PC-01 පොත් පන්ච් කාඩ්පත' },
    { id: 'book-pocket', file: 'PC_02_Book_Pocket_Fold_Glue_2up.pdf', sampleFile: 'PC_02_Book_Pocket_Sample_and_Sketch_A4.pdf', label: 'PC-02 පොත් සාක්කුව' },
    { id: 'reader-card', file: 'PC_03_Reader_Punch_Card_90x125mm_4up.pdf', sampleFile: 'PC_03_Reader_Punch_Card_Sample_and_Sketch_A4.pdf', label: 'PC-03 පාඨක පන්ච් කාඩ්පත' },
    { id: 'date-due-slip', file: 'PC_04_Date_Due_Slip_75x125mm_4up.pdf', sampleFile: 'PC_04_Date_Due_Slip_Sample_and_Sketch_A4.pdf', label: 'PC-04 භාරදිය යුතු දින පත්‍රිකාව' },
    { id: 'punch-guide-cards', file: 'PC_05_Punch_Tray_Date_Dividers_01_31.pdf', sampleFile: 'PC_05_Date_Dividers_Sample_and_Sketch_A4.pdf', label: 'PC-05 දින බෙදුම් කාඩ්පත් (01–31)' },
    { id: 'book-label', file: 'PC_06_DDC_Spine_Labels_38x25mm_45up.pdf', sampleFile: 'PC_06_DDC_Spine_Labels_Sample_and_Sketch_A4.pdf', label: 'PC-06 පොත් කොඳු DDC ලේබල්' },
    // 4 Core Punch-Card Operational Registers
    { id: 'accession-register', file: 'PC_07_Accession_Stock_Register_A4.pdf', sampleFile: 'PC_07_Accession_Register_Sample_and_Sketch_A4.pdf', label: 'PC-07 පරිග්‍රහණ / තොග ලේඛනය' },
    { id: 'issue-register', file: 'PC_08_Book_Issue_Register_A4.pdf', sampleFile: 'PC_08_Book_Issue_Register_Sample_and_Sketch_A4.pdf', label: 'PC-08 පොත් බැහැර දීමේ ලේඛනය' },
    { id: 'return-register', file: 'PC_09_Book_Return_Register_A4.pdf', sampleFile: 'PC_09_Book_Return_Register_Sample_and_Sketch_A4.pdf', label: 'PC-09 පොත් නැවත භාරගැනීමේ ලේඛනය' },
    { id: 'overdue-notice', file: 'PC_10_Overdue_Book_Notice_2up_A4.pdf', sampleFile: 'PC_10_Overdue_Notice_Sample_and_Sketch_A4.pdf', label: 'PC-10 ප්‍රමාද පොත් දැනුම්දීම' },
  ];

  const coreIds = new Set(packageTemplates.map((t) => t.id));
  const relevantSpecs = TEMPLATE_SPECS.filter((t) => coreIds.has(t.id));
  const design = schoolProfile.punchDesign;

  const totalSteps =
    packageTemplates.length + (renderSampleGuidePdf ? packageTemplates.length : 0) + 4;
  let step = 0;

  // 1. Print Requirements Report (UTF-8 CSV)
  onProgress?.('මුද්‍රණ අවශ්‍යතා වාර්තාව සකසමින්...', ++step, totalSteps);
  const reqCsvLines = [
    '\uFEFFද්‍රව්‍යය (Item),English Name,මූලික ප්‍රමාණය (Base),අමතර (Buffer),අවශ්‍ය ප්‍රමාණය (Required),දැනට ඇති (Available),හිඟය (Deficit),මුද්‍රණය කළ යුතු (To Print),A4 පිටු (Sheets),කඩදාසි වර්ගය (Paper),GSM',
    ...requirements.map(
      (r) =>
        `"${r.nameSi}","${r.nameEn}",${r.baseQty},${r.extraQty},${r.requiredQty},${r.availableQty},${r.deficitQty},${r.toPrintQty},${r.sheetsNeeded},"${r.paperType}",${r.gsm}`
    ),
  ].join('\n');
  zip.file('00_Punch_Card_Material_Requirements.csv', reqCsvLines);

  // 2. Clean Printable Templates (NO sample pages mixed in)
  for (const item of packageTemplates) {
    onProgress?.(`${item.label} මුද්‍රණ PDF සකසමින්...`, ++step, totalSteps);
    const blob = await renderTemplatePdf(item.id);
    if (blob) {
      zip.file(`01_Printable_Templates_A4/${item.file}`, blob);
    }
  }

  // 3. Separate Completed Samples + Visual Sketch Guides
  if (renderSampleGuidePdf) {
    for (const item of packageTemplates) {
      onProgress?.(`${item.label} ආදර්ශය + දළ සටහන සකසමින්...`, ++step, totalSteps);
      const sampleBlob = await renderSampleGuidePdf(item.id);
      if (sampleBlob) {
        zip.file(`02_Completed_Samples_and_Sketch_Guides/${item.sampleFile}`, sampleBlob);
      }
    }
  }

  // 4. School Custom Design & Print Instructions
  onProgress?.('පාසල් අභිරුචි සැලසුම සහ මුද්‍රණ උපදෙස් එක් කරමින්...', ++step, totalSteps);
  const printGuide = [
    `පාසල: ${schoolProfile.schoolName} (${schoolProfile.schoolNameEn})`,
    schoolProfile.schoolCode ? `පාසල් කේතය: ${schoolProfile.schoolCode}` : '',
    `පුස්තකාලයාධිපති: ${schoolProfile.librarianName}`,
    design
      ? [
          '',
          '============================================================',
          'පාසලට අනන්‍ය පන්ච් කාඩ් සැලසුම් විස්තර (CUSTOM SCHOOL DESIGN)',
          '============================================================',
          `- තෝරාගත් තීම් එක (Theme): ${design.themeId || 'classic-emerald'} · රාමුව: ${design.borderStyle} · ශීර්ෂය: ${design.headerStyle || 'tinted-band'}`,
          `- පුස්තකාල නාමය: ${design.libraryTitleSi}`,
          `- ආදර්ශ පාඨය (Motto): ${design.schoolMotto || '-'}`,
          `- පාසල් ලාංඡන ශෛලිය: ${design.emblemStyle}${design.emblemStyle === 'monogram' ? ` (${design.monogramText})` : ''}`,
          `- පන්ච් සිදුරු පිහිටීම සහ විෂ්කම්භය: ${design.punchPosition} (${design.punchHoleDiameterMm} mm)`,
          `- බැහැර දීමේ නීතිය: වරකට පොත් ${design.maxBooksPerReader} · දින ${design.loanDays}`,
          `- අංක උපසර්ග: ප්‍රවේශ අංක (${design.accPrefix}) | පාඨක අංක (${design.readerPrefix})`,
        ].join('\n')
      : '',
    '',
    '============================================================',
    'ගොනු සැකැස්ම (SEPARATED PRINT TEMPLATES & SAMPLE GUIDES)',
    '============================================================',
    '- 01_Printable_Templates_A4/ : මුද්‍රණය සඳහා සූදානම් පිරිසිදු සැලසුම් PDF 10 (පිරවූ ආදර්ශ පිටු මිශ්‍ර කර නැත — කෙළින්ම මුද්‍රණයට දිය හැකිය).',
    '- 02_Completed_Samples_and_Sketch_Guides/ : සෑම සැලසුමකටම නිවැරදිව සම්පූර්ණ කළ ආදර්ශය සහ දළ සටහන් (Sketches & Filling Steps) වෙනම PDF 10 ලෙස අඩංගු වේ.',
    '',
    '============================================================',
    'මුද්‍රණ උපදෙස් (PRINT INSTRUCTIONS — 100% EXACT SCALE)',
    '============================================================',
    '1. 01_Printable_Templates_A4/ තුළ ඇති PDF ගොනු මුද්‍රණය කිරීමේදී Printer Dialog හි Scale = "100%" හෝ "Actual Size" තෝරන්න.',
    '2. "Fit to Page" හෝ "Shrink to Printable Area" කිසි විටෙක භාවිත නොකරන්න.',
    '3. පිටු ප්‍රමාණය A4 (210 × 297 mm) සහ Margins = None (0 mm) ලෙස සකසන්න.',
    '4. පිරවීමේ සහ කැපීමේ/නැමීමේ/පන්ච් කිරීමේ ආකාරය බලාගැනීමට 02_Completed_Samples_and_Sketch_Guides/ ගොනු භාවිත කරන්න.',
    '',
    'පන්ච් කාඩ් පද්ධති ලේඛන 10හි කඩදාසි සහ GSM ප්‍රමිතීන්:',
    ...relevantSpecs.map(
      (t) => `- [${t.code}] ${t.nameSi}: ${t.widthMm}×${t.heightMm} mm | ${t.paperTypeSi} (${t.gsm} GSM) | ${t.sided} | A4 පිටුවකට ${t.cardsPerA4}`
    ),
  ]
    .filter(Boolean)
    .join('\n');
  zip.file('Print_Scale_and_Paper_Guide.txt', '\uFEFF' + printGuide);

  // 4. Cutting, Punching & Folding Instructions
  onProgress?.('කැපීමේ සහ පන්ච් කිරීමේ උපදෙස් සකසමින්...', ++step, totalSteps);
  const punchDesc = design
    ? `${design.punchPosition} (${design.punchHoleDiameterMm} mm)`
    : 'bottom-center (5.5 mm)';
  const cuttingGuide = [
    'කැපීම, පන්ච් කිරීම සහ නැමීමේ උපදෙස් (CUTTING, PUNCHING & FOLDING GUIDE)',
    '============================================================',
    `- [PC-01] Book Punch Card (75 × 125 mm, 220 GSM): Cut Marks (+) දිගේ කපා ${punchDesc} සලකුණ Punch කරන්න.`,
    '- [PC-02] Book Pocket (180 GSM Manila/Kraft): පිටත තද රේඛා (Solid) කපා, කඩ ඉරි (Dashed) පිටුපසට නමා, Glue Flaps වල PVA මැලියම් ගා පොතේ පිටුපස ඇතුළු කවරයේ අලවන්න.',
    `- [PC-03] Reader Punch Card (90 × 125 mm, 250 GSM): Cut Marks (+) දිගේ කපා ${punchDesc} සලකුණ Punch කරන්න.`,
    '- [PC-04] Date Due Slip (75 × 125 mm, 80 GSM): ඉහළ 10 mm තීරුවේ පමණක් මැලියම් ගා පොතේ අවසන් නිදහස් පිටුවේ අලවන්න.',
    `- [PC-05] Date Guide Dividers (75 × 135 mm, 250 GSM): දින 1–31 සඳහා පිටු 8ක් මුද්‍රණය කර ${punchDesc} සිදුර විද පන්ච් පෙට්ටියේ තබන්න.`,
    '- [PC-06] DDC Spine Labels (38 × 25 mm): පොතේ කොඳු පහළ සිට 25 mm ඉහළින් අලවා විනිවිද පෙනෙන ටේප් යොදන්න.',
    '- [PC-07/08/09] Registers (100 GSM Ledger A4): වම් පස 15 mm Binding Margin තබා ස්ථිර පොත් ලෙස බඳින්න.',
  ].join('\n');
  zip.file('Cutting_Punching_and_Binding_Guide.txt', '\uFEFF' + cuttingGuide);

  // 5. Resource Checklist
  onProgress?.('සම්පත් Checklist සකසමින්...', ++step, totalSteps);
  const checklistText = [
    `පන්ච් කාඩ් පුස්තකාල ක්‍රියාත්මක කිරීමේ CHECKLIST — ${schoolProfile.schoolName}`,
    '============================================================',
    ...CHECKLIST_PHASES.flatMap((phase) => [
      '',
      `Phase ${phase.phaseNumber} — ${phase.titleSi} (${phase.titleEn})`,
      ...phase.items.map((it) => `  [ ] ${it.labelSi}`),
    ]),
  ].join('\n');
  zip.file('Library_Setup_Checklist.txt', '\uFEFF' + checklistText);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(zipBlob, 'School_Punch_Card_Library_System_10Docs_A4.zip');
}
