import React from 'react';
import { LIBRARY_RULES_POSTERS } from '../../data/checklistAndWizard';
import { DEFAULT_PUNCH_CARD_DESIGN } from '../../data/templatesAndDefaults';
import type {
  LibraryBook,
  LibraryReader,
  PunchAccentColor,
  PunchBorderStyle,
  PunchCardDesignConfig,
  PunchEmblemStyle,
  PunchHeaderStyle,
  PunchHolePosition,
  SchoolProfile,
  TemplateId,
} from '../../types/library';

export interface TemplateRenderOptions {
  templateId: TemplateId;
  schoolProfile: SchoolProfile;
  punchDesign?: PunchCardDesignConfig;
  books?: LibraryBook[];
  readers?: LibraryReader[];
  prefillData?: boolean;
  isSampleGuide?: boolean;
  colorMode?: 'bw' | 'color';
  showCutMarks?: boolean;
  showPunchMarks?: boolean;
  posterId?: string;
  customPosterTitle?: string;
  customPosterRules?: string[];
  paperSize?: 'a4' | 'a3';
  pageIndex?: number;
}

const ACCENT_TINT_MAP: Record<PunchAccentColor, string> = {
  '#0F5132': '#ECFDF5',
  '#1E3A8A': '#EFF6FF',
  '#7F1D1D': '#FEF2F2',
  '#111827': '#F3F4F6',
  '#115E59': '#F0FDFA',
  '#78350F': '#FFFBEB',
};

function addSampleDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 2) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + Math.max(1, days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const SchoolEmblem: React.FC<{
  style: PunchEmblemStyle;
  monogram: string;
  color: string;
  sizeMm?: number;
  customLogoDataUrl?: string;
  bwMode?: boolean;
  onDarkBg?: boolean;
}> = ({ style, monogram, color, sizeMm = 8, customLogoDataUrl, bwMode = false, onDarkBg = false }) => {
  if (style === 'none') return null;
  const dim = `${sizeMm}mm`;

  if (style === 'custom' && customLogoDataUrl) {
    return (
      <div
        style={{
          width: dim,
          height: dim,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          backgroundColor: onDarkBg ? '#FFFFFF' : 'transparent',
          borderRadius: onDarkBg ? '1.4mm' : 0,
          padding: onDarkBg ? '0.6mm' : 0,
          boxSizing: 'border-box',
        }}
      >
        <img
          src={customLogoDataUrl}
          alt=""
          loading="eager"
          decoding="sync"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            filter: bwMode ? 'grayscale(100%) contrast(1.08)' : undefined,
          }}
        />
      </div>
    );
  }

  if (style === 'monogram') {
    const label = (monogram || 'SL').trim().slice(0, 6).toUpperCase();
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 36 36"
        style={{ display: 'block', flexShrink: 0 }}
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="16.5" fill="none" stroke={color} strokeWidth="1.6" />
        <circle cx="18" cy="18" r="13.5" fill="none" stroke={color} strokeWidth="0.8" strokeDasharray="2 1.2" />
        <text
          x="18"
          y="21.5"
          textAnchor="middle"
          fill={color}
          fontSize={label.length > 3 ? '8.5' : '11'}
          fontWeight="700"
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          {label}
        </text>
      </svg>
    );
  }

  if (style === 'crest') {
    return (
      <svg width={dim} height={dim} viewBox="0 0 36 36" style={{ display: 'block', flexShrink: 0 }} aria-hidden="true">
        <path
          d="M6 5h24v12c0 7.5-5.5 12.2-12 14.5C11.5 29.2 6 24.5 6 17V5z"
          fill="none"
          stroke={color}
          strokeWidth="1.8"
        />
        <path d="M18 8v20M9.5 15h17" stroke={color} strokeWidth="1.1" />
        <circle cx="18" cy="15" r="2.8" fill={color} />
      </svg>
    );
  }

  if (style === 'book') {
    return (
      <svg width={dim} height={dim} viewBox="0 0 36 36" style={{ display: 'block', flexShrink: 0 }} aria-hidden="true">
        <path
          d="M4 10c4.5-1.5 9.5-1 14 2 4.5-3 9.5-3.5 14-2v17c-4.5-1.5-9.5-1-14 2-4.5-3-9.5-3.5-14-2V10z"
          fill="none"
          stroke={color}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M18 12v17" stroke={color} strokeWidth="1.5" />
        <path d="M8 15h6M8 19h6M22 15h6M22 19h6" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (style === 'lamp') {
    return (
      <svg width={dim} height={dim} viewBox="0 0 36 36" style={{ display: 'block', flexShrink: 0 }} aria-hidden="true">
        <path
          d="M18 5c2.2 3 3.2 5.2 2.4 7.4-.5 1.3-1.4 2.1-2.4 2.6-1-.5-1.9-1.3-2.4-2.6C14.8 10.2 15.8 8 18 5z"
          fill={color}
        />
        <path
          d="M7 18h22c-1.5 4.2-5.6 6.5-11 6.5S8.5 22.2 7 18z"
          fill="none"
          stroke={color}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M18 24.5V30M11 30h14" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }

  // lotus
  return (
    <svg width={dim} height={dim} viewBox="0 0 36 36" style={{ display: 'block', flexShrink: 0 }} aria-hidden="true">
      <path d="M18 7c3 4.5 3.5 9.5 0 14-3.5-4.5-3-9.5 0-14z" fill="none" stroke={color} strokeWidth="1.5" />
      <path d="M18 21c-5.5-1.5-8.5-5.5-9.5-10 4.5 1 7.5 3.8 9.5 10z" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M18 21c5.5-1.5 8.5-5.5 9.5-10-4.5 1-7.5 3.8-9.5 10z" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M6 23c4.2 3.5 8.2 4.5 12 4.5s7.8-1 12-4.5c-4.2-.6-8.2.2-12 2.2-3.8-2-7.8-2.8-12-2.2z" fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
};

const PunchHoleGuide: React.FC<{
  visible?: boolean;
  position?: PunchHolePosition;
  diameterMm?: number;
}> = ({ visible = true, position = 'bottom-center', diameterMm = 5.5 }) => {
  if (!visible || position === 'none') return null;

  const clampedMm = Math.max(3, Math.min(10, Number(diameterMm) || 5.5));
  const posStyle: React.CSSProperties =
    position === 'top-left'
      ? { top: '2.4mm', left: '2.4mm' }
      : position === 'top-center'
      ? { top: '1.8mm', left: '50%', transform: 'translateX(-50%)' }
      : position === 'side-edge'
      ? { top: '50%', left: '1.8mm', transform: 'translateY(-50%)' }
      : { bottom: '2.5mm', left: '50%', transform: 'translateX(-50%)' };

  return (
    <div
      style={{
        position: 'absolute',
        ...posStyle,
        width: `${clampedMm}mm`,
        height: `${clampedMm}mm`,
        borderRadius: '50%',
        border: '0.75px dashed #475569',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '5.5pt',
        color: '#64748b',
        pointerEvents: 'none',
        backgroundColor: '#FFFFFF',
        zIndex: 4,
      }}
      title={`${clampedMm}mm Punch Hole Guide (${position})`}
    >
      +
    </div>
  );
};

function getCardFrameStyle(borderStyle: PunchBorderStyle, accent: string, fallbackDark: string): React.CSSProperties {
  if (borderStyle === 'double') {
    return { border: `2.6px double ${accent}`, borderRadius: '0mm' };
  }
  if (borderStyle === 'rounded') {
    return { border: `1.3px solid ${accent}`, borderRadius: '2.8mm' };
  }
  return { border: `1.15px solid ${accent || fallbackDark}`, borderRadius: '0mm' };
}

function getHeaderContainerStyle(
  headerStyle: PunchHeaderStyle,
  accent: string,
  softHeaderBg: string,
  borderStyle: PunchBorderStyle
): { box: React.CSSProperties; onDark: boolean; titleColor: string; subColor: string; subTitleColor: string } {
  const radius = borderStyle === 'rounded' ? '1.8mm' : '0mm';
  if (headerStyle === 'solid-banner') {
    return {
      box: {
        backgroundColor: accent,
        color: '#FFFFFF',
        borderTop: 'none',
        borderRight: 'none',
        borderBottom: 'none',
        borderLeft: 'none',
        borderRadius: radius,
        paddingTop: '1.8mm',
        paddingRight: '2.2mm',
        paddingBottom: '1.8mm',
        paddingLeft: '2.2mm',
      },
      onDark: true,
      titleColor: '#FFFFFF',
      subColor: '#E5E7EB',
      subTitleColor: '#FFFFFF',
    };
  }
  if (headerStyle === 'framed-classic') {
    const doubleLine = `2px double ${accent}`;
    return {
      box: {
        backgroundColor: softHeaderBg,
        borderTop: doubleLine,
        borderRight: doubleLine,
        borderBottom: doubleLine,
        borderLeft: doubleLine,
        borderRadius: radius,
        paddingTop: '1.6mm',
        paddingRight: '2mm',
        paddingBottom: '1.6mm',
        paddingLeft: '2mm',
      },
      onDark: false,
      titleColor: accent,
      subColor: '#4B5563',
      subTitleColor: '#111827',
    };
  }
  if (headerStyle === 'minimal-line') {
    return {
      box: {
        backgroundColor: '#FFFFFF',
        borderTop: 'none',
        borderRight: 'none',
        borderBottom: `1.6px solid ${accent}`,
        borderLeft: 'none',
        borderRadius: '0mm',
        paddingTop: '0.6mm',
        paddingRight: '0.5mm',
        paddingBottom: '1.5mm',
        paddingLeft: '0.5mm',
      },
      onDark: false,
      titleColor: accent,
      subColor: '#4B5563',
      subTitleColor: '#111827',
    };
  }
  // tinted-band
  return {
    box: {
      backgroundColor: softHeaderBg,
      borderTop: 'none',
      borderRight: 'none',
      borderBottom: `1.5px solid ${accent}`,
      borderLeft: 'none',
      borderRadius: borderStyle === 'rounded' ? '1.8mm 1.8mm 0 0' : '0mm',
      paddingTop: '1.6mm',
      paddingRight: '2mm',
      paddingBottom: '1.6mm',
      paddingLeft: '2mm',
    },
    onDark: false,
    titleColor: accent,
    subColor: '#4B5563',
    subTitleColor: '#111827',
  };
}

const CutMarks: React.FC<{ visible?: boolean }> = ({ visible = true }) => {
  if (!visible) return null;
  return (
    <>
      <span
        style={{
          position: 'absolute',
          top: '-3mm',
          left: '-3mm',
          fontSize: '7pt',
          lineHeight: 1,
          color: '#64748b',
          fontFamily: 'monospace',
          pointerEvents: 'none',
        }}
      >
        +
      </span>
      <span
        style={{
          position: 'absolute',
          top: '-3mm',
          right: '-3mm',
          fontSize: '7pt',
          lineHeight: 1,
          color: '#64748b',
          fontFamily: 'monospace',
          pointerEvents: 'none',
        }}
      >
        +
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: '-3mm',
          left: '-3mm',
          fontSize: '7pt',
          lineHeight: 1,
          color: '#64748b',
          fontFamily: 'monospace',
          pointerEvents: 'none',
        }}
      >
        +
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: '-3mm',
          right: '-3mm',
          fontSize: '7pt',
          lineHeight: 1,
          color: '#64748b',
          fontFamily: 'monospace',
          pointerEvents: 'none',
        }}
      >
        +
      </span>
    </>
  );
};

export const TemplateSheetRenderer: React.FC<TemplateRenderOptions> = ({
  templateId,
  schoolProfile,
  punchDesign,
  books = [],
  readers = [],
  prefillData = false,
  isSampleGuide = false,
  colorMode = 'bw',
  showCutMarks = true,
  showPunchMarks = true,
  posterId = 'poster-general',
  customPosterTitle,
  customPosterRules,
  paperSize = 'a4',
  pageIndex = 0,
}) => {
  const design: PunchCardDesignConfig = {
    ...DEFAULT_PUNCH_CARD_DESIGN,
    ...(schoolProfile.punchDesign || {}),
    ...(punchDesign || {}),
  };

  const accent = colorMode === 'color' ? design.accentColor : '#111827';
  const softHeaderBg = colorMode === 'color' ? ACCENT_TINT_MAP[design.accentColor] || '#ECFDF5' : '#F3F4F6';
  const borderDark = '#1F2937';
  const borderLight = '#9CA3AF';
  const isSiOnly = design.cardLanguage === 'si-only';
  const bi = (si: string, en: string) => (isSiOnly ? si : `${si} / ${en}`);
  const effectiveShowPunch = showPunchMarks && design.punchPosition !== 'none';
  const reserveBottomPunch = effectiveShowPunch && design.punchPosition === 'bottom-center';
  const reserveTopPunch = effectiveShowPunch && design.punchPosition === 'top-center';
  const reserveSidePunch = effectiveShowPunch && design.punchPosition === 'side-edge';
  const cardFrameStyle = getCardFrameStyle(design.borderStyle, accent, borderDark);
  const headerTheme = getHeaderContainerStyle(
    design.headerStyle || 'tinted-band',
    accent,
    softHeaderBg,
    design.borderStyle
  );

  // Handwritten-style ink for Completed Sample Guide entries so librarians distinguish printed form vs filled data
  const sampleInk: React.CSSProperties = {
    color: colorMode === 'color' ? '#1D4ED8' : '#1F2937',
    fontWeight: 600,
    fontStyle: 'italic',
  };
  const sampleInkMono: React.CSSProperties = {
    ...sampleInk,
    fontFamily: 'monospace',
  };

  const shouldShowEmblemAt = (slot: 'pocket' | 'card' | 'register'): boolean => {
    if (design.emblemStyle === 'none') return false;
    if (design.emblemStyle === 'custom' && !design.customLogoDataUrl) return false;
    const placement = design.logoPlacement || 'all';
    if (placement === 'pocket-only') return slot === 'pocket';
    if (placement === 'pocket-and-cards') return slot === 'pocket' || slot === 'card';
    return true;
  };

  const renderEmblem = (sizeMm: number, slot: 'pocket' | 'card' | 'register', onDarkBg = false) => {
    if (!shouldShowEmblemAt(slot)) return null;
    return (
      <SchoolEmblem
        style={design.emblemStyle}
        monogram={design.monogramText}
        color={onDarkBg ? '#FFFFFF' : accent}
        sizeMm={sizeMm}
        customLogoDataUrl={design.customLogoDataUrl}
        bwMode={colorMode === 'bw'}
        onDarkBg={onDarkBg}
      />
    );
  };

  const renderSampleGuideStrip = (subtitleSi?: string) => {
    if (!isSampleGuide) return null;
    return (
      <div
        style={{
          backgroundColor: colorMode === 'color' ? '#FEF3C7' : '#F3F4F6',
          borderTop: `1px solid ${colorMode === 'color' ? '#D97706' : '#374151'}`,
          borderRight: `1px solid ${colorMode === 'color' ? '#D97706' : '#374151'}`,
          borderBottom: `1px solid ${colorMode === 'color' ? '#D97706' : '#374151'}`,
          borderLeft: `1px solid ${colorMode === 'color' ? '#D97706' : '#374151'}`,
          borderRadius: '1.2mm',
          paddingTop: '1.2mm',
          paddingRight: '2.8mm',
          paddingBottom: '1.2mm',
          paddingLeft: '2.8mm',
          marginBottom: '2.4mm',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '3mm',
          fontSize: '7pt',
          color: colorMode === 'color' ? '#92400E' : '#111827',
        }}
      >
        <span style={{ fontWeight: 700 }}>
          ★ නිවැරදිව සම්පූර්ණ කළ ආදර්ශය සහ දළ සටහන (වෙනම මාර්ගෝපදේශය — මුද්‍රණ පිටුවක් නොවේ)
        </span>
        <span style={{ fontFamily: 'monospace', fontWeight: 700, whiteSpace: 'nowrap' }}>
          {subtitleSi || 'SAMPLE + SKETCH'}
        </span>
      </div>
    );
  };

  const renderSampleSketchPanel = (
    tpl: TemplateId,
    compact = false
  ) => {
    if (!isSampleGuide) return null;

    const guideAccent = colorMode === 'color' ? accent : '#111827';
    const guideInk = colorMode === 'color' ? '#1D4ED8' : '#1F2937';
    const guideTint = colorMode === 'color' ? softHeaderBg : '#F9FAFB';
    const punchLabel = `${design.punchPosition} (${design.punchHoleDiameterMm} mm)`;

    const guideContent: Record<
      string,
      {
        sketchTitle: string;
        steps: string[];
        specLine: string;
        renderSvg: () => React.ReactNode;
      }
    > = {
      'book-card': {
        sketchTitle: 'දළ සටහන — කැපීම, පන්ච් කිරීම සහ 1–31 පෙට්ටියේ ගොනු කිරීම',
        specLine: `ප්‍රමාණය: 75 × 125 mm · කඩදාසි: 220 GSM Ivory/Bristol · පන්ච් සිදුර: ${punchLabel} · මුද්‍රණය: Scale 100%`,
        steps: [
          `① ප්‍රවේශ අංකය (${accPrefix}...) සහ DDC වර්ගීකරණ අංකය තොග පොතට අනුකූලව පැහැදිලිව ලියන්න.`,
          '② පොත බැහැර දෙන සෑම විටම නිකුත් දිනය, භාරදෙන දිනය හා පාඨක අංකය/නම සටහන් කරන්න.',
          `③ Cut Marks (+) දිගේ කපා ${design.punchHoleDiameterMm}mm රවුම (○) Punch කර, පොත බැහැර දුන් පසු කාඩ්පත භාරදෙන දිනයේ (1–31) බෙදුමට පිටුපසින් ගොනු කරන්න.`,
          '④ පොත ආපසු ලැබුණු විට භාරගත් දිනය සටහන් කර කාඩ්පත නැවත පොතේ Book Pocket තුළ බහාලන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 120" style={{ width: '100%', height: compact ? '34mm' : '44mm', display: 'block' }}>
            {/* Card Outline with dimensions */}
            <rect x="18" y="14" width="64" height="92" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.6" rx="2" />
            <rect x="22" y="18" width="56" height="16" fill={guideTint} stroke={guideAccent} strokeWidth="0.7" />
            <line x1="24" y1="42" x2="76" y2="42" stroke={guideInk} strokeWidth="1" strokeDasharray="2 1" />
            <line x1="24" y1="50" x2="76" y2="50" stroke={guideInk} strokeWidth="1" />
            <rect x="23" y="56" width="54" height="34" fill="none" stroke="#64748B" strokeWidth="0.8" />
            <line x1="23" y1="66" x2="77" y2="66" stroke="#94A3B8" strokeWidth="0.6" />
            <line x1="23" y1="76" x2="77" y2="76" stroke="#94A3B8" strokeWidth="0.6" />
            <circle cx="50" cy="99" r="3.6" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.2" strokeDasharray="1.5 1" />
            {/* Dimension labels */}
            <text x="50" y="10" textAnchor="middle" fontSize="7.5" fill="#374151" fontWeight="700">75 mm</text>
            <text x="8" y="62" textAnchor="middle" fontSize="7.5" fill="#374151" fontWeight="700" transform="rotate(-90 8 62)">125 mm</text>
            <text x="50" y="115" textAnchor="middle" fontSize="6.5" fill={guideAccent}>○ {design.punchHoleDiameterMm}mm Punch</text>
            {/* Arrow to Tray */}
            <line x1="90" y1="60" x2="128" y2="60" stroke={guideAccent} strokeWidth="1.6" />
            <polygon points="128,56 135,60 128,64" fill={guideAccent} />
            <text x="110" y="53" textAnchor="middle" fontSize="6.5" fill={guideInk} fontWeight="700">බැහැර දුන් පසු</text>
            {/* Punch Tray Sketch */}
            <rect x="142" y="34" width="106" height="68" fill="#F8FAFC" stroke="#334155" strokeWidth="1.4" rx="2" />
            <rect x="150" y="24" width="20" height="12" fill={guideAccent} rx="1.5" />
            <text x="160" y="32" textAnchor="middle" fontSize="6.5" fill="#FFFFFF" fontWeight="700">14</text>
            <rect x="176" y="24" width="20" height="12" fill={guideAccent} rx="1.5" />
            <text x="186" y="32" textAnchor="middle" fontSize="6.5" fill="#FFFFFF" fontWeight="700">15</text>
            <rect x="202" y="24" width="20" height="12" fill={guideAccent} rx="1.5" />
            <text x="212" y="32" textAnchor="middle" fontSize="6.5" fill="#FFFFFF" fontWeight="700">16</text>
            <rect x="226" y="24" width="18" height="12" fill="#111827" rx="1.5" />
            <text x="235" y="32" textAnchor="middle" fontSize="6" fill="#FFFFFF" fontWeight="700">OD</text>
            {/* Rod */}
            <line x1="146" y1="88" x2="244" y2="88" stroke="#475569" strokeWidth="2.2" />
            <circle cx="146" cy="88" r="2.8" fill="#334155" />
            <text x="195" y="58" textAnchor="middle" fontSize="7.2" fill="#1F2937" fontWeight="700">දින 01–31 පන්ච් පෙට්ටිය</text>
            <text x="195" y="70" textAnchor="middle" fontSize="6.2" fill="#475569">භාරදෙන දිනයට පිටුපසින් තබන්න</text>
            <text x="195" y="98" textAnchor="middle" fontSize="6" fill="#475569">පන්ච් කූර (Metal Rod)</text>
          </svg>
        ),
      },
      'book-pocket': {
        sketchTitle: 'දළ සටහන — කැපීම, නැමීම, මැලියම් ගෑම සහ පොතේ ඇලවීම',
        specLine: 'නැමූ ප්‍රමාණය: 88 × 112 mm (75mm කාඩ්පතට ගැලපේ) · කඩදාසි: 180 GSM Manila / Kraft · Scale 100%',
        steps: [
          '① පිටත තද රේඛා (Solid Lines) දිගේ පමණක් කතුරෙන් කපන්න. කඩ ඉරි (Dashed Lines) නොකපන්න.',
          '② වම්, දකුණු සහ පහළ කඩ ඉරි දිගේ අඩිරූලක් තබා පිටුපසට නිවැරදිව නමන්න (Fold Back).',
          '③ ඉරි සහිත (Hatched) තීරු තුනේ පමණක් PVA මැලියම් ස්වල්පයක් ගා පොතේ පිටුපස ඇතුළු කවරයේ අලවන්න.',
          '④ මැලියම් වියළුණු පසු 75 × 125 mm Book Punch Card එක ඉහළ විවරයෙන් ඇතුළත් කරන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 120" style={{ width: '100%', height: '42mm', display: 'block' }}>
            {/* Step 1: Flat Fold Pattern */}
            <rect x="10" y="18" width="12" height="66" fill="#E2E8F0" stroke="#334155" strokeWidth="1" />
            <rect x="22" y="18" width="52" height="66" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.2" strokeDasharray="3 2" />
            <rect x="74" y="18" width="12" height="66" fill="#E2E8F0" stroke="#334155" strokeWidth="1" />
            <rect x="22" y="84" width="52" height="12" fill="#E2E8F0" stroke="#334155" strokeWidth="1" />
            <text x="48" y="48" textAnchor="middle" fontSize="6.5" fill={guideAccent} fontWeight="700">88 × 112 mm</text>
            <text x="48" y="59" textAnchor="middle" fontSize="6" fill="#475569">කඩ ඉරි නමන්න</text>
            <text x="48" y="110" textAnchor="middle" fontSize="6.5" fill="#1F2937" fontWeight="700">1. කපා නමන්න</text>
            {/* Arrow 1 */}
            <line x1="92" y1="54" x2="108" y2="54" stroke={guideAccent} strokeWidth="1.4" />
            <polygon points="108,51 114,54 108,57" fill={guideAccent} />
            {/* Step 2: Back Cover Mounting + Card Slide-in */}
            <rect x="122" y="18" width="126" height="80" fill="#F8FAFC" stroke="#334155" strokeWidth="1.3" rx="2" />
            <line x1="185" y1="18" x2="185" y2="98" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
            <text x="153" y="32" textAnchor="middle" fontSize="6.2" fill="#64748B">අවසන් පිටුව</text>
            <text x="153" y="42" textAnchor="middle" fontSize="5.8" fill="#64748B">(Date Due Slip)</text>
            {/* Book Card sliding into pocket on inside back cover */}
            <rect x="200" y="24" width="32" height="44" fill="#EFF6FF" stroke={guideInk} strokeWidth="1.1" />
            <text x="216" y="38" textAnchor="middle" fontSize="5.5" fill={guideInk} fontWeight="700">Book Card</text>
            <rect x="195" y="45" width="42" height="46" fill={guideTint} stroke={guideAccent} strokeWidth="1.4" />
            <text x="216" y="68" textAnchor="middle" fontSize="6" fill={guideAccent} fontWeight="700">පොත් සාක්කුව</text>
            <text x="216" y="78" textAnchor="middle" fontSize="5.4" fill="#475569">පිටුපස කවරයේ</text>
            <text x="185" y="110" textAnchor="middle" fontSize="6.5" fill="#1F2937" fontWeight="700">2. පිටුපස ඇතුළු කවරයේ අලවා කාඩ්පත දමන්න</text>
          </svg>
        ),
      },
      'reader-card': {
        sketchTitle: 'දළ සටහන — පාඨක කාඩ්පත සැකසීම සහ ඡායාරූපය/සිදුර',
        specLine: `ප්‍රමාණය: 90 × 125 mm · කඩදාසි: 250 GSM Bristol · පන්ච් සිදුර: ${punchLabel} · වරකට පොත් ${design.maxBooksPerReader}`,
        steps: [
          `① සෑම සිසුවෙකුටම/ගුරුවරයෙකුටම අනන්‍ය පාඨක අංකයක් (${readerPrefix}...) ලබා දී නම, ශ්‍රේණිය හා වලංගු කාලය පුරවන්න.`,
          '② ඡායාරූප කොටුවේ (17×21 mm) කුඩා ඡායාරූපයක් අලවා පාසල් මුද්‍රාව තබන්න.',
          '③ පාඨකයාගේ සහ පුස්තකාලයාධිපතිගේ අත්සන් යොදා කාඩ්පත වලංගු කරන්න.',
          '④ පොතක් ලබාදෙන සෑම විටම ප්‍රවේශ අංකය, දිනය සහ අත්සන පහළ වගුවේ සටහන් කරන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 120" style={{ width: '100%', height: '44mm', display: 'block' }}>
            <rect x="24" y="12" width="84" height="96" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.6" rx="2" />
            <rect x="28" y="16" width="76" height="16" fill={guideTint} stroke={guideAccent} strokeWidth="0.7" />
            <line x1="30" y1="40" x2="72" y2="40" stroke={guideInk} strokeWidth="1.2" />
            <line x1="30" y1="48" x2="72" y2="48" stroke={guideInk} strokeWidth="1" />
            <line x1="30" y1="56" x2="68" y2="56" stroke={guideInk} strokeWidth="1" />
            {/* Photo Box */}
            <rect x="78" y="36" width="22" height="26" fill="#F1F5F9" stroke="#64748B" strokeWidth="0.9" strokeDasharray="2 1" />
            <text x="89" y="51" textAnchor="middle" fontSize="5.5" fill="#475569">Photo</text>
            {/* Table */}
            <rect x="30" y="68" width="72" height="24" fill="none" stroke="#64748B" strokeWidth="0.8" />
            <line x1="30" y1="76" x2="102" y2="76" stroke="#94A3B8" strokeWidth="0.6" />
            <line x1="30" y1="84" x2="102" y2="84" stroke="#94A3B8" strokeWidth="0.6" />
            <circle cx="66" cy="100" r="3.4" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.2" strokeDasharray="1.5 1" />
            {/* Callout arrows */}
            <line x1="100" y1="48" x2="132" y2="34" stroke={guideAccent} strokeWidth="1" />
            <text x="136" y="36" fontSize="7" fill="#1F2937" fontWeight="700">① ඡායාරූපය (17×21mm)</text>
            <line x1="102" y1="78" x2="132" y2="64" stroke={guideAccent} strokeWidth="1" />
            <text x="136" y="66" fontSize="7" fill="#1F2937" fontWeight="700">② බැහැර ගැනීම් සටහන්</text>
            <line x1="72" y1="100" x2="132" y2="96" stroke={guideAccent} strokeWidth="1" />
            <text x="136" y="98" fontSize="7" fill={guideAccent} fontWeight="700">③ {design.punchHoleDiameterMm}mm පන්ච් සිදුර</text>
            <text x="66" y="9" textAnchor="middle" fontSize="7.2" fill="#374151" fontWeight="700">90 mm</text>
            <text x="14" y="60" textAnchor="middle" fontSize="7.2" fill="#374151" fontWeight="700" transform="rotate(-90 14 60)">125 mm</text>
          </svg>
        ),
      },
      'date-due-slip': {
        sketchTitle: 'දළ සටහන — ඉහළ තීරුව පමණක් මැලියම් ගා අවසන් පිටුවේ ඇලවීම',
        specLine: `ප්‍රමාණය: 75 × 125 mm · කඩදාසි: 80 GSM A4 · ඉහළ මැලියම් තීරුව: 8.5 mm · බැහැර දෙන කාලය: දින ${loanDays}`,
        steps: [
          '① Cut Marks (+) දිගේ 75 × 125 mm පත්‍රිකා 4කට කපාගන්න.',
          '② ඉහළ ඉරි සහිත (Hatched) 8.5 mm තීරුවේ පමණක් මැලියම් ගාන්න (මුළු පත්‍රිකාව පුරා මැලියම් නොගාන්න).',
          '③ පොතේ පිටුපස කවරයට පෙර ඇති අවසාන නිදහස් පිටුවේ ඉහළින් අලවන්න.',
          `④ පොත නිකුත් කරන සෑම දිනකම නිකුත් කළ දිනය සහ දින ${loanDays}කට පසු භාරදිය යුතු දිනය සටහන් කරන්න.`,
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 120" style={{ width: '100%', height: '44mm', display: 'block' }}>
            {/* Open Book */}
            <rect x="20" y="16" width="128" height="86" fill="#FFFFFF" stroke="#334155" strokeWidth="1.4" rx="2" />
            <line x1="84" y1="16" x2="84" y2="102" stroke="#64748B" strokeWidth="1.2" />
            {/* Slip pasted on left flyleaf */}
            <rect x="34" y="24" width="38" height="66" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.2" />
            <rect x="34" y="24" width="38" height="9" fill="#FDE68A" stroke={guideAccent} strokeWidth="0.8" strokeDasharray="2 1" />
            <line x1="38" y1="42" x2="68" y2="42" stroke={guideInk} strokeWidth="1" />
            <line x1="38" y1="50" x2="68" y2="50" stroke={guideInk} strokeWidth="1" />
            <line x1="38" y1="58" x2="68" y2="58" stroke="#CBD5E1" strokeWidth="0.8" />
            {/* Book pocket on opposite cover */}
            <rect x="96" y="42" width="40" height="48" fill={guideTint} stroke="#64748B" strokeWidth="1" />
            <text x="116" y="68" textAnchor="middle" fontSize="6" fill="#475569">Book Pocket</text>
            {/* Labels */}
            <line x1="72" y1="28" x2="160" y2="28" stroke="#D97706" strokeWidth="1.1" />
            <text x="164" y="31" fontSize="6.8" fill="#92400E" fontWeight="700">① ඉහළ 8.5mm පමණක් මැලියම්</text>
            <line x1="72" y1="56" x2="160" y2="56" stroke={guideAccent} strokeWidth="1.1" />
            <text x="164" y="59" fontSize="6.8" fill="#1F2937" fontWeight="700">② අවසන් නිදහස් පිටුවේ අලවන්න</text>
            <text x="164" y="76" fontSize="6.5" fill={guideInk}>③ නිකුත් දිනය → +{loanDays} දින</text>
            <text x="84" y="113" textAnchor="middle" fontSize="6.5" fill="#475569">වම් පස: Date Due Slip · දකුණු පස: පිටුපස කවරයේ Book Pocket</text>
          </svg>
        ),
      },
      'punch-guide-cards': {
        sketchTitle: 'දළ සටහන — දින 01–31 + ප්‍රමාද (OD) පන්ච් පෙට්ටි සැකසුම',
        specLine: `ප්‍රමාණය: 75 × 135 mm (ඉහළ 14mm ටැබ්) · 250 GSM වර්ණ කාඩ්බෝඩ් · දින 1–31 සඳහා පිටු 8 · සිදුර: ${punchLabel}`,
        steps: [
          '① දින 01 සිට 31 සහ ප්‍රමාද (OD) බෙදුම සඳහා මුද්‍රණ පිටු 8 වර්ණවත් 250 GSM බ්‍රිස්ටල් කාඩ්බෝඩ් මත මුද්‍රණය කරන්න.',
          '② ඉහළ දින ටැබ් කොටස (14 mm) වේගයෙන් නොකැඩෙන පරිදි විනිවිද පෙනෙන Cellotape ආවරණය කරන්න.',
          `③ පහළ මැද ${design.punchHoleDiameterMm} mm සිදුර (○) Punch කර පන්ච් කූරු පෙට්ටියේ 01 සිට 31 පිළිවෙළට තබන්න.`,
          '④ සෑම දිනකම නියමිත දිනය පසු වූ Book Cards ඉදිරියේ ඇති "OD (ප්‍රමාද)" බෙදුමට මාරු කරන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 120" style={{ width: '100%', height: '42mm', display: 'block' }}>
            {/* 3D Tray Side/Front Schematic */}
            <rect x="20" y="34" width="220" height="68" fill="#F8FAFC" stroke="#334155" strokeWidth="1.5" rx="3" />
            {[
              { x: 30, label: '01', bg: guideAccent },
              { x: 64, label: '02', bg: guideAccent },
              { x: 98, label: '...', bg: '#64748B' },
              { x: 132, label: '14', bg: guideAccent },
              { x: 166, label: '31', bg: guideAccent },
              { x: 202, label: 'OD', bg: '#111827' },
            ].map((t, i) => (
              <g key={i}>
                <rect x={t.x} y="20" width="26" height="16" fill={t.bg} rx="2" />
                <text x={t.x + 13} y="31" textAnchor="middle" fontSize="7.5" fill="#FFFFFF" fontWeight="700">{t.label}</text>
                <rect x={t.x - 2} y="36" width="30" height="54" fill="#FFFFFF" stroke={t.bg} strokeWidth="1" opacity="0.85" />
              </g>
            ))}
            {/* Book Card behind Day 14 */}
            <rect x="140" y="42" width="22" height="44" fill="#DBEAFE" stroke={guideInk} strokeWidth="1.2" />
            <text x="151" y="66" textAnchor="middle" fontSize="5.5" fill={guideInk} fontWeight="700">Card</text>
            {/* Punch rod */}
            <line x1="24" y1="84" x2="236" y2="84" stroke="#334155" strokeWidth="2.4" />
            <text x="130" y="114" textAnchor="middle" fontSize="6.8" fill="#1F2937" fontWeight="700">
              75 × 135 mm දින බෙදුම් 75 × 125 mm පොත් කාඩ්පතට වඩා 10 mm ඉහළින් පැහැදිලිව පෙනේ
            </text>
          </svg>
        ),
      },
      'book-label': {
        sketchTitle: 'දළ සටහන — පොතේ කොඳු පිටේ 25 mm උසින් DDC ලේබලය ඇලවීම',
        specLine: `ප්‍රමාණය: 38 × 25 mm (A4 පිටුවකට 45) · A4 ස්ටිකර් කඩදාසි / 80 GSM · උපසර්ගය: ${accPrefix}`,
        steps: [
          '① ඉහළ පේළියේ පොතේ DDC විෂය වර්ගීකරණ අංකය (උදා: 891.483, 500) තද අකුරින් සටහන් කරන්න.',
          `② පහළ පේළියේ පොතේ අනන්‍ය ප්‍රවේශ අංකය (${accPrefix}0142) ලියන්න.`,
          '③ සෑම පොතකම කොඳු පිටේ පහළ දාරයේ සිට හරියටම 25 mm ඉහළින් සමාන මට්ටමකට අලවන්න.',
          '④ අකුරු මැකීම හා ගැලවීම වැළැක්වීමට විනිවිද පෙනෙන Cellotape පටියකින් ලේබලය ආවරණය කරන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 120" style={{ width: '100%', height: '48mm', display: 'block' }}>
            {/* Book Standing showing Spine */}
            <rect x="28" y="10" width="38" height="100" fill={guideTint} stroke={guideAccent} strokeWidth="1.6" rx="2" />
            <rect x="66" y="12" width="52" height="96" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
            <text x="92" y="48" textAnchor="middle" fontSize="7" fill="#334155" fontWeight="700">මඩොල් දූව</text>
            <text x="92" y="60" textAnchor="middle" fontSize="6" fill="#64748B">පොත් කවරය</text>
            {/* Spine label at 25mm from bottom */}
            <rect x="31" y="66" width="32" height="22" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.2" />
            <rect x="31" y="66" width="32" height="5" fill={guideAccent} />
            <text x="47" y="79" textAnchor="middle" fontSize="6.5" fill={guideInk} fontWeight="700">891.483</text>
            <text x="47" y="86" textAnchor="middle" fontSize="5.2" fill="#1F2937">{accPrefix}0142</text>
            {/* 25mm measurement arrow */}
            <line x1="16" y1="88" x2="16" y2="110" stroke="#DC2626" strokeWidth="1.2" />
            <line x1="12" y1="88" x2="24" y2="88" stroke="#DC2626" strokeWidth="0.9" />
            <line x1="12" y1="110" x2="24" y2="110" stroke="#DC2626" strokeWidth="0.9" />
            <text x="12" y="102" textAnchor="end" fontSize="6.5" fill="#DC2626" fontWeight="700">25mm</text>
            {/* Enlarged Label Callout */}
            <rect x="148" y="22" width="96" height="62" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.5" rx="2" />
            <rect x="148" y="22" width="96" height="14" fill={guideTint} stroke={guideAccent} strokeWidth="0.8" />
            <text x="196" y="31.5" textAnchor="middle" fontSize="6.5" fill={guideAccent} fontWeight="700">පාසලේ නම (38 × 25 mm)</text>
            <text x="196" y="54" textAnchor="middle" fontSize="12" fill={guideInk} fontWeight="700" fontFamily="monospace">891.483</text>
            <line x1="154" y1="62" x2="238" y2="62" stroke="#94A3B8" strokeWidth="0.7" strokeDasharray="2 1" />
            <text x="196" y="75" textAnchor="middle" fontSize="9" fill="#111827" fontFamily="monospace" fontWeight="600">{accPrefix}0142</text>
            <text x="196" y="99" textAnchor="middle" fontSize="6.6" fill="#374151">Cellotape ආවරණය යොදන්න</text>
          </svg>
        ),
      },
      'overdue-notice': {
        sketchTitle: 'දළ සටහන — ප්‍රමාද පොත් හඳුනාගෙන දැනුම්දීම යැවීමේ ක්‍රියාවලිය',
        specLine: 'ප්‍රමාණය: A5 භාග පත්‍රිකා 2 (A4 පිටුවක) · 80 GSM A4 · පන්ති භාර ගුරුවරයා හරහා ලබාදෙන්න',
        steps: [
          '① පන්ච් කාඩ් පෙට්ටියේ නියමිත දිනය පසු වී "OD (ප්‍රමාද)" කොටසට ගිය Book Cards තෝරාගන්න.',
          '② A4 පිටුව මැද කැපුම් රේඛාවෙන් දෙකට කපා පළමු / දෙවන / අවසන් නිවේදනය ලකුණු (✓) කරන්න.',
          '③ පාඨක විස්තර, පොතේ නම, ප්‍රවේශ අංකය සහ ප්‍රමාද දින ගණන නිවැරදිව පුරවන්න.',
          '④ පන්ති භාර ගුරුවරයාගේ අත්සන සහිතව සිසුවාට භාර දී දින 3ක් ඇතුළත පොත නැවත ගෙන්වාගන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 112" style={{ width: '100%', height: '40mm', display: 'block' }}>
            {[
              { x: 8, title: '1. OD බෙදුම', sub: 'ප්‍රමාද කාඩ්පත්' },
              { x: 94, title: '2. දැනුම්දීම', sub: 'පන්ති ගුරු හරහා' },
              { x: 180, title: '3. පොත භාරදීම', sub: 'දින 3ක් ඇතුළත' },
            ].map((b, idx) => (
              <g key={idx}>
                <rect x={b.x} y="24" width="72" height="58" fill={idx === 1 ? guideTint : '#FFFFFF'} stroke={guideAccent} strokeWidth="1.4" rx="3" />
                <text x={b.x + 36} y="48" textAnchor="middle" fontSize="7.4" fill={guideAccent} fontWeight="700">{b.title}</text>
                <text x={b.x + 36} y="62" textAnchor="middle" fontSize="6.4" fill="#475569">{b.sub}</text>
                {idx < 2 && (
                  <>
                    <line x1={b.x + 73} y1="53" x2={b.x + 88} y2="53" stroke={guideAccent} strokeWidth="1.4" />
                    <polygon points={`${b.x + 88},49 ${b.x + 93},53 ${b.x + 88},57`} fill={guideAccent} />
                  </>
                )}
              </g>
            ))}
            <text x="130" y="100" textAnchor="middle" fontSize="6.6" fill="#374151">
              මුද්‍රිත A4 පිටුව මැදින් (✂) කපා පත්‍රිකා 2ක් ලබාගන්න
            </text>
          </svg>
        ),
      },
      'accession-register': {
        sketchTitle: 'දළ සටහන — තොග පොත බැඳීම (15mm) සහ නව පොත් සැකසුම් පිළිවෙළ',
        specLine: '100 GSM A4 ලෙජර් · වම් පස 15 mm බැඳුම් ඉඩ · ප්‍රවේශ අංක කිසිවිටෙක නැවත භාවිත නොකරන්න',
        steps: [
          `① ලැබෙන සෑම පොතකටම අනුක්‍රමික අනන්‍ය ප්‍රවේශ අංකයක් (${accPrefix}0001, 0002...) ලබාදෙන්න.`,
          '② කර්තෘ, පොතේ නම, ප්‍රකාශක, බිල්/පරිත්‍යාග මූලාශ්‍රය, මිල සහ DDC අංකය සම්පූර්ණ කරන්න.',
          '③ වම් පස 15 mm බැඳුම් ඉඩ තබා පිටු 100–200 ස්ථිර ලෙජර් පොතක් ලෙස බඳින්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 92" style={{ width: '100%', height: '30mm', display: 'block' }}>
            <rect x="8" y="12" width="54" height="64" fill="#FFFFFF" stroke={guideAccent} strokeWidth="1.3" rx="2" />
            <rect x="8" y="12" width="10" height="64" fill="#E2E8F0" stroke="#64748B" strokeWidth="0.8" />
            <text x="39" y="38" textAnchor="middle" fontSize="6.6" fill={guideAccent} fontWeight="700">15mm බැඳුම</text>
            <text x="39" y="50" textAnchor="middle" fontSize="5.8" fill="#475569">තොග පොත</text>
            <line x1="64" y1="44" x2="82" y2="44" stroke={guideAccent} strokeWidth="1.3" />
            <polygon points="82,40 88,44 82,48" fill={guideAccent} />
            <rect x="90" y="16" width="72" height="56" fill={guideTint} stroke={guideAccent} strokeWidth="1.2" rx="2" />
            <text x="126" y="37" textAnchor="middle" fontSize="6.8" fill={guideInk} fontWeight="700">{accPrefix}0001</text>
            <text x="126" y="50" textAnchor="middle" fontSize="6" fill="#374151">ස්ථිර අංකය</text>
            <line x1="164" y1="44" x2="180" y2="44" stroke={guideAccent} strokeWidth="1.3" />
            <polygon points="180,40 186,44 180,48" fill={guideAccent} />
            <rect x="188" y="12" width="66" height="64" fill="#FFFFFF" stroke="#334155" strokeWidth="1.2" rx="2" />
            <text x="221" y="30" textAnchor="middle" fontSize="6.2" fill={guideAccent} fontWeight="700">පොතට යොදන්න:</text>
            <text x="221" y="43" textAnchor="middle" fontSize="5.8" fill="#374151">• කොඳු ලේබලය</text>
            <text x="221" y="54" textAnchor="middle" fontSize="5.8" fill="#374151">• Book Card</text>
            <text x="221" y="65" textAnchor="middle" fontSize="5.8" fill="#374151">• Book Pocket</text>
          </svg>
        ),
      },
      'issue-register': {
        sketchTitle: 'දළ සටහන — පොතක් බැහැර දීමේ පන්ච් කාඩ් සංසරණ පියවර',
        specLine: `100 GSM A4 · වම් පස 15 mm බැඳුම් ඉඩ · බැහැර දීමේ කාලය: දින ${loanDays} · වරකට පොත් ${design.maxBooksPerReader}`,
        steps: [
          '① පොතේ Book Pocket වෙතින් Book Card එක පිටතට ගෙන නිකුත් දිනය, භාරදෙන දිනය හා පාඨක අංකය ලියන්න.',
          '② මෙම බැහැර දීමේ ලේඛනයේ පේළියක් සම්පූර්ණ කර පාඨකයාගේ අත්සන ලබාගන්න.',
          '③ Date Due Slip හි භාරදෙන දිනය සටහන් කර, Book Card එක පන්ච් පෙට්ටියේ භාරදෙන දිනයට පිටුපසින් ගොනු කරන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 92" style={{ width: '100%', height: '30mm', display: 'block' }}>
            {[
              { x: 6, t: '1. පොත් සාක්කුව', s: 'Card ඉවතට ගන්න' },
              { x: 92, t: '2. Issue ලේඛනය', s: 'දිනය + අත්සන' },
              { x: 178, t: '3. 1–31 පෙට්ටිය', s: 'Due දිනයේ තබන්න' },
            ].map((item, idx) => (
              <g key={idx}>
                <rect x={item.x} y="16" width="74" height="58" fill={idx === 1 ? guideTint : '#FFFFFF'} stroke={guideAccent} strokeWidth="1.3" rx="2.5" />
                <text x={item.x + 37} y="38" textAnchor="middle" fontSize="6.6" fill={guideAccent} fontWeight="700">{item.t}</text>
                <text x={item.x + 37} y="54" textAnchor="middle" fontSize="6" fill="#475569">{item.s}</text>
                {idx < 2 && (
                  <>
                    <line x1={item.x + 75} y1="45" x2={item.x + 86} y2="45" stroke={guideAccent} strokeWidth="1.3" />
                    <polygon points={`${item.x + 86},41 ${item.x + 91},45 ${item.x + 86},49`} fill={guideAccent} />
                  </>
                )}
              </g>
            ))}
          </svg>
        ),
      },
      'return-register': {
        sketchTitle: 'දළ සටහන — පොතක් නැවත භාරගැනීමේ සහ රාක්කගත කිරීමේ පියවර',
        specLine: '100 GSM A4 · වම් පස 15 mm බැඳුම් ඉඩ · පොතේ තත්ත්වය සහ ප්‍රමාද දින සටහන් කරන්න',
        steps: [
          '① Date Due Slip හි දිනය බලා පන්ච් පෙට්ටියේ එම දිනයට පිටුපසින් ඇති Book Card එක සොයාගන්න.',
          '② පොතේ පිටු හා කවරය පරීක්ෂා කර මෙම ලේඛනයේ භාරගත් දිනය, තත්ත්වය/ප්‍රමාදය සහ පුස්තකාලයාධිපති අත්සන යොදන්න.',
          '③ Book Card එකේ භාරගත් දිනය ලියා එය නැවත Book Pocket තුළ බහා පොත DDC රාක්කයේ තබන්න.',
        ],
        renderSvg: () => (
          <svg viewBox="0 0 260 92" style={{ width: '100%', height: '30mm', display: 'block' }}>
            {[
              { x: 6, t: '1. 1–31 පෙට්ටිය', s: 'Book Card ගන්න' },
              { x: 92, t: '2. Return ලේඛනය', s: 'තත්ත්වය + අත්සන' },
              { x: 178, t: '3. Book Pocket', s: 'කාඩ්පත දමා රාක්කයට' },
            ].map((item, idx) => (
              <g key={idx}>
                <rect x={item.x} y="16" width="74" height="58" fill={idx === 1 ? guideTint : '#FFFFFF'} stroke={guideAccent} strokeWidth="1.3" rx="2.5" />
                <text x={item.x + 37} y="38" textAnchor="middle" fontSize="6.6" fill={guideAccent} fontWeight="700">{item.t}</text>
                <text x={item.x + 37} y="54" textAnchor="middle" fontSize="6" fill="#475569">{item.s}</text>
                {idx < 2 && (
                  <>
                    <line x1={item.x + 75} y1="45" x2={item.x + 86} y2="45" stroke={guideAccent} strokeWidth="1.3" />
                    <polygon points={`${item.x + 86},41 ${item.x + 91},45 ${item.x + 86},49`} fill={guideAccent} />
                  </>
                )}
              </g>
            ))}
          </svg>
        ),
      },
    };

    const cfg = guideContent[tpl];
    if (!cfg) return null;

    return (
      <div
        style={{
          marginTop: compact ? '4mm' : '6mm',
          borderTop: `1.4px solid ${guideAccent}`,
          borderRight: `1.4px solid ${guideAccent}`,
          borderBottom: `1.4px solid ${guideAccent}`,
          borderLeft: `1.4px solid ${guideAccent}`,
          borderRadius: '2mm',
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            backgroundColor: guideTint,
            borderBottom: `1px solid ${guideAccent}`,
            paddingTop: '1.6mm',
            paddingRight: '3mm',
            paddingBottom: '1.6mm',
            paddingLeft: '3mm',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '2mm',
          }}
        >
          <span style={{ fontSize: '8pt', fontWeight: 700, color: guideAccent }}>
            {cfg.sketchTitle}
          </span>
          <span style={{ fontSize: '6.4pt', fontFamily: 'monospace', color: '#475569', fontWeight: 600 }}>
            SKETCH &amp; FILLING GUIDE
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '46% 54%',
            gap: '3.5mm',
            paddingTop: compact ? '2.5mm' : '3.5mm',
            paddingRight: '3.5mm',
            paddingBottom: compact ? '2.5mm' : '3.5mm',
            paddingLeft: '3.5mm',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: '#F8FAFC',
              borderTop: '0.8px solid #CBD5E1',
              borderRight: '0.8px solid #CBD5E1',
              borderBottom: '0.8px solid #CBD5E1',
              borderLeft: '0.8px solid #CBD5E1',
              borderRadius: '1.5mm',
              paddingTop: '1.5mm',
              paddingRight: '1.5mm',
              paddingBottom: '1.5mm',
              paddingLeft: '1.5mm',
            }}
          >
            {cfg.renderSvg()}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '1.3mm' : '1.9mm' }}>
            <div style={{ fontSize: '7.4pt', fontWeight: 700, color: '#111827' }}>
              නිවැරදිව සම්පූර්ණ කිරීමේ සහ සැකසීමේ පියවර:
            </div>
            {cfg.steps.map((st, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: compact ? '6.7pt' : '7.1pt',
                  lineHeight: 1.42,
                  color: '#1F2937',
                }}
              >
                {st}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#F8FAFC',
            borderTop: '0.8px dashed #CBD5E1',
            paddingTop: '1.4mm',
            paddingRight: '3mm',
            paddingBottom: '1.4mm',
            paddingLeft: '3mm',
            fontSize: '6.6pt',
            color: '#334155',
            display: 'flex',
            justifyContent: 'space-between',
            gap: '2mm',
          }}
        >
          <span>{cfg.specLine}</span>
          <span style={{ fontWeight: 700, color: guideInk, whiteSpace: 'nowrap' }}>
            නිල් අකුරු = අතින් පිරවිය යුතු උදාහරණ
          </span>
        </div>
      </div>
    );
  };

  const accPrefix = design.accPrefix || 'ACC-';
  const readerPrefix = design.readerPrefix || 'RD-';
  const loanDays = design.loanDays || 14;
  const accPlaceholder = `${accPrefix}_______`;
  const readerPlaceholder = `${readerPrefix}________`;
  const derivedRuleSi =
    design.customCardRuleSi.trim() ||
    `වරකට පොත් ${design.maxBooksPerReader}ක් දින ${loanDays}කට · කාඩ්පත වෙනත් අයට නොදෙන්න · නියමිත දිනට පොත් භාරදෙන්න.`;

  const sampleBooksList: LibraryBook[] = [
    { id: 's1', accessionNo: `${accPrefix}0142`, classificationNo: '891.483', title: 'මඩොල් දූව', author: 'මාර්ටින් වික්‍රමසිංහ', category: 'සිංහල නවකතා', shelfNo: 'S-04' },
    { id: 's2', accessionNo: `${accPrefix}0215`, classificationNo: '500', title: 'සාමාන්‍ය විද්‍යාව — 10 ශ්‍රේණිය', author: 'අධ්‍යාපන ප්‍රකාශන දෙපාර්තමේන්තුව', category: 'විද්‍යාව', shelfNo: 'S-02' },
    { id: 's3', accessionNo: `${accPrefix}0309`, classificationNo: '954.93', title: 'ශ්‍රී ලංකා ඉතිහාසය', author: 'මහාචාර්ය සෙනරත් පරණවිතාන', category: 'ඉතිහාසය', shelfNo: 'S-05' },
    { id: 's4', accessionNo: `${accPrefix}0418`, classificationNo: '510', title: 'ගණිත ගැටලු විසඳුම් අත්පොත', author: 'කේ. ඒ. ජයතිලක', category: 'ගණිතය', shelfNo: 'S-03' },
  ];

  const sampleReadersList: LibraryReader[] = [
    { id: 'r1', readerIdCode: `${readerPrefix}0108`, fullName: 'කසුන් චාමර බණ්ඩාර', roleType: 'student', grade: '10 ශ්‍රේණිය', className: 'A', validUntil: '2026-12-31' },
    { id: 'r2', readerIdCode: `${readerPrefix}0145`, fullName: 'නිමේෂා සෙව්වන්දි', roleType: 'student', grade: '09 ශ්‍රේණිය', className: 'B', validUntil: '2026-12-31' },
    { id: 'r3', readerIdCode: `${readerPrefix}0212`, fullName: 'කවිඳු දිල්ෂාන් පෙරේරා', roleType: 'student', grade: '11 ශ්‍රේණිය', className: 'C', validUntil: '2026-12-31' },
    { id: 'r4', readerIdCode: `${readerPrefix}T014`, fullName: 'ඩබ්. එම්. කමලා කුමාරි', roleType: 'teacher', grade: 'ගුරු මණ්ඩලය', className: 'විද්‍යා', validUntil: '2026-12-31' },
  ];

  const sampleDue1 = addSampleDays('2026-01-12', loanDays);
  const sampleDue2 = addSampleDays('2026-02-02', loanDays);
  const sampleDue3 = addSampleDays('2026-02-20', loanDays);

  const sheetWidth = paperSize === 'a3' ? '297mm' : '210mm';
  const sheetHeight = paperSize === 'a3' ? '420mm' : '297mm';

  const sheetBaseStyle: React.CSSProperties = {
    width: sheetWidth,
    height: sheetHeight,
    backgroundColor: '#FFFFFF',
    color: '#111827',
    fontFamily: "'Noto Sans Sinhala', 'Plus Jakarta Sans', sans-serif",
    boxSizing: 'border-box',
    position: 'relative',
    overflow: 'hidden',
  };

  // PC-01: BOOK PUNCH CARD (75 x 125 mm, 4 per A4)
  if (templateId === 'book-card') {
    const slots = (isSampleGuide ? [0, 1] : [0, 1, 2, 3]).map((idx) =>
      isSampleGuide ? sampleBooksList[idx] : prefillData ? books[pageIndex * 4 + idx] : undefined
    );
    const sampleBookCardRows = [
      { issue: '2026-01-12', due: sampleDue1, reader: `${readerPrefix}0108 · කසුන් (10-A)`, ret: addSampleDays('2026-01-12', Math.max(1, loanDays - 2)) },
      { issue: '2026-02-02', due: sampleDue2, reader: `${readerPrefix}0145 · නිමේෂා (9-B)`, ret: sampleDue2 },
      { issue: '2026-02-20', due: sampleDue3, reader: `${readerPrefix}0212 · කවිඳු (11-C)`, ret: 'බැහැර දී ඇත' },
    ];
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '9mm 14mm' : '12mm 14mm' }}>
        {renderSampleGuideStrip('PC-01 ආදර්ශය + දළ සටහන')}
        <div style={{ fontSize: '7.2pt', color: '#6B7280', marginBottom: isSampleGuide ? '3mm' : '4mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>PC-01 BOOK PUNCH CARD — 75 × 125 mm (220 GSM) · Punch: {design.punchPosition} ({design.punchHoleDiameterMm}mm)</span>
          <span>{schoolProfile.schoolName}</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 75mm)',
            gridTemplateRows: isSampleGuide ? '125mm' : 'repeat(2, 125mm)',
            gap: isSampleGuide ? '5mm 18mm' : '8mm 18mm',
            justifyContent: 'center',
          }}
        >
          {slots.map((bk, i) => (
            <div
              key={i}
              style={{
                width: '75mm',
                height: '125mm',
                ...cardFrameStyle,
                padding: `${reserveTopPunch ? '8.5mm' : '3mm'} 3mm 2.8mm ${reserveSidePunch ? '8.5mm' : '3mm'}`,
                boxSizing: 'border-box',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CutMarks visible={showCutMarks} />
              {effectiveShowPunch && design.punchPosition !== 'bottom-center' && (
                <PunchHoleGuide
                  visible={effectiveShowPunch}
                  position={design.punchPosition}
                  diameterMm={design.punchHoleDiameterMm}
                />
              )}

              <div
                style={{
                  ...headerTheme.box,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2mm',
                  marginBottom: '1.8mm',
                  paddingLeft:
                    effectiveShowPunch && design.punchPosition === 'top-left'
                      ? '6.5mm'
                      : headerTheme.box.paddingLeft,
                }}
              >
                {renderEmblem(design.emblemStyle === 'custom' ? 8.2 : 7.0, 'card', headerTheme.onDark)}
                <div style={{ textAlign: shouldShowEmblemAt('card') ? 'left' : 'center', minWidth: 0 }}>
                  <div style={{ fontSize: '8pt', fontWeight: 700, color: headerTheme.titleColor, lineHeight: 1.2 }}>
                    {schoolProfile.schoolName}
                  </div>
                  {design.schoolMotto && (
                    <div style={{ fontSize: '5.8pt', color: headerTheme.subColor, fontStyle: 'italic', lineHeight: 1.2 }}>
                      “{design.schoolMotto}”
                    </div>
                  )}
                  <div style={{ fontSize: '6.8pt', fontWeight: 700, marginTop: '0.3mm', color: headerTheme.subTitleColor }}>
                    {bi('පොත් පන්ච් කාඩ්පත', 'BOOK PUNCH CARD')}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '7.1pt', lineHeight: 1.45, marginBottom: '1.6mm' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `0.5px dotted ${borderLight}`, paddingBottom: '0.6mm' }}>
                  <span>
                    {isSiOnly ? 'ප්‍රවේශ අංකය' : 'Acc No'}:{' '}
                    <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                      {bk?.accessionNo || accPlaceholder}
                    </strong>
                  </span>
                  <span>
                    {isSiOnly ? 'වර්ගීකරණ' : 'Class'}:{' '}
                    <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                      {bk?.classificationNo || '_______'}
                    </strong>
                  </span>
                </div>
                <div style={{ borderBottom: `0.5px dotted ${borderLight}`, padding: '0.7mm 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {bi('පොත', 'Title')}:{' '}
                  <strong style={isSampleGuide ? sampleInk : undefined}>
                    {bk?.title || '___________________________'}
                  </strong>
                </div>
                <div style={{ borderBottom: `0.5px dotted ${borderLight}`, padding: '0.7mm 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {bi('කර්තෘ', 'Author')}:{' '}
                  <strong style={isSampleGuide ? sampleInk : undefined}>
                    {bk?.author || '__________________________'}
                  </strong>
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '6.2pt', flex: 1 }}>
                <thead>
                  <tr style={{ backgroundColor: softHeaderBg }}>
                    <th style={{ border: `0.7px solid ${borderDark}`, padding: '0.7mm 0.5mm', width: '20%' }}>
                      නිකුත් දිනය{!isSiOnly && <><br />Issue</>}
                    </th>
                    <th style={{ border: `0.7px solid ${borderDark}`, padding: '0.7mm 0.5mm', width: '20%' }}>
                      භාරදෙන දිනය{!isSiOnly && <><br />Due</>}
                    </th>
                    <th style={{ border: `0.7px solid ${borderDark}`, padding: '0.7mm 0.5mm', width: '40%' }}>
                      පාඨක අංකය සහ නම{!isSiOnly && <><br />Reader ID &amp; Name</>}
                    </th>
                    <th style={{ border: `0.7px solid ${borderDark}`, padding: '0.7mm 0.5mm', width: '20%' }}>
                      භාරගත් දිනය{!isSiOnly && <><br />Return</>}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: reserveBottomPunch ? 9 : 10 }).map((_, r) => {
                    const sr = isSampleGuide ? sampleBookCardRows[r] : undefined;
                    return (
                      <tr key={r}>
                        <td style={{ border: `0.6px solid ${borderLight}`, height: '5.9mm', padding: '0 0.6mm', fontSize: '5.6pt', ...(sr ? sampleInkMono : {}) }}>
                          {sr?.issue || ''}
                        </td>
                        <td style={{ border: `0.6px solid ${borderLight}`, height: '5.9mm', padding: '0 0.6mm', fontSize: '5.6pt', ...(sr ? sampleInkMono : {}) }}>
                          {sr?.due || ''}
                        </td>
                        <td style={{ border: `0.6px solid ${borderLight}`, height: '5.9mm', padding: '0 0.6mm', fontSize: '5.6pt', ...(sr ? sampleInk : {}) }}>
                          {sr?.reader || ''}
                        </td>
                        <td style={{ border: `0.6px solid ${borderLight}`, height: '5.9mm', padding: '0 0.6mm', fontSize: '5.5pt', ...(sr ? sampleInk : {}) }}>
                          {sr?.ret || ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {design.cardFooterNoteSi && !reserveBottomPunch && (
                <div style={{ fontSize: '5.6pt', color: '#4B5563', textAlign: 'center', marginTop: '0.9mm' }}>
                  {design.cardFooterNoteSi}
                </div>
              )}

              {reserveBottomPunch && (
                <div style={{ height: '7.5mm', position: 'relative' }}>
                  <PunchHoleGuide
                    visible={effectiveShowPunch}
                    position="bottom-center"
                    diameterMm={design.punchHoleDiameterMm}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        {renderSampleSketchPanel('book-card')}
      </div>
    );
  }

  // PC-02: BOOK POCKET (Fold & Glue Pattern, 2 per A4)
  if (templateId === 'book-pocket') {
    const slots = (isSampleGuide ? [0] : [0, 1]).map((idx) =>
      isSampleGuide ? sampleBooksList[idx] : prefillData ? books[pageIndex * 2 + idx] : undefined
    );
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '8mm 14mm' : '10mm 16mm' }}>
        {renderSampleGuideStrip('PC-02 ආදර්ශය + දළ සටහන')}
        <div style={{ fontSize: '7.2pt', color: '#6B7280', marginBottom: isSampleGuide ? '3mm' : '4mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>BOOK POCKET — 180 GSM Manila/Kraft · Solid = Cut · Dashed = Fold · Hatched = Glue</span>
          <span>2 per A4 · 100% Scale</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: isSampleGuide ? '4mm' : '10mm', alignItems: 'center' }}>
          {slots.map((bk, i) => (
            <div key={i} style={{ position: 'relative', width: '118mm', height: '128mm' }}>
              <CutMarks visible={showCutMarks} />
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '15mm 88mm 15mm',
                  gridTemplateRows: '112mm 16mm',
                  width: '118mm',
                  height: '128mm',
                }}
              >
                {/* Left Glue Flap */}
                <div
                  className="glue-hatch"
                  style={{
                    borderTop: `1px solid ${borderDark}`,
                    borderLeft: `1px solid ${borderDark}`,
                    borderBottom: `1px solid ${borderDark}`,
                    borderRight: `1px dashed ${accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    writingMode: 'vertical-rl',
                    fontSize: '7pt',
                    color: '#4B5563',
                  }}
                >
                  නමා මැලියම් ගාන්න / FOLD & GLUE
                </div>

                {/* Main Pocket Body */}
                <div
                  style={{
                    borderTop: `1.3px solid ${accent}`,
                    borderBottom: `1px dashed ${accent}`,
                    padding: '4.5mm 4.5mm',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textAlign: 'center',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '6.6pt', color: '#6B7280', marginBottom: '2mm' }}>
                      ↑ {bi('පොත් පන්ච් කාඩ්පත මෙහි ඇතුළත් කරන්න', 'INSERT BOOK CARD HERE')} ↑
                    </div>
                    <div
                      style={{
                        ...headerTheme.box,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '1mm',
                        paddingTop: '2.5mm',
                        paddingRight: '2mm',
                        paddingBottom: '2.5mm',
                        paddingLeft: '2mm',
                      }}
                    >
                      {renderEmblem(design.emblemStyle === 'custom' ? 12.5 : 8.8, 'pocket', headerTheme.onDark)}
                      <div style={{ fontSize: '9pt', fontWeight: 700, color: headerTheme.titleColor }}>
                        {schoolProfile.schoolName}
                      </div>
                      <div style={{ fontSize: '7.6pt', fontWeight: 600, color: headerTheme.subTitleColor }}>
                        {bi(design.libraryTitleSi || 'පාසල් පුස්තකාලය', 'SCHOOL LIBRARY')}
                      </div>
                      {design.schoolMotto && (
                        <div style={{ fontSize: '6.3pt', color: headerTheme.subColor, fontStyle: 'italic' }}>
                          “{design.schoolMotto}”
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      textAlign: 'left',
                      fontSize: '7.8pt',
                      lineHeight: 1.85,
                      border: design.borderStyle === 'double' ? `2px double ${accent}` : `1px solid ${accent}`,
                      padding: '2.6mm',
                      borderRadius: design.borderStyle === 'rounded' ? '2.2mm' : '0.8mm',
                    }}
                  >
                    <div>
                      {bi('ප්‍රවේශ අංකය', 'Acc No')}:{' '}
                      <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                        {bk?.accessionNo || `${accPrefix}______________`}
                      </strong>
                    </div>
                    <div>
                      {bi('වර්ගීකරණ අංකය', 'Class No')}:{' '}
                      <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                        {bk?.classificationNo || '______________'}
                      </strong>
                    </div>
                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {bi('පොතේ නම', 'Title')}:{' '}
                      <strong style={isSampleGuide ? sampleInk : undefined}>
                        {bk?.title || '_____________________'}
                      </strong>
                    </div>
                  </div>

                  <div style={{ fontSize: '6.6pt', color: '#4B5563' }}>
                    {isSampleGuide
                      ? 'ආදර්ශ උපදෙස: පිටත තද රේඛා කපා · කඩ ඉරි පිටුපසට නමා · මැලියම් ගා පොතේ ඇතුළු කවරයේ අලවන්න'
                      : design.cardFooterNoteSi || 'කරුණාකර මෙම සාක්කුවට හානි නොකරන්න · Do not tear or remove this pocket'}
                  </div>
                </div>

                {/* Right Glue Flap */}
                <div
                  className="glue-hatch"
                  style={{
                    borderTop: `1px solid ${borderDark}`,
                    borderRight: `1px solid ${borderDark}`,
                    borderBottom: `1px solid ${borderDark}`,
                    borderLeft: `1px dashed ${accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    writingMode: 'vertical-rl',
                    fontSize: '7pt',
                    color: '#4B5563',
                  }}
                >
                  නමා මැලියම් ගාන්න / FOLD & GLUE
                </div>

                <div />

                {/* Bottom Glue Flap */}
                <div
                  className="glue-hatch"
                  style={{
                    borderLeft: `1px solid ${borderDark}`,
                    borderRight: `1px solid ${borderDark}`,
                    borderBottom: `1px solid ${borderDark}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '7pt',
                    color: '#4B5563',
                  }}
                >
                  පහළ නැමුම — මැලියම් ගාන්න / BOTTOM GLUE FLAP
                </div>

                <div />
              </div>
            </div>
          ))}
        </div>
        {renderSampleSketchPanel('book-pocket')}
      </div>
    );
  }

  // PC-03: READER PUNCH CARD (90 x 125 mm, 4 per A4)
  if (templateId === 'reader-card') {
    const slots = (isSampleGuide ? [0, 1] : [0, 1, 2, 3]).map((idx) =>
      isSampleGuide ? sampleReadersList[idx] : prefillData ? readers[pageIndex * 4 + idx] : undefined
    );
    const sampleReaderRows = [
      { acc: `${accPrefix}0142`, issue: '2026-01-12', due: sampleDue1, sign: 'S.K.' },
      { acc: `${accPrefix}0215`, issue: '2026-02-02', due: sampleDue2, sign: 'S.K.' },
    ];
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '9mm 10mm' : '12mm 10mm' }}>
        {renderSampleGuideStrip('PC-03 ආදර්ශය + දළ සටහන')}
        <div style={{ fontSize: '7.2pt', color: '#6B7280', marginBottom: isSampleGuide ? '3mm' : '4mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>PC-03 READER PUNCH CARD — 90 × 125 mm (250 GSM Bristol) · Punch: {design.punchPosition} ({design.punchHoleDiameterMm}mm)</span>
          <span>{schoolProfile.schoolName}</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 90mm)',
            gridTemplateRows: isSampleGuide ? '125mm' : 'repeat(2, 125mm)',
            gap: isSampleGuide ? '5mm 8mm' : '8mm 8mm',
            justifyContent: 'center',
          }}
        >
          {slots.map((rd, i) => (
            <div
              key={i}
              style={{
                width: '90mm',
                height: '125mm',
                ...cardFrameStyle,
                padding: `${reserveTopPunch ? '8mm' : '3mm'} 3.2mm 2.8mm ${reserveSidePunch ? '8.5mm' : '3.2mm'}`,
                boxSizing: 'border-box',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CutMarks visible={showCutMarks} />
              {effectiveShowPunch && design.punchPosition !== 'bottom-center' && (
                <PunchHoleGuide
                  visible={effectiveShowPunch}
                  position={design.punchPosition}
                  diameterMm={design.punchHoleDiameterMm}
                />
              )}

              <div
                style={{
                  ...headerTheme.box,
                  paddingLeft:
                    effectiveShowPunch && design.punchPosition === 'top-left'
                      ? '7.5mm'
                      : headerTheme.box.paddingLeft,
                  marginBottom: '1.8mm',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2.2mm',
                }}
              >
                {renderEmblem(design.emblemStyle === 'custom' ? 9.2 : 7.8, 'card', headerTheme.onDark)}
                <div style={{ textAlign: shouldShowEmblemAt('card') ? 'left' : 'center', minWidth: 0 }}>
                  <div style={{ fontSize: '8.4pt', fontWeight: 700, color: headerTheme.titleColor, lineHeight: 1.2 }}>
                    {schoolProfile.schoolName}
                  </div>
                  {design.schoolMotto && (
                    <div style={{ fontSize: '5.9pt', color: headerTheme.subColor, fontStyle: 'italic' }}>
                      “{design.schoolMotto}”
                    </div>
                  )}
                  <div style={{ fontSize: '7.2pt', fontWeight: 700, color: headerTheme.subTitleColor }}>
                    {bi('පාඨක පන්ච් කාඩ්පත', 'READER PUNCH CARD')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '2.5mm', marginBottom: '1.6mm', fontSize: '7.3pt', lineHeight: 1.5 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div>
                    {bi('පාඨක අංකය', 'ID')}:{' '}
                    <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                      {rd?.readerIdCode || readerPlaceholder}
                    </strong>
                  </div>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {bi('නම', 'Name')}:{' '}
                    <strong style={isSampleGuide ? sampleInk : undefined}>
                      {rd?.fullName || '_______________________'}
                    </strong>
                  </div>
                  <div>
                    ශ්‍රේණිය / පන්තිය:{' '}
                    <strong style={isSampleGuide ? sampleInk : undefined}>
                      {rd ? `${rd.grade} · ${rd.className}` : '________ / ______'}
                    </strong>
                  </div>
                  <div>
                    {bi('වර්ගය', 'Type')}:{' '}
                    <strong style={isSampleGuide ? sampleInk : undefined}>
                      {rd ? (rd.roleType === 'teacher' ? 'ගුරු (Teacher)' : rd.roleType === 'student' ? 'සිසු (Student)' : 'වෙනත්') : 'සිසු / ගුරු'}
                    </strong>
                  </div>
                  <div>
                    {bi('වලංගු කාලය', 'Valid')}:{' '}
                    <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                      {rd?.validUntil || `${new Date().getFullYear()}-12-31`}
                    </strong>
                  </div>
                </div>
                {design.showPhotoBox && (
                  <div
                    style={{
                      width: '17mm',
                      height: '21mm',
                      border: `0.8px dashed ${borderLight}`,
                      borderRadius: design.borderStyle === 'rounded' ? '1.5mm' : '0mm',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '5.8pt',
                      color: isSampleGuide ? (colorMode === 'color' ? '#1D4ED8' : '#374151') : '#6B7280',
                      textAlign: 'center',
                      flexShrink: 0,
                      backgroundColor: isSampleGuide ? '#F8FAFC' : 'transparent',
                    }}
                  >
                    {isSampleGuide ? (
                      <span>සිසු / ගුරු<br />ඡායාරූපය<br />(අලවන්න)</span>
                    ) : (
                      <>ඡායාරූපය{!isSiOnly && <><br />Photo</>}</>
                    )}
                  </div>
                )}
              </div>

              <div style={{ fontSize: '6.2pt', borderTop: `0.6px solid ${borderLight}`, borderBottom: `0.6px solid ${borderLight}`, padding: '0.9mm 0', marginBottom: '1.4mm', color: '#374151', lineHeight: 1.35 }}>
                <strong>නීති:</strong> {derivedRuleSi}
              </div>

              <div style={{ fontSize: '6.7pt', fontWeight: 600, marginBottom: '0.7mm' }}>
                {bi('පොත් ලබාගැනීමේ සටහන්', 'Borrowing Record')}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '6.2pt', flex: 1 }}>
                <thead>
                  <tr style={{ backgroundColor: softHeaderBg }}>
                    <th style={{ border: `0.6px solid ${borderDark}`, padding: '0.6mm' }}>{isSiOnly ? 'ප්‍රවේශ අංකය' : 'Acc No'}</th>
                    <th style={{ border: `0.6px solid ${borderDark}`, padding: '0.6mm' }}>නිකුත් දිනය</th>
                    <th style={{ border: `0.6px solid ${borderDark}`, padding: '0.6mm' }}>භාරදෙන දිනය</th>
                    <th style={{ border: `0.6px solid ${borderDark}`, padding: '0.6mm' }}>අත්සන</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: reserveBottomPunch ? 5 : 6 }).map((_, r) => {
                    const sr = isSampleGuide ? sampleReaderRows[r] : undefined;
                    return (
                      <tr key={r}>
                        <td style={{ border: `0.5px solid ${borderLight}`, height: '4.9mm', padding: '0 0.8mm', fontSize: '5.8pt', ...(sr ? sampleInkMono : {}) }}>
                          {sr?.acc || ''}
                        </td>
                        <td style={{ border: `0.5px solid ${borderLight}`, height: '4.9mm', padding: '0 0.8mm', fontSize: '5.8pt', ...(sr ? sampleInkMono : {}) }}>
                          {sr?.issue || ''}
                        </td>
                        <td style={{ border: `0.5px solid ${borderLight}`, height: '4.9mm', padding: '0 0.8mm', fontSize: '5.8pt', ...(sr ? sampleInkMono : {}) }}>
                          {sr?.due || ''}
                        </td>
                        <td style={{ border: `0.5px solid ${borderLight}`, height: '4.9mm', padding: '0 0.8mm', fontSize: '5.8pt', textAlign: 'center', ...(sr ? sampleInk : {}) }}>
                          {sr?.sign || ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '6.2pt', marginTop: '1.4mm', color: '#4B5563' }}>
                <span>
                  පාඨක අත්සන:{' '}
                  {isSampleGuide ? <span style={sampleInk}>ක. බණ්ඩාර</span> : '____________'}
                </span>
                <span>
                  පුස්තකාලයාධිපති:{' '}
                  {isSampleGuide ? <span style={sampleInk}>අත්සන</span> : '____________'}
                </span>
              </div>
              {reserveBottomPunch && (
                <div style={{ height: '7mm', position: 'relative' }}>
                  <PunchHoleGuide
                    visible={effectiveShowPunch}
                    position="bottom-center"
                    diameterMm={design.punchHoleDiameterMm}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        {renderSampleSketchPanel('reader-card')}
      </div>
    );
  }

  // PC-04: DATE DUE SLIP (75 x 125 mm, 4 per A4)
  if (templateId === 'date-due-slip') {
    const slots = (isSampleGuide ? [0, 1] : [0, 1, 2, 3]).map((idx) =>
      isSampleGuide ? sampleBooksList[idx] : prefillData ? books[pageIndex * 4 + idx] : undefined
    );
    const sampleSlipRows = [
      { issue: '2026-01-12', due: sampleDue1 },
      { issue: '2026-02-02', due: sampleDue2 },
      { issue: '2026-02-20', due: sampleDue3 },
    ];
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '9mm 14mm' : '12mm 14mm' }}>
        {renderSampleGuideStrip('PC-04 ආදර්ශය + දළ සටහන')}
        <div style={{ fontSize: '7.2pt', color: '#6B7280', marginBottom: isSampleGuide ? '3mm' : '4mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>PC-04 DATE DUE SLIP — 75 × 125 mm (80 GSM A4) · Loan Period: {loanDays} Days</span>
          <span>4 per A4 · 100% Scale</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 75mm)',
            gridTemplateRows: isSampleGuide ? '125mm' : 'repeat(2, 125mm)',
            gap: isSampleGuide ? '5mm 18mm' : '8mm 18mm',
            justifyContent: 'center',
          }}
        >
          {slots.map((bk, i) => (
            <div
              key={i}
              style={{
                width: '75mm',
                height: '125mm',
                ...cardFrameStyle,
                boxSizing: 'border-box',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <CutMarks visible={showCutMarks} />
              <div
                className="glue-hatch"
                style={{
                  height: '8.5mm',
                  borderBottom: `0.8px dashed ${accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '6.2pt',
                  color: '#4B5563',
                }}
              >
                {bi('මෙම තීරුවේ පමණක් මැලියම් ගාන්න', 'APPLY GLUE HERE ONLY')}
              </div>
              <div style={{ padding: '2mm 3mm', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    ...headerTheme.box,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1.8mm',
                    marginBottom: '1.4mm',
                  }}
                >
                  {renderEmblem(design.emblemStyle === 'custom' ? 7.5 : 6.2, 'card', headerTheme.onDark)}
                  <div style={{ textAlign: shouldShowEmblemAt('card') ? 'left' : 'center' }}>
                    <div style={{ fontSize: '7.5pt', fontWeight: 700, color: headerTheme.titleColor }}>{schoolProfile.schoolName}</div>
                    <div style={{ fontSize: '7.6pt', fontWeight: 700, color: headerTheme.subTitleColor }}>
                      {bi('භාරදිය යුතු දින පත්‍රිකාව', 'DATE DUE SLIP')}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '6.3pt', textAlign: 'center', backgroundColor: softHeaderBg, padding: '0.7mm 1.5mm', marginBottom: '1.4mm', border: `0.5px solid ${borderLight}`, borderRadius: design.borderStyle === 'rounded' ? '1.2mm' : 0 }}>
                  නිකුත් කළ දින සිට දින <strong>{loanDays}</strong>ක් ඇතුළත ආපසු භාරදෙන්න
                </div>
                <div style={{ fontSize: '6.9pt', marginBottom: '1.4mm', lineHeight: 1.45 }}>
                  <div>
                    {isSiOnly ? 'ප්‍රවේශ අංකය' : 'Acc No'}:{' '}
                    <strong style={isSampleGuide ? sampleInkMono : { fontFamily: 'monospace' }}>
                      {bk?.accessionNo || accPlaceholder}
                    </strong>
                  </div>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {bi('පොත', 'Title')}:{' '}
                    <strong style={isSampleGuide ? sampleInk : undefined}>
                      {bk?.title || '__________________________'}
                    </strong>
                  </div>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '6.6pt', flex: 1 }}>
                  <thead>
                    <tr style={{ backgroundColor: softHeaderBg }}>
                      <th style={{ border: `0.7px solid ${borderDark}`, padding: '0.8mm', width: '50%' }}>
                        නිකුත් කළ දිනය{!isSiOnly && <><br />Issue Date</>}
                      </th>
                      <th style={{ border: `0.7px solid ${borderDark}`, padding: '0.8mm', width: '50%' }}>
                        භාරදිය යුතු දිනය{!isSiOnly && <><br />Date Due</>}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 11 }).map((_, r) => {
                      const sr = isSampleGuide ? sampleSlipRows[r] : undefined;
                      return (
                        <tr key={r}>
                          <td style={{ border: `0.6px solid ${borderLight}`, height: '5.8mm', textAlign: 'center', fontSize: '6.4pt', ...(sr ? sampleInkMono : {}) }}>
                            {sr?.issue || ''}
                          </td>
                          <td style={{ border: `0.6px solid ${borderLight}`, height: '5.8mm', textAlign: 'center', fontSize: '6.4pt', ...(sr ? sampleInkMono : {}) }}>
                            {sr?.due || ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
        {renderSampleSketchPanel('date-due-slip')}
      </div>
    );
  }

  // PC-06: BOOK SPINE / DDC LABEL (38 x 25 mm, 45 per A4 = 5 cols x 9 rows)
  if (templateId === 'book-label') {
    const sampleSpinePool = [
      { classificationNo: '891.483', accessionNo: `${accPrefix}0142` },
      { classificationNo: '500', accessionNo: `${accPrefix}0215` },
      { classificationNo: '954.93', accessionNo: `${accPrefix}0309` },
      { classificationNo: '510', accessionNo: `${accPrefix}0418` },
      { classificationNo: '491.48', accessionNo: `${accPrefix}0511` },
      { classificationNo: '294.3', accessionNo: `${accPrefix}0602` },
      { classificationNo: '823', accessionNo: `${accPrefix}0724` },
      { classificationNo: '004', accessionNo: `${accPrefix}0815` },
      { classificationNo: '610', accessionNo: `${accPrefix}0904` },
    ];
    const slots = Array.from({ length: isSampleGuide ? 15 : 45 }).map((_, idx) =>
      isSampleGuide
        ? sampleSpinePool[idx % sampleSpinePool.length]
        : prefillData && books.length > 0
        ? books[(pageIndex * 45 + idx) % books.length]
        : undefined
    );
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '9mm 7mm' : '10mm 7mm' }}>
        {renderSampleGuideStrip('PC-06 DDC කොඳු ලේබල් ආදර්ශය + දළ සටහන')}
        <div style={{ fontSize: '7.2pt', color: '#6B7280', marginBottom: '2.5mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>PC-06 BOOK SPINE LABELS — 38 × 25 mm (45 per A4) · Prefix: {accPrefix}</span>
          <span>{schoolProfile.schoolName}</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 38mm)',
            gridTemplateRows: isSampleGuide ? 'repeat(3, 25mm)' : 'repeat(9, 25mm)',
            gap: isSampleGuide ? '2mm 1.5mm' : '2.2mm 1.5mm',
            justifyContent: 'center',
          }}
        >
          {slots.map((bk, i) => (
            <div
              key={i}
              style={{
                width: '38mm',
                height: '25mm',
                border: design.borderStyle === 'double' ? `1.8px double ${accent}` : `0.95px solid ${accent}`,
                borderRadius: design.borderStyle === 'rounded' ? '2mm' : '0mm',
                boxSizing: 'border-box',
                padding: '1.3mm',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  fontSize: '5.3pt',
                  fontWeight: 600,
                  backgroundColor:
                    design.headerStyle === 'solid-banner'
                      ? accent
                      : design.headerStyle === 'minimal-line'
                      ? '#FFFFFF'
                      : softHeaderBg,
                  color: design.headerStyle === 'solid-banner' ? '#FFFFFF' : accent,
                  borderBottom: `0.4px solid ${accent}`,
                  padding: '0.4mm 0.5mm',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {schoolProfile.schoolName}
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '9.4pt', fontWeight: 700, color: isSampleGuide ? (colorMode === 'color' ? '#1D4ED8' : '#111827') : accent }}>
                {bk?.classificationNo || '___ . ___'}
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '7.2pt', color: isSampleGuide ? (colorMode === 'color' ? '#1D4ED8' : '#111827') : '#111827', borderTop: `0.4px dotted ${borderLight}`, paddingTop: '0.4mm', fontWeight: isSampleGuide ? 700 : 500 }}>
                {bk?.accessionNo || accPlaceholder}
              </div>
            </div>
          ))}
        </div>
        {renderSampleSketchPanel('book-label')}
      </div>
    );
  }

  // PC-10: OVERDUE NOTICE (2 per A4)
  if (templateId === 'overdue-notice') {
    const sampleOverdueCases = [
      {
        date: addSampleDays(sampleDue2, 4),
        readerName: 'කසුන් චාමර බණ්ඩාර',
        gradeClass: '10 ශ්‍රේණිය · A',
        readerId: `${readerPrefix}0108`,
        bookTitle: 'මඩොල් දූව',
        accNo: `${accPrefix}0142`,
        issueDate: '2026-02-02',
        dueDate: sampleDue2,
        overdueDays: '04',
      },
      {
        date: addSampleDays(sampleDue2, 6),
        readerName: 'නිමේෂා සෙව්වන්දි',
        gradeClass: '09 ශ්‍රේණිය · B',
        readerId: `${readerPrefix}0145`,
        bookTitle: 'ශ්‍රී ලංකා ඉතිහාසය',
        accNo: `${accPrefix}0309`,
        issueDate: '2026-02-02',
        dueDate: sampleDue2,
        overdueDays: '06',
      },
    ];
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '9mm 12mm' : '10mm 12mm' }}>
        {renderSampleGuideStrip('PC-10 ප්‍රමාද දැනුම්දීමේ ආදර්ශය + දළ සටහන')}
        {(isSampleGuide ? [0] : [0, 1]).map((idx) => {
          const sc = isSampleGuide ? sampleOverdueCases[idx] : undefined;
          return (
            <div
              key={idx}
              style={{
                height: isSampleGuide ? '130mm' : '132mm',
                ...cardFrameStyle,
                padding: '4.5mm 6.5mm',
                boxSizing: 'border-box',
                marginBottom: !isSampleGuide && idx === 0 ? '8mm' : 0,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {!isSampleGuide && idx === 0 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-4.2mm',
                    left: 0,
                    right: 0,
                    borderBottom: '1px dashed #64748B',
                    textAlign: 'center',
                    fontSize: '6.5pt',
                    color: '#64748B',
                  }}
                >
                  ✂ මෙතැනින් කපන්න / CUT HERE
                </div>
              )}
              <div
                style={{
                  ...headerTheme.box,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3mm',
                  paddingTop: '2mm',
                  paddingRight: '3mm',
                  paddingBottom: '2mm',
                  paddingLeft: '3mm',
                }}
              >
                {renderEmblem(design.emblemStyle === 'custom' ? 10.5 : 9, 'register', headerTheme.onDark)}
                <div style={{ textAlign: shouldShowEmblemAt('register') ? 'left' : 'center' }}>
                  <div style={{ fontSize: '10.4pt', fontWeight: 700, color: headerTheme.titleColor }}>{schoolProfile.schoolName}</div>
                  {design.schoolMotto && (
                    <div style={{ fontSize: '6.8pt', color: headerTheme.subColor, fontStyle: 'italic' }}>
                      “{design.schoolMotto}” — {design.libraryTitleSi}
                    </div>
                  )}
                  <div style={{ fontSize: '9pt', fontWeight: 700, marginTop: '0.5mm', color: headerTheme.subTitleColor }}>
                    {bi('ප්‍රමාද පොත් සිහිකැඳවීමේ නිවේදනය', 'OVERDUE BOOK NOTICE')}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: '8.4pt', lineHeight: 1.78 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    {bi('දිනය', 'Date')}:{' '}
                    {sc ? <span style={sampleInkMono}>{sc.date}</span> : '___________________'}
                  </span>
                  <span>
                    නිවේදන අංකය:{' '}
                    {sc ? (
                      <span style={sampleInk}>[✓] පළමු &nbsp; [ ] දෙවන &nbsp; [ ] අවසන්</span>
                    ) : (
                      '[ ] පළමු   [ ] දෙවන   [ ] අවසන්'
                    )}
                  </span>
                </div>
                <div>
                  {bi('පාඨක නම', 'Reader Name')}:{' '}
                  {sc ? <span style={sampleInk}>{sc.readerName}</span> : '____________________________________'}{' '}
                  &nbsp; ශ්‍රේණිය / පන්තිය:{' '}
                  {sc ? <span style={sampleInk}>{sc.gradeClass}</span> : '__________'}
                </div>
                <div>
                  {bi('පාඨක අංකය', 'Reader ID')}:{' '}
                  <span style={sc ? sampleInkMono : { fontFamily: 'monospace' }}>{sc?.readerId || readerPlaceholder}</span>
                </div>
                <div style={{ marginTop: '1.6mm', padding: '2.2mm 3mm', backgroundColor: softHeaderBg, border: `0.7px solid ${borderLight}`, borderRadius: design.borderStyle === 'rounded' ? '1.8mm' : 0 }}>
                  ඔබ විසින් {design.libraryTitleSi || 'පාසල් පුස්තකාලය'}න් ලබාගත් පහත සඳහන් පොත (දින {loanDays}ක කාලය ඉක්මවා) ආපසු භාරදී නොමැති බව කාරුණිකව සිහිපත් කරමු:
                  <div style={{ marginTop: '1.5mm' }}>
                    {bi('පොතේ නම', 'Title')}:{' '}
                    {sc ? <span style={sampleInk}>{sc.bookTitle}</span> : '___________________________________'}{' '}
                    &nbsp; {isSiOnly ? 'ප්‍රවේශ අංකය' : 'Acc No'}:{' '}
                    <span style={sc ? sampleInkMono : { fontFamily: 'monospace' }}>{sc?.accNo || accPlaceholder}</span>
                  </div>
                  <div>
                    නිකුත් කළ දිනය: {sc ? <span style={sampleInkMono}>{sc.issueDate}</span> : '_______________'} &nbsp;
                    භාරදිය යුතු දිනය: {sc ? <span style={sampleInkMono}>{sc.dueDate}</span> : '_______________'} &nbsp;
                    ප්‍රමාද දින: {sc ? <span style={sampleInkMono}>{sc.overdueDays}</span> : '_____'}
                  </div>
                </div>
                <div style={{ marginTop: '1.4mm', fontSize: '7.9pt' }}>
                  කරුණාකර මෙම නිවේදනය ලැබී පාසල් දින 03ක් ඇතුළත පොත පුස්තකාලයට භාරදීමට කටයුතු කරන්න.
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '7.6pt', paddingTop: '1.8mm' }}>
                <span>
                  පන්ති භාර ගුරු අත්සන:{' '}
                  {sc ? <span style={sampleInk}>පරීක්ෂා කළා (අත්සන)</span> : '_____________________'}
                </span>
                <span>
                  පුස්තකාලයාධිපති:{' '}
                  {sc ? <span style={sampleInk}>{schoolProfile.librarianName || 'අත්සන'}</span> : '_____________________'}
                </span>
              </div>
            </div>
          );
        })}
        {renderSampleSketchPanel('overdue-notice')}
      </div>
    );
  }

  // 15. LIBRARY RULES POSTER (A4 or A3)
  if (templateId === 'library-rules-poster') {
    const poster = LIBRARY_RULES_POSTERS.find((p) => p.id === posterId) || LIBRARY_RULES_POSTERS[0];
    const titleSi = customPosterTitle || poster.titleSi;
    const rulesList = customPosterRules && customPosterRules.length > 0 ? customPosterRules : poster.rules;
    const isA3 = paperSize === 'a3';
    return (
      <div
        className="print-sheet-page"
        style={{
          ...sheetBaseStyle,
          padding: isA3 ? '18mm' : '14mm',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            border: `2.5px solid ${accent}`,
            flex: 1,
            padding: isA3 ? '14mm' : '10mm',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ textAlign: 'center', borderBottom: `2px solid ${accent}`, paddingBottom: isA3 ? '7mm' : '5mm' }}>
            <div style={{ fontSize: isA3 ? '16pt' : '12pt', fontWeight: 600, color: '#374151' }}>
              {schoolProfile.schoolName}
            </div>
            <div style={{ fontSize: isA3 ? '12pt' : '9.5pt', color: '#6B7280', marginBottom: '2.5mm' }}>
              {schoolProfile.schoolNameEn} — SCHOOL LIBRARY
            </div>
            <div style={{ fontSize: isA3 ? '30pt' : '21pt', fontWeight: 700, color: accent, lineHeight: 1.25 }}>
              {titleSi}
            </div>
            <div style={{ fontSize: isA3 ? '14pt' : '10.5pt', fontWeight: 500, color: '#4B5563', marginTop: '1.5mm' }}>
              {poster.titleEn}
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: isA3 ? '7mm' : '5mm', padding: isA3 ? '8mm 4mm' : '5mm 2mm' }}>
            {rulesList.map((rule, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: isA3 ? '6mm' : '4mm',
                  padding: isA3 ? '5mm 6mm' : '3.5mm 4mm',
                  backgroundColor: idx % 2 === 0 ? softHeaderBg : '#FFFFFF',
                  border: `0.8px solid ${borderLight}`,
                }}
              >
                <div
                  style={{
                    fontFamily: 'monospace',
                    fontSize: isA3 ? '18pt' : '13pt',
                    fontWeight: 700,
                    color: accent,
                    minWidth: isA3 ? '12mm' : '9mm',
                  }}
                >
                  0{idx + 1}.
                </div>
                <div style={{ fontSize: isA3 ? '16pt' : '11.5pt', lineHeight: 1.6, fontWeight: 500 }}>
                  {rule}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: `1.5px solid ${accent}`,
              paddingTop: '4mm',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: isA3 ? '11pt' : '8.5pt',
              color: '#374151',
            }}
          >
            <span>පුස්තකාලයාධිපති / Librarian: {schoolProfile.librarianName}</span>
            <span>{schoolProfile.schoolAddress}</span>
          </div>
        </div>
      </div>
    );
  }

  // 16. SHELF LABELS (5 per A4)
  if (templateId === 'shelf-labels') {
    const ddcShelves = [
      { code: '000 – 199', si: 'පොදු දැනුම, පරිගණක සහ දර්ශනය', en: 'General Works, Computing & Philosophy', shelf: 'S-01' },
      { code: '200 – 399', si: 'ආගම, සමාජ විද්‍යාව සහ අධ්‍යාපනය', en: 'Religion, Social Sciences & Education', shelf: 'S-02' },
      { code: '400 – 599', si: 'භාෂාව, ශුද්ධ විද්‍යාව සහ ගණිතය', en: 'Languages, Natural Sciences & Mathematics', shelf: 'S-03' },
      { code: '600 – 799', si: 'තාක්ෂණය, සෞඛ්‍යය, කලා සහ ක්‍රීඩා', en: 'Technology, Health, Arts & Recreation', shelf: 'S-04' },
      { code: '800 – 999', si: 'සාහිත්‍යය, ඉතිහාසය සහ භූගෝල විද්‍යාව', en: 'Literature, History & Geography', shelf: 'S-05' },
    ];
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '12mm 10mm' }}>
        <div style={{ fontSize: '7.5pt', color: '#6B7280', marginBottom: '4mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>SHELF LABELS — 190 × 48 mm (200 GSM Cardstock · Laminate recommended)</span>
          <span>5 per A4 · 100% Scale</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5mm' }}>
          {ddcShelves.map((sh) => (
            <div
              key={sh.code}
              style={{
                width: '190mm',
                height: '48mm',
                border: `2px solid ${accent}`,
                boxSizing: 'border-box',
                padding: '4mm 7mm',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <CutMarks visible={showCutMarks} />
              <div style={{ fontFamily: 'monospace', fontSize: '22pt', fontWeight: 700, color: accent, minWidth: '46mm', borderRight: `1.5px solid ${borderLight}`, paddingRight: '5mm' }}>
                {sh.code}
              </div>
              <div style={{ flex: 1, paddingLeft: '6mm' }}>
                <div style={{ fontSize: '14pt', fontWeight: 700, color: '#111827' }}>{sh.si}</div>
                <div style={{ fontSize: '9.5pt', color: '#4B5563', marginTop: '1mm' }}>{sh.en}</div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '11pt', fontWeight: 700, color: '#374151' }}>
                <div>රාක්කය</div>
                <div style={{ fontSize: '16pt', color: accent }}>{sh.shelf}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // FULL-PAGE A4 FORMS & REGISTERS (TPL-06, 07, 08, 09, 11, 12, 13, 14)
  // PC-05: PUNCH-CARD TRAY DATE GUIDE DIVIDERS (75 x 135 mm, 4 per A4, Days 01-31 + Overdue tab)
  if (templateId === 'punch-guide-cards') {
    const startDay = pageIndex * 4 + 1;
    const slots = isSampleGuide ? [14, 32] : [0, 1, 2, 3].map((idx) => startDay + idx);
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '8mm 14mm' : '8mm 14mm' }}>
        {renderSampleGuideStrip('PC-05 දින බෙදුම් ආදර්ශය + දළ සටහන')}
        <div style={{ fontSize: '7.2pt', color: '#6B7280', marginBottom: isSampleGuide ? '2.5mm' : '3mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>PC-05 DATE GUIDE DIVIDERS — 75 × 135 mm (250 GSM) · Punch: {design.punchPosition} ({design.punchHoleDiameterMm}mm)</span>
          <span>
            {isSampleGuide
              ? 'Sample Dividers (Day 14 & Overdue Tab)'
              : `Page ${pageIndex + 1} (Days ${String(startDay).padStart(2, '0')}–${String(Math.min(31, startDay + 3)).padStart(2, '0')})`}
          </span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 75mm)',
            gridTemplateRows: isSampleGuide ? '135mm' : 'repeat(2, 135mm)',
            gap: isSampleGuide ? '4mm 18mm' : '6mm 18mm',
            justifyContent: 'center',
          }}
        >
          {slots.map((dayNum, i) => {
            const isOverdueTab = dayNum > 31;
            const tabLabel = isOverdueTab
              ? dayNum === 32
                ? bi('ප්‍රමාද', 'OVERDUE')
                : `${bi('විශේෂ', 'SPECIAL')} ${dayNum - 32}`
              : `දිනය ${String(dayNum).padStart(2, '0')}`;
            return (
              <div
                key={i}
                style={{
                  width: '75mm',
                  height: '135mm',
                  ...cardFrameStyle,
                  boxSizing: 'border-box',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
              >
                <CutMarks visible={showCutMarks} />
                {effectiveShowPunch && design.punchPosition !== 'bottom-center' && (
                  <PunchHoleGuide
                    visible={effectiveShowPunch}
                    position={design.punchPosition}
                    diameterMm={design.punchHoleDiameterMm}
                  />
                )}
                {/* Protruding Top 14mm Tab Header */}
                <div
                  style={{
                    height: '14mm',
                    backgroundColor: isOverdueTab ? '#111827' : accent,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: `0 4mm 0 ${effectiveShowPunch && design.punchPosition === 'top-left' ? '9mm' : '4mm'}`,
                  }}
                >
                  <span style={{ fontSize: '13pt', fontWeight: 700, fontFamily: 'monospace' }}>
                    {isOverdueTab ? '!' : String(dayNum).padStart(2, '0')}
                  </span>
                  <span style={{ fontSize: '8.5pt', fontWeight: 700 }}>{tabLabel}</span>
                </div>

                {/* Card Body */}
                <div
                  style={{
                    flex: 1,
                    padding: `4mm 4mm 3.5mm ${reserveSidePunch ? '8.5mm' : '4mm'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1mm' }}>
                    {renderEmblem(design.emblemStyle === 'custom' ? 9 : 7.5, 'card')}
                    <div style={{ fontSize: '8pt', fontWeight: 700, color: accent }}>
                      {schoolProfile.schoolName}
                    </div>
                    <div style={{ fontSize: '6.8pt', color: '#4B5563' }}>
                      {design.libraryTitleSi || 'පාසල් පුස්තකාලය'} · දින බෙදුම් කාඩ්පත
                    </div>
                  </div>

                  <div
                    style={{
                      border: design.borderStyle === 'double' ? `2px double ${accent}` : `0.8px dashed ${borderLight}`,
                      padding: '4mm 3mm',
                      borderRadius: design.borderStyle === 'rounded' ? '2.5mm' : '1mm',
                      backgroundColor: softHeaderBg,
                    }}
                  >
                    <div style={{ fontSize: '28pt', fontWeight: 700, fontFamily: 'monospace', color: accent, lineHeight: 1.1 }}>
                      {isOverdueTab ? 'OD' : String(dayNum).padStart(2, '0')}
                    </div>
                    <div style={{ fontSize: '7.4pt', color: '#374151', marginTop: '2mm', lineHeight: 1.45 }}>
                      {isOverdueTab
                        ? 'නියමිත දිනය ඉක්මවූ Book Cards මෙම කොටසේ රඳවා ප්‍රමාද දැනුම්දීම් යවන්න.'
                        : `මෙම දිනයේ (${String(dayNum).padStart(2, '0')}) ආපසු භාරදිය යුතු පොත්වල Book Cards මෙයට පිටුපසින් තබන්න.`}
                    </div>
                  </div>

                  <div style={{ fontSize: '6.8pt', color: '#6B7280', textAlign: 'left', lineHeight: 1.6 }}>
                    <div>
                      {bi('මාසය', 'Month')}:{' '}
                      {isSampleGuide ? <span style={sampleInk}>2026 පෙබරවාරි</span> : '____________________'}
                    </div>
                    <div>
                      වගකිවයුතු:{' '}
                      {isSampleGuide ? (
                        <span style={sampleInk}>{schoolProfile.librarianName || 'පුස්තකාලයාධිපති'}</span>
                      ) : (
                        '________________________'
                      )}
                    </div>
                  </div>

                  {reserveBottomPunch && (
                    <div style={{ height: '8mm', position: 'relative' }}>
                      <PunchHoleGuide
                        visible={effectiveShowPunch}
                        position="bottom-center"
                        diameterMm={design.punchHoleDiameterMm}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {renderSampleSketchPanel('punch-guide-cards')}
      </div>
    );
  }

  const schoolMetaLine = [
    design.libraryTitleSi,
    design.schoolMotto ? `“${design.schoolMotto}”` : '',
    schoolProfile.schoolCode ? `කේතය: ${schoolProfile.schoolCode}` : '',
    schoolProfile.district ? `දිස්ත්‍රික්කය: ${schoolProfile.district}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const renderFullPageHeader = (titleSi: string, titleEn: string, circularTag?: string) => (
    <div
      style={{
        ...headerTheme.box,
        paddingTop: headerTheme.onDark || design.headerStyle !== 'minimal-line' ? '2.4mm' : '0mm',
        paddingRight: headerTheme.onDark || design.headerStyle !== 'minimal-line' ? '3mm' : '0mm',
        paddingBottom: headerTheme.onDark || design.headerStyle !== 'minimal-line' ? '2.4mm' : '2.5mm',
        paddingLeft: headerTheme.onDark || design.headerStyle !== 'minimal-line' ? '3mm' : '0mm',
        marginBottom: '3.2mm',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '4mm',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '3mm', minWidth: 0 }}>
        {renderEmblem(design.emblemStyle === 'custom' ? 11.5 : 10, 'register', headerTheme.onDark)}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '11.2pt', fontWeight: 700, color: headerTheme.titleColor }}>{schoolProfile.schoolName}</div>
          <div style={{ fontSize: '7.4pt', color: headerTheme.subColor }}>{schoolMetaLine || schoolProfile.schoolAddress}</div>
          {circularTag && (
            <div style={{ fontSize: '6.8pt', color: headerTheme.onDark ? '#F3F4F6' : '#374151', marginTop: '0.4mm', fontWeight: 600 }}>
              {circularTag}
            </div>
          )}
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontSize: '10.8pt', fontWeight: 700, color: headerTheme.subTitleColor }}>{titleSi}</div>
        {!isSiOnly && <div style={{ fontSize: '7.4pt', color: headerTheme.subColor }}>{titleEn}</div>}
      </div>
    </div>
  );

  // PC-07: ACCESSION / STOCK BOOK REGISTER
  if (templateId === 'accession-register') {
    const startIdx = pageIndex * 20;
    const sampleAccessionRows = [
      { acc: `${accPrefix}0001`, date: '2026-01-08', author: 'මාර්ටින් වික්‍රමසිංහ', title: 'මඩොල් දූව', pub: 'සරස ප්‍රකාශන · 2024', source: 'මිලදී ගැනීම · B-104', price: '650.00', cls: '891.483', rem: 'Shelf S-04' },
      { acc: `${accPrefix}0002`, date: '2026-01-08', author: 'කුමාරතුංග මුනිදාස', title: 'හීන් සැරය', pub: 'ගුණසේන · 2023', source: 'මිලදී ගැනීම · B-104', price: '520.00', cls: '891.483', rem: 'Shelf S-04' },
      { acc: `${accPrefix}0003`, date: '2026-01-15', author: 'අධ්‍යාපන ප්‍රකාශන දෙපා.', title: 'සාමාන්‍ය විද්‍යාව 10 ශ්‍රේණිය', pub: 'අධ්‍යාපන ප්‍රකාශන · 2025', source: 'අමාත්‍යාංශ සැපයුම', price: 'නොමිලේ', cls: '500', rem: 'Shelf S-02' },
      { acc: `${accPrefix}0004`, date: '2026-01-22', author: 'මහාචාර්ය සෙනරත් පරණවිතාන', title: 'ශ්‍රී ලංකා ඉතිහාසය', pub: 'ගොඩගේ · 2024', source: 'ආදි ශිෂ්‍ය පරිත්‍යාගය', price: '1,250.00', cls: '954.93', rem: 'Shelf S-05' },
      { acc: `${accPrefix}0005`, date: '2026-02-03', author: 'කේ. ඒ. ජයතිලක', title: 'ගණිත ගැටලු විසඳුම් අත්පොත', pub: 'සමුද්‍ර · 2025', source: 'මිලදී ගැනීම · B-119', price: '890.00', cls: '510', rem: 'Shelf S-03' },
      { acc: `${accPrefix}0006`, date: '2026-02-10', author: 'J. K. Rowling', title: "Harry Potter & Philosopher's Stone", pub: 'Bloomsbury · 2022', source: 'පරිත්‍යාගය · D-12', price: '1,950.00', cls: '823', rem: 'Shelf S-04' },
    ];
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '8mm 9mm 8mm 15mm' : '10mm 9mm 10mm 15mm' }}>
        {renderSampleGuideStrip('PC-07 තොග පොත පිරවීමේ ආදර්ශය')}
        {renderFullPageHeader(
          'පරිග්‍රහණ / පොත් තොග ලේඛනය',
          'PUNCH-CARD SYSTEM ACCESSION / STOCK REGISTER',
          `පන්ච් කාඩ් ස්ථිර තොග පොත · ප්‍රවේශ අංක උපසර්ගය: ${accPrefix}`
        )}
        <div style={{ fontSize: '7.6pt', marginBottom: '2.2mm', display: 'flex', justifyContent: 'space-between', color: '#374151' }}>
          <span>{bi('වෙළුම', 'Volume No')}: {isSampleGuide ? <span style={sampleInkMono}>01</span> : '________'}</span>
          <span>{bi('වර්ෂය', 'Year')}: {isSampleGuide ? <span style={sampleInkMono}>2026</span> : '___________'}</span>
          <span>{bi('පිටු අංකය', 'Page No')}: {isSampleGuide ? <span style={sampleInk}>ආදර්ශ පිටුව</span> : pageIndex + 1}</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '6.8pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '9%' }}>ප්‍රවේශ අංකය<br />Acc No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '9%' }}>දිනය<br />Date</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '15%' }}>කර්තෘ<br />Author</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '21%' }}>පොතේ නම<br />Book Title</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '13%' }}>ප්‍රකාශක / වර්ෂය<br />Pub & Year</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '11%' }}>මූලාශ්‍රය / බිල්<br />Source / Bill</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '7%' }}>මිල<br />Rs.</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '7%' }}>වර්ගීකරණ<br />Class No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.3mm 1mm', width: '8%' }}>ඉවත් කිරීම් / සටහන්<br />Remarks</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: isSampleGuide ? 11 : 20 }).map((_, idx) => {
              const sr = isSampleGuide ? sampleAccessionRows[idx] : undefined;
              const bk = !isSampleGuide && prefillData ? books[startIdx + idx] : undefined;
              return (
                <tr key={idx}>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', fontFamily: 'monospace', fontWeight: 600, ...(sr ? sampleInkMono : {}) }}>
                    {sr?.acc || bk?.accessionNo || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', ...(sr ? sampleInkMono : {}) }}>
                    {sr?.date || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>
                    {sr?.author || bk?.author || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>
                    {sr?.title || bk?.title || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>
                    {sr?.pub || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>
                    {sr?.source || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', textAlign: 'right', ...(sr ? sampleInkMono : {}) }}>
                    {sr?.price || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', fontFamily: 'monospace', ...(sr ? sampleInkMono : {}) }}>
                    {sr?.cls || bk?.classificationNo || ''}
                  </td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '10.2mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>
                    {sr?.rem || (bk?.shelfNo ? `Shelf ${bk.shelfNo}` : '')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3.5mm', fontSize: '7.4pt', color: '#374151' }}>
          <span>
            පුස්තකාලයාධිපති ({schoolProfile.librarianName || '__________________'}):{' '}
            {isSampleGuide ? <span style={sampleInk}>අත්සන · 2026-02-10</span> : '_______________'}
          </span>
          <span>
            පරීක්ෂා කළේ / විදුහල්පති:{' '}
            {isSampleGuide ? <span style={sampleInk}>පරීක්ෂා කළා · නිල මුද්‍රාව</span> : '_____________________'}
          </span>
        </div>
        {renderSampleSketchPanel('accession-register', true)}
      </div>
    );
  }

  // MOE-05: BOOK WRITE-OFF / CONDEMNATION REGISTER
  if (templateId === 'write-off-register') {
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '10mm 10mm 10mm 15mm' }}>
        {renderFullPageHeader(
          'පොත් ඉවත් කිරීමේ / කපා හැරීමේ ලේඛනය',
          'MOE BOOK CONDEMNATION & WRITE-OFF REGISTER',
          'අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛය · පුස්තකාල කමිටු නිර්දේශය සහ විදුහල්පති අනුමැතිය'
        )}
        <div style={{ fontSize: '8pt', marginBottom: '2.5mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>වර්ෂය / Year: _____________</span>
          <span>සමීක්ෂණ මණ්ඩල යොමු අංකය: ____________________</span>
          <span>පිටුව: {pageIndex + 1}</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.3pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '5%' }}>#</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '11%' }}>ප්‍රවේශ අංකය<br />Acc No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '27%' }}>පොතේ නම සහ කර්තෘ<br />Title & Author</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '12%' }}>ලබාගත් වර්ෂය / මිල<br />Year / Rs.</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '18%' }}>ඉවත් කිරීමට හේතුව<br />(හානි / නැතිවීම / යල්පැනීම)</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '15%' }}>කමිටු නිර්දේශය<br />Committee Rec.</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '12%' }}>තොග පොතේ සටහන් කළ දිනය</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 16 }).map((_, idx) => (
              <tr key={idx}>
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm', textAlign: 'center', fontFamily: 'monospace', color: '#6B7280' }}>{pageIndex * 16 + idx + 1}</td>
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10mm' }} />
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: '5mm', border: `0.8px solid ${borderDark}`, padding: '3.5mm', fontSize: '7.8pt', lineHeight: 1.8 }}>
          <div style={{ fontWeight: 700, marginBottom: '1.5mm', color: accent }}>
            සමීක්ෂණ කමිටු නිර්දේශය සහ විදුහල්පති අනුමැතිය (Board of Survey & Principal Approval)
          </div>
          <div>
            ඉහත සඳහන් පොත් ප්‍රමාණය (මුළු පොත්: ______ | මුළු වටිනාකම Rs. _____________) පරිහරණයට නුසුදුසු / නැතිවී ඇති බවට පරීක්ෂා කර තහවුරු කරන ලද අතර අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛ ප්‍රකාරව තොග පොතෙන් කපා හැරීමට නිර්දේශ / අනුමත කරමි.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4mm', marginTop: '7mm' }}>
            <div>
              <div>_________________________</div>
              <div style={{ fontSize: '7.2pt', color: '#4B5563' }}>පුස්තකාලයාධිපති අත්සන හා දිනය</div>
            </div>
            <div>
              <div>_________________________</div>
              <div style={{ fontSize: '7.2pt', color: '#4B5563' }}>සමීක්ෂණ කමිටු සභාපති අත්සන</div>
            </div>
            <div>
              <div>_________________________</div>
              <div style={{ fontSize: '7.2pt', color: '#4B5563' }}>විදුහල්පති අනුමැතිය හා නිල මුද්‍රාව</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MOE-08: DONATION / GIFT BOOKS REGISTER
  if (templateId === 'donation-register') {
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '10mm 10mm 10mm 15mm' }}>
        {renderFullPageHeader(
          'පරිත්‍යාග පොත් ලේඛනය',
          'MOE LIBRARY GIFT & DONATION REGISTER',
          'අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛය · පරිත්‍යාගශීලීන්, ආදි ශිෂ්‍ය හා ආයතන පොත් ලැබීම්'
        )}
        <div style={{ fontSize: '8pt', marginBottom: '2.5mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>වර්ෂය / Year: _____________</span>
          <span>පුස්තකාලයාධිපති: {schoolProfile.librarianName}</span>
          <span>පිටුව: {pageIndex + 1}</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.3pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '10%' }}>ලැබුණු දිනය<br />Date</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '21%' }}>පරිත්‍යාගශීලියාගේ නම සහ ලිපිනය<br />Donor Name & Details</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '23%' }}>පොත් විස්තරය / මාතෘකා<br />Book Titles / Description</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '8%' }}>පොත් ගණන<br />Qty</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '10%' }}>ඇස්තමේන්තු මිල (Rs.)</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '12%' }}>ලබාදුන් Acc No පරාසය</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '9%' }}>ස්තුති ලිපි දිනය</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '7%' }}>අත්සන</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 20 }).map((_, idx) => (
              <tr key={idx}>
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '10.6mm' }} />
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5mm', fontSize: '7.8pt' }}>
          <span>භාරගත්තේ (පුස්තකාලයාධිපති): _____________________</span>
          <span>සහතික කළේ (විදුහල්පති): _____________________</span>
        </div>
      </div>
    );
  }

  // MOE-09: PERIODICALS & NEWSPAPERS REGISTER
  if (templateId === 'periodicals-register') {
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '10mm 10mm 10mm 15mm' }}>
        {renderFullPageHeader(
          'පුවත්පත් සහ සඟරා ලේඛනය',
          'MOE NEWSPAPERS & PERIODICALS REGISTER',
          'අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛය · දිනපතා පුවත්පත් හා අධ්‍යාපනික සඟරා නඩත්තුව'
        )}
        <div style={{ fontSize: '8pt', marginBottom: '2.5mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>මාසය / වර්ෂය: _______________________</span>
          <span>සැපයුම්කරු / නියෝජිත: _______________________</span>
          <span>පිටුව: {pageIndex + 1}</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.4pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '6%' }}>#</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '11%' }}>ලැබුණු දිනය<br />Date</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '25%' }}>පුවත්පතේ / සඟරාවේ නම<br />Publication Title</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '11%' }}>භාෂාව / වර්ගය<br />(දිනපතා / මාසික)</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '12%' }}>කලාප අංකය<br />Issue / Vol</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '10%' }}>මිල (Rs.)<br />Cost</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '15%' }}>බිල් / ගෙවීම් විස්තර<br />Bill / Payment</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '10%' }}>භාරගත් අත්සන</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 22 }).map((_, idx) => (
              <tr key={idx}>
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm', textAlign: 'center', fontFamily: 'monospace', color: '#6B7280' }}>{idx + 1}</td>
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
                <td style={{ border: `0.6px solid ${borderLight}`, height: '9.8mm' }} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (templateId === 'reader-reg-form') {
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '14mm' }}>
        {renderFullPageHeader('පාඨක ලියාපදිංචි අයදුම්පත', 'READER REGISTRATION FORM')}
        <div style={{ fontSize: '9.5pt', lineHeight: 2.2 }}>
          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', marginBottom: '2mm', border: `0.6px solid ${borderLight}` }}>
            A. පාඨක තොරතුරු (Applicant Details)
          </div>
          <div>1. සම්පූර්ණ නම (Full Name): ____________________________________________________________________</div>
          <div>2. පාඨක වර්ගය (Category): &nbsp; [ ] සිසු (Student) &nbsp;&nbsp; [ ] ගුරු (Teacher) &nbsp;&nbsp; [ ] කාර්ය මණ්ඩලය (Staff)</div>
          <div>3. ශ්‍රේණිය (Grade): _________________ &nbsp;&nbsp; පන්තිය (Class): _________________ &nbsp;&nbsp; ඇතුළත් වීමේ අංකය: _______________</div>
          <div>4. නිවසේ ලිපිනය (Address): ____________________________________________________________________</div>
          <div>5. දුරකථන අංකය (Contact No): ___________________________ &nbsp;&nbsp; අධ්‍යයන වර්ෂය (Year): _______________</div>

          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', margin: '5mm 0 2mm', border: `0.6px solid ${borderLight}` }}>
            B. පාඨක ප්‍රතිඥාව (Reader Declaration)
          </div>
          <p style={{ fontSize: '8.8pt', lineHeight: 1.75 }}>
            පාසල් පුස්තකාලයේ සියලුම නීති රීති අනුගමනය කිරීමටත්, ලබාගන්නා පොත් ආරක්ෂාකාරීව පරිහරණය කර නියමිත දිනට ආපසු භාරදීමටත්, පොතක් නැතිවුවහොත් හෝ හානි වුවහොත් පුස්තකාල නීති අනුව වගකීම භාරගැනීමටත් මෙයින් පොරොන්දු වෙමි.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10mm' }}>
            <span>දිනය / Date: _______________________</span>
            <span>අයදුම්කරුගේ අත්සන: __________________________</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8mm' }}>
            <span>පන්ති භාර ගුරු නිර්දේශය: _____________________</span>
            <span>දෙමාපිය අත්සන (සිසුන් සඳහා): __________________</span>
          </div>

          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', margin: '8mm 0 2mm', border: `0.6px solid ${borderLight}` }}>
            C. කාර්යාලීය භාවිතය සඳහා පමණි (For Library Office Use Only)
          </div>
          <div style={{ border: `0.8px solid ${borderDark}`, padding: '4mm', lineHeight: 2.1 }}>
            <div>ලබාදුන් පාඨක අංකය (Assigned Reader ID): ___________________________</div>
            <div>Reader Register පිටු අංකය: __________________ &nbsp;&nbsp; කාඩ්පත නිකුත් කළ දිනය: __________________</div>
            <div>වලංගු කාලය (Valid Until): __________________ &nbsp;&nbsp; පුස්තකාලයාධිපති අත්සන: _____________________</div>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'book-reg-form') {
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '14mm' }}>
        {renderFullPageHeader('නව පොත් ලියාපදිංචි පෝරමය', 'BOOK REGISTRATION / ACQUISITION FORM')}
        <div style={{ fontSize: '9pt', marginBottom: '4mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>දිනය / Date: ___________________</span>
          <span>ලැබුණු ආකාරය: [ ] මිලදී ගැනීම &nbsp; [ ] පරිත්‍යාග &nbsp; [ ] අමාත්‍යාංශය</span>
          <span>ඉන්වොයිසි / ලිපි අංකය: _______________</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.8pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '9%' }}>Acc No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '10%' }}>Class No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '28%' }}>පොතේ නම / Book Title</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '18%' }}>කර්තෘ / Author</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '15%' }}>ප්‍රකාශක / Publisher</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '10%' }}>මිල (Rs.)</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.8mm', width: '10%' }}>රාක්කය</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 20 }).map((_, idx) => {
              const bk = prefillData ? books[idx] : undefined;
              return (
                <tr key={idx}>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm', fontFamily: 'monospace' }}>{bk?.accessionNo || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm', fontFamily: 'monospace' }}>{bk?.classificationNo || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm' }}>{bk?.title || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm' }}>{bk?.author || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm' }} />
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm' }} />
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '9.5mm', padding: '0 1.5mm', fontFamily: 'monospace' }}>{bk?.shelfNo || ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8mm', fontSize: '8.5pt' }}>
          <span>පරීක්ෂා කළේ (පුස්තකාලයාධිපති): _____________________</span>
          <span>අනුමත කළේ (විදුහල්පති): _____________________</span>
        </div>
      </div>
    );
  }

  if (templateId === 'issue-register' || templateId === 'return-register') {
    const isIssue = templateId === 'issue-register';
    const sampleIssueRows = [
      { date: '2026-02-02', readerId: `${readerPrefix}0108`, readerName: 'කසුන් බණ්ඩාර (10-A)', accNo: `${accPrefix}0142`, title: 'මඩොල් දූව', col7: sampleDue2, sign: 'ක.බ.' },
      { date: '2026-02-02', readerId: `${readerPrefix}0145`, readerName: 'නිමේෂා සෙව්වන්දි (9-B)', accNo: `${accPrefix}0215`, title: 'සාමාන්‍ය විද්‍යාව 10', col7: sampleDue2, sign: 'නි.සෙ.' },
      { date: '2026-02-05', readerId: `${readerPrefix}0212`, readerName: 'කවිඳු දිල්ෂාන් (11-C)', accNo: `${accPrefix}0309`, title: 'ශ්‍රී ලංකා ඉතිහාසය', col7: addSampleDays('2026-02-05', loanDays), sign: 'ක.දි.' },
      { date: '2026-02-06', readerId: `${readerPrefix}T014`, readerName: 'ඩබ්. එම්. කමලා (ගුරු)', accNo: `${accPrefix}0418`, title: 'ගණිත ගැටලු විසඳුම්', col7: addSampleDays('2026-02-06', loanDays), sign: 'ක.කු.' },
      { date: '2026-02-09', readerId: `${readerPrefix}0174`, readerName: 'සඳුනි මධුෂිකා (8-A)', accNo: `${accPrefix}0002`, title: 'හීන් සැරය', col7: addSampleDays('2026-02-09', loanDays), sign: 'ස.ම.' },
    ];
    const sampleReturnRows = [
      { date: addSampleDays('2026-02-02', Math.max(1, loanDays - 2)), readerId: `${readerPrefix}0108`, readerName: 'කසුන් බණ්ඩාර (10-A)', accNo: `${accPrefix}0142`, title: 'මඩොල් දූව', col7: 'නියමිත දිනට · හොඳයි', sign: 'S.K.' },
      { date: sampleDue2, readerId: `${readerPrefix}0145`, readerName: 'නිමේෂා සෙව්වන්දි (9-B)', accNo: `${accPrefix}0215`, title: 'සාමාන්‍ය විද්‍යාව 10', col7: 'නියමිත දිනට · හොඳයි', sign: 'S.K.' },
      { date: addSampleDays('2026-02-05', loanDays + 2), readerId: `${readerPrefix}0212`, readerName: 'කවිඳු දිල්ෂාන් (11-C)', accNo: `${accPrefix}0309`, title: 'ශ්‍රී ලංකා ඉතිහාසය', col7: 'දින 2 ප්‍රමාද · අවවාද', sign: 'S.K.' },
      { date: addSampleDays('2026-02-06', Math.max(1, loanDays - 1)), readerId: `${readerPrefix}T014`, readerName: 'ඩබ්. එම්. කමලා (ගුරු)', accNo: `${accPrefix}0418`, title: 'ගණිත ගැටලු විසඳුම්', col7: 'නියමිත දිනට · හොඳයි', sign: 'S.K.' },
      { date: addSampleDays('2026-02-09', loanDays), readerId: `${readerPrefix}0174`, readerName: 'සඳුනි මධුෂිකා (8-A)', accNo: `${accPrefix}0002`, title: 'හීන් සැරය', col7: 'නියමිත දිනට · කවරය හොඳයි', sign: 'S.K.' },
    ];
    const sampleRows = isIssue ? sampleIssueRows : sampleReturnRows;
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: isSampleGuide ? '8mm 10mm 8mm 15mm' : '10mm 10mm 10mm 15mm' }}>
        {renderSampleGuideStrip(isIssue ? 'PC-08 බැහැර දීමේ ආදර්ශය' : 'PC-09 භාරගැනීමේ ආදර්ශය')}
        {renderFullPageHeader(
          isIssue ? 'පොත් බැහැර දීමේ ලේඛනය' : 'පොත් නැවත භාරගැනීමේ ලේඛනය',
          isIssue ? 'PUNCH-CARD BOOK ISSUE REGISTER' : 'PUNCH-CARD BOOK RETURN REGISTER',
          isIssue
            ? `පාසල් බැහැර දීමේ ප්‍රතිපත්තිය: වරකට පොත් ${design.maxBooksPerReader} · කාලය දින ${loanDays} · උපසර්ග: ${accPrefix} / ${readerPrefix}`
            : `${design.cardFooterNoteSi || 'පන්ච් කාඩ් සංසරණ පද්ධතිය'} · පොත් නැවත භාරගැනීමේ සටහන්`
        )}
        <div style={{ fontSize: '7.8pt', marginBottom: '2.5mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>
            {bi('මාසය / වර්ෂය', 'Month / Year')}:{' '}
            {isSampleGuide ? <span style={sampleInk}>2026 පෙබරවාරි</span> : '_______________________'}
          </span>
          <span>
            {bi('පිටු අංකය', 'Page No')}: {isSampleGuide ? <span style={sampleInk}>ආදර්ශ පිටුව</span> : pageIndex + 1}
          </span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.2pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '5%' }}>#</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '12%' }}>
                {isIssue ? 'නිකුත් දිනය' : 'භාරගත් දිනය'}
              </th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '12%' }}>
                {isSiOnly ? 'පාඨක අංකය' : 'Reader ID'}
              </th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '20%' }}>පාඨක නම සහ පන්තිය</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '11%' }}>
                {isSiOnly ? 'ප්‍රවේශ අංකය' : 'Acc No'}
              </th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '18%' }}>
                {bi('පොතේ නම', 'Title')}
              </th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '14%' }}>
                {isIssue ? 'භාරදෙන දිනය' : 'තත්ත්වය / ප්‍රමාද'}
              </th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '8%' }}>අත්සන</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: isSampleGuide ? 13 : 24 }).map((_, idx) => {
              const sr = isSampleGuide ? sampleRows[idx] : undefined;
              return (
                <tr key={idx}>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', textAlign: 'center', fontFamily: 'monospace', color: '#6B7280' }}>{pageIndex * 24 + idx + 1}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', ...(sr ? sampleInkMono : {}) }}>{sr?.date || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', ...(sr ? sampleInkMono : {}) }}>{sr?.readerId || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>{sr?.readerName || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', ...(sr ? sampleInkMono : {}) }}>{sr?.accNo || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', ...(sr ? sampleInk : {}) }}>{sr?.title || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', ...(sr ? (isIssue ? sampleInkMono : sampleInk) : {}) }}>{sr?.col7 || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.9mm', padding: '0 1mm', textAlign: 'center', ...(sr ? sampleInk : {}) }}>{sr?.sign || ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {renderSampleSketchPanel(isIssue ? 'issue-register' : 'return-register', true)}
      </div>
    );
  }

  if (templateId === 'lost-book-report' || templateId === 'damaged-book-report') {
    const isLost = templateId === 'lost-book-report';
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '14mm' }}>
        {renderFullPageHeader(
          isLost ? 'නැතිවූ පොත් වාර්තාව' : 'හානි වූ පොත් වාර්තාව',
          isLost ? 'LOST BOOK REPORT FORM' : 'DAMAGED BOOK REPORT FORM'
        )}
        <div style={{ fontSize: '9.5pt', lineHeight: 2.3 }}>
          <div>වාර්තා කළ දිනය / Report Date: _______________________ &nbsp;&nbsp; යොමු අංකය: ____________________</div>
          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', margin: '3mm 0 2mm', border: `0.6px solid ${borderLight}` }}>
            1. පොතේ විස්තර (Book Details)
          </div>
          <div>ප්‍රවේශ අංකය (Accession No): ______________________ &nbsp;&nbsp; වර්ගීකරණ අංකය (Class No): ___________________</div>
          <div>පොතේ නම (Title): ___________________________________________________________________________</div>
          <div>කර්තෘ (Author): ____________________________________ &nbsp;&nbsp; පොතේ මිල (Price Rs.): ____________________</div>

          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', margin: '4mm 0 2mm', border: `0.6px solid ${borderLight}` }}>
            2. වගකිවයුතු පාඨක විස්තර (Reader Details)
          </div>
          <div>පාඨක නම (Name): ___________________________________________ Reader ID: _____________________</div>
          <div>ශ්‍රේණිය / පන්තිය: _____________________ &nbsp;&nbsp; පොත නිකුත් කළ දිනය: ____________________</div>

          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', margin: '4mm 0 2mm', border: `0.6px solid ${borderLight}` }}>
            3. {isLost ? 'නැතිවීමේ හේතුව සහ විස්තරය' : 'හානියේ ස්වභාවය (Type of Damage)'}
          </div>
          {!isLost && (
            <div style={{ fontSize: '8.8pt' }}>
              [ ] පිටු ඉරීම &nbsp;&nbsp; [ ] කවරය ගැලවීම &nbsp;&nbsp; [ ] ජල / තීන්ත හානි &nbsp;&nbsp; [ ] පිටු අඩු වීම &nbsp;&nbsp; [ ] වෙනත්
            </div>
          )}
          <div style={{ height: '24mm', border: `0.8px solid ${borderLight}`, marginTop: '2mm', padding: '2mm' }} />

          <div style={{ fontWeight: 700, backgroundColor: softHeaderBg, padding: '1.5mm 3mm', margin: '5mm 0 2mm', border: `0.6px solid ${borderLight}` }}>
            4. ගත් පියවර / ප්‍රතිස්ථාපන තීරණය (Resolution & Approval)
          </div>
          <div style={{ fontSize: '9pt' }}>
            {isLost
              ? '[ ] නව පිටපතක් භාරදීම (New Acc No: __________)   [ ] වටිනාකම ගෙවීම (Receipt No: __________)   [ ] Write-off'
              : '[ ] පුස්තකාලයේ අලුත්වැඩියා කිරීම (Repair)   [ ] නව පිටපතක් ප්‍රතිස්ථාපනය   [ ] බැහැර කිරීම (Weeding)'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14mm' }}>
            <span>පාඨක අත්සන: ___________________</span>
            <span>පුස්තකාලයාධිපති: ___________________</span>
            <span>විදුහල්පති අනුමැතිය: ___________________</span>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'inventory-sheet') {
    const startIdx = pageIndex * 24;
    return (
      <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '10mm 12mm' }}>
        {renderFullPageHeader(
          'වාර්ෂික පොත් තොග සමීක්ෂණ වාර්තාව',
          'MOE ANNUAL STOCK VERIFICATION (BOARD OF SURVEY)',
          'අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛය · රාක්කයෙන් රාක්කය භෞතික තොග පරීක්ෂාව'
        )}
        <div style={{ fontSize: '8.2pt', marginBottom: '2.5mm', display: 'flex', justifyContent: 'space-between' }}>
          <span>වර්ෂය / Year: _____________</span>
          <span>රාක්ක අංකය / Shelf: _____________</span>
          <span>විෂය කාණ්ඩය (DDC): _____________</span>
          <span>පිටුව: {pageIndex + 1}</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.5pt' }}>
          <thead>
            <tr style={{ backgroundColor: softHeaderBg }}>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '11%' }}>Acc No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '10%' }}>Class No</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '31%' }}>පොතේ නම / Title</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '9%' }}>රාක්කයේ ඇත</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '9%' }}>නිකුත් කර ඇත</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '9%' }}>හානි වී ඇත</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '9%' }}>අඩු / නැත</th>
              <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.5mm', width: '12%' }}>සටහන්</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 24 }).map((_, idx) => {
              const bk = prefillData ? books[startIdx + idx] : undefined;
              return (
                <tr key={idx}>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm', padding: '0 1mm', fontFamily: 'monospace' }}>{bk?.accessionNo || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm', padding: '0 1mm', fontFamily: 'monospace' }}>{bk?.classificationNo || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm', padding: '0 1mm' }}>{bk?.title || ''}</td>
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
                  <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6mm', fontSize: '8pt' }}>
          <span>සමීක්ෂණ නිලධාරී: ______________________</span>
          <span>පුස්තකාලයාධිපති: ______________________</span>
          <span>විදුහල්පති: ______________________</span>
        </div>
      </div>
    );
  }

  // 14. DAILY ACTIVITY SHEET (default fallback for daily-activity-sheet)
  return (
    <div className="print-sheet-page" style={{ ...sheetBaseStyle, padding: '11mm 12mm' }}>
      {renderFullPageHeader('දෛනික පුස්තකාල කටයුතු පත්‍රිකාව', 'LIBRARY DAILY ACTIVITY LOG SHEET')}
      <div style={{ fontSize: '8.5pt', marginBottom: '3mm', display: 'flex', justifyContent: 'space-between' }}>
        <span>මාසය / Month: ___________________</span>
        <span>වර්ෂය / Year: _____________</span>
        <span>පුස්තකාලයාධිපති: {schoolProfile.librarianName}</span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '7.5pt' }}>
        <thead>
          <tr style={{ backgroundColor: softHeaderBg }}>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '11%' }}>දිනය / Date</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '13%' }}>පැමිණි සිසුන්</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '12%' }}>නිකුත් කළ පොත්</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '12%' }}>භාරගත් පොත්</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '12%' }}>ප්‍රමාද පොත්</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '12%' }}>නව පාඨකයන්</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '18%' }}>විශේෂ සටහන්</th>
            <th style={{ border: `0.8px solid ${borderDark}`, padding: '1.4mm', width: '10%' }}>අත්සන</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 23 }).map((_, idx) => (
            <tr key={idx}>
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm', textAlign: 'center', fontFamily: 'monospace', color: '#6B7280' }}>{idx + 1}</td>
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
              <td style={{ border: `0.6px solid ${borderLight}`, height: '8.8mm' }} />
            </tr>
          ))}
          <tr style={{ backgroundColor: softHeaderBg, fontWeight: 700 }}>
            <td style={{ border: `0.8px solid ${borderDark}`, height: '9mm', textAlign: 'center' }}>මුළු එකතුව</td>
            <td style={{ border: `0.8px solid ${borderDark}`, height: '9mm' }} />
            <td style={{ border: `0.8px solid ${borderDark}`, height: '9mm' }} />
            <td style={{ border: `0.8px solid ${borderDark}`, height: '9mm' }} />
            <td style={{ border: `0.8px solid ${borderDark}`, height: '9mm' }} />
            <td style={{ border: `0.8px solid ${borderDark}`, height: '9mm' }} />
            <td colSpan={2} style={{ border: `0.8px solid ${borderDark}`, height: '9mm' }} />
          </tr>
        </tbody>
      </table>
    </div>
  );
};
