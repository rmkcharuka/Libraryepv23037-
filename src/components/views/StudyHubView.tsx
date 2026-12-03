import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  HelpCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { GuidesAndMaintenanceView } from './GuidesAndMaintenanceView';
import { TrainingView } from './TrainingView';

interface StudyHubViewProps {
  onPreparePrintPortal: (node: React.ReactNode) => void;
}

const SIMULATOR_STEPS = [
  {
    step: 1,
    titleSi: 'පොත සහ පාඨක කාඩ්පත පරීක්ෂාව',
    detailSi:
      'සිසුවා තෝරාගත් පොතේ පිටුපස කවරයේ ඇති Book Pocket එකෙන් Book Punch Card (75×125 mm) පිටතට ගෙන සිසුවාගේ Reader Card එක සමඟ ගළපා බලන්න.',
    actionNoteSi: 'පොතට හානි නොමැති බවත් පාඨකයාට ප්‍රමාද පොත් නොමැති බවත් තහවුරු කරන්න.',
  },
  {
    step: 2,
    titleSi: 'නිකුත් කළ දිනය හා භාරදෙන දිනය සටහන් කිරීම',
    detailSi:
      'Book Punch Card එකේ සහ පොතේ අවසන් පිටුවේ අලවා ඇති Date Due Slip එකේ අද දිනය සහ ආපසු භාරදිය යුතු දිනය (සාමාන්‍යයෙන් දින 14ක්) සටහන් කරන්න.',
    actionNoteSi: 'සිසුවාගේ Reader ID එක Book Card එකේ පැහැදිලිව ලියා MoE Issue Register එකේ ද සටහන් කරන්න.',
  },
  {
    step: 3,
    titleSi: 'පන්ච් කාඩ් පෙට්ටියේ දින ටැබයට ගොනු කිරීම',
    detailSi:
      'පොත සිසුවා අතට දී, Book Punch Card එක පුස්තකාල මේසයේ ඇති පන්ච් කාඩ් පෙට්ටියේ (Tray) අදාළ භාරදිය යුතු දිනය (01–31 Date Divider) පිටුපසින් තබා කූරෙන් අමුණන්න.',
    actionNoteSi: 'මෙමගින් දිනපතා ප්‍රමාද වන පොත් තත්පර කිහිපයකින් හඳුනාගත හැකිය.',
  },
  {
    step: 4,
    titleSi: 'පොත ආපසු භාරගැනීම (Return)',
    detailSi:
      'සිසුවා පොත ගෙන ආ විට Date Due Slip එකේ දිනය බලා පන්ච් කාඩ් පෙට්ටියේ එම දින ටැබයෙන් Book Card එක ගෙන භාරගත් දිනය සටහන් කර Book Pocket එකට නැවත දමන්න.',
    actionNoteSi: 'Return Register එකේ සටහන් කර පොත DDC අංකය අනුව නියමිත රාක්කයේ තබන්න.',
  },
];

const GLOSSARY_ITEMS = [
  {
    term: 'පරිග්‍රහණ ලේඛනය (Accession Register)',
    meaning:
      'අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛයට අනුව පුස්තකාලයට ලැබෙන සෑම පොතක්ම අනුක්‍රමික අංකයක් (Accession No) යටතේ ස්ථිරව ලියාපදිංචි කරන ප්‍රධාන තොග පොතයි. ප්‍රවේශ අංක කිසිවිටෙක නැවත භාවිත නොකෙරේ.',
  },
  {
    term: 'පන්ච් කාඩ් ක්‍රමය (Punch / Manual Card System)',
    meaning:
      'පරිගණක හෝ විදුලිය නොමැතිව Book Card, Book Pocket, Reader Card සහ 1–31 Date Divider පෙට්ටියක් භාවිතයෙන් පොත් බැහැර දීම් පාලනය කරන සාම්ප්‍රදායික විශ්වාසදායී ක්‍රමයයි.',
  },
  {
    term: 'DDC වර්ගීකරණ අංකය (Dewey Decimal Classification)',
    meaning:
      '000 සිට 900 දක්වා විෂය කාණ්ඩ අනුව පොත් රාක්කවල පිළිවෙළට ඇසිරීමට භාවිත කරන ජාත්‍යන්තර අංක ක්‍රමයයි (උදා: 500 විද්‍යාව, 891.48 සිංහල සාහිත්‍යය).',
  },
  {
    term: 'වාර්ෂික පොත් තොග සමීක්ෂණය (Board of Survey)',
    meaning:
      'වසරකට වරක් විදුහල්පති පත්කරන කමිටුවක් මගින් පරිග්‍රහණ ලේඛනයට අනුව රාක්කවල ඇති පොත් භෞතිකව ගණනය කර තහවුරු කිරීමයි.',
  },
  {
    term: 'පොත් කපා හැරීම / ඉවත් කිරීම (Write-Off / Condemnation)',
    meaning:
      'පරිහරණයට නුසුදුසු හෝ නැතිවූ පොත් පුස්තකාල කමිටු නිර්දේශය හා විදුහල්පති අනුමැතිය මත නිල වශයෙන් තොගයෙන් ඉවත් කිරීමේ ක්‍රියාවලියයි.',
  },
  {
    term: 'GSM කඩදාසි ඝනකම (Grams per Square Meter)',
    meaning:
      'කඩදාසියක ඝනකම මනින ඒකකයයි. සාමාන්‍ය A4 = 80 GSM, තොග ලේඛන = 100 GSM, Book Pocket = 180 GSM, Book/Reader Punch Cards = 220–250 GSM.',
  },
];

const MOE_CIRCULAR_PILLARS = [
  {
    titleSi: '1. ස්ථිර තොග පොත (Accession Register)',
    points: [
      'මිලදී ගන්නා, අමාත්‍යාංශයෙන් ලැබෙන හා පරිත්‍යාග සියලු පොත්වලට අඛණ්ඩ ප්‍රවේශ අංක (1, 2, 3...) ලබාදෙන්න.',
      'පොතක් ඉවත් කළද එම ප්‍රවේශ අංකය නව පොතකට කිසිවිටෙක නැවත භාවිත නොකරන්න.',
      'පිටු 100–200 ක් 100 GSM A4 ලෙජර් කඩදාසියේ මුද්‍රණය කර ඝන කවරයකින් බැඳ භාවිත කරන්න.',
    ],
  },
  {
    titleSi: '2. දෛනික බැහැර දීම් සහ පන්ච් කාඩ් පෙට්ටිය',
    points: [
      'සෑම පොතක්ම පිටුපස Book Pocket, Book Card, Date Due Slip සහ කොඳු DDC ලේබලය සමඟ සූදානම් කරන්න.',
      'නිකුත් කළ පොත්වල කාඩ්පත් 01–31 දින බෙදුම් (Date Dividers) පිටුපසින් තබා දිනපතා ප්‍රමාද පොත් පරීක්ෂා කරන්න.',
      'සෑම දිනකම අවසානයේ දෛනික පැමිණීම් හා බැහැර දීම් සාරාංශය (Daily Activity Sheet) සටහන් කරන්න.',
    ],
  },
  {
    titleSi: '3. වාර්ෂික තොග සමීක්ෂණය (Board of Survey)',
    points: [
      'වසර අවසානයේදී බැහැර දුන් සියලු පොත් ආපසු කැඳවා රාක්කයෙන් රාක්කය තොග සමීක්ෂණ පත්‍රිකාවේ ලකුණු කරන්න.',
      'සමීක්ෂණ මණ්ඩලය, පුස්තකාලයාධිපති සහ විදුහල්පති අත්සන් සහිතව වාර්තාව ගොනු කරන්න.',
    ],
  },
  {
    titleSi: '4. පොත් ඉවත් කිරීම (Write-Off) සහ පරිත්‍යාග',
    points: [
      'ඉරී ගිය, පිටු අඩු හෝ යල්පැන ගිය පොත් Write-Off Register එකට ඇතුළත් කර පුස්තකාල කමිටු හා විදුහල්පති අනුමැතිය ලබාගන්න.',
      'පරිත්‍යාග පොත් සඳහා Donation Register එක සහ පුවත්පත්/සඟරා සඳහා Periodicals Register එක වෙනම නඩත්තු කරන්න.',
    ],
  },
];

export const StudyHubView: React.FC<StudyHubViewProps> = ({ onPreparePrintPortal }) => {
  const { trainingStats } = useLibrary();
  const [activeTab, setActiveTab] = useState<'basics' | 'lessons' | 'circular-guide'>('basics');
  const [simStep, setSimStep] = useState(0);
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ITEMS;
    return GLOSSARY_ITEMS.filter(
      (g) => g.term.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs font-mono font-semibold text-[#0F5132]">
          SEPARATE STUDY &amp; TRAINING SECTION
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">
          අධ්‍යයන සහ පුහුණු අංශය
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          පුස්තකාල කළමනාකරණය පිළිබඳ පූර්ව දැනුමක් නොමැති ගුරුවරුන්ට හා පුස්තකාලයාධිපතිවරුන්ට පන්ච් කාඩ් ක්‍රමය සහ අධ්‍යාපන අමාත්‍යාංශ චක්‍රලේඛ නීති මුල සිට සරලව ඉගෙන ගැනීමට වෙන් කළ අංශය.
        </p>
      </div>

      {/* Clean 3-Tab Study Switcher */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('basics')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'basics'
              ? 'border-[#0F5132] text-[#0F5132]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          පන්ච් කාඩ් මූලික දැනුම සහ අනුරූපකය
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lessons')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'lessons'
              ? 'border-[#0F5132] text-[#0F5132]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          පාඩම් මාලාව ({trainingStats.completedCount}/{trainingStats.totalCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('circular-guide')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'circular-guide'
              ? 'border-[#0F5132] text-[#0F5132]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          MoE චක්‍රලේඛ මාර්ගෝපදේශය සහ සහාය
        </button>
      </div>

      {activeTab === 'basics' && (
        <div className="space-y-6">
          {/* Interactive 4-Step Punch-Card Circulation Simulator */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  පන්ච් කාඩ් ක්‍රමය ක්‍රියාත්මක වන ආකාරය (පියවර 4)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  පහත පියවර එකින් එක ක්ලික් කර පොතක් නිකුත් කිරීමේ සිට නැවත භාරගැනීම දක්වා ක්‍රියාවලිය ඉගෙන ගන්න.
                </p>
              </div>
              <span className="text-xs font-mono text-[#0F5132] font-semibold">
                පියවර {simStep + 1} / {SIMULATOR_STEPS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {SIMULATOR_STEPS.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setSimStep(idx)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    simStep === idx
                      ? 'bg-[#0F5132] text-white border-[#0F5132]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className={`text-[11px] font-mono ${simStep === idx ? 'text-emerald-200' : 'text-slate-400'}`}>
                    STEP 0{st.step}
                  </div>
                  <div className="text-xs font-bold mt-0.5 leading-snug">{st.titleSi}</div>
                </button>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="text-sm font-bold text-slate-900">
                {SIMULATOR_STEPS[simStep].step}. {SIMULATOR_STEPS[simStep].titleSi}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {SIMULATOR_STEPS[simStep].detailSi}
              </p>
              <div className="text-xs text-[#0F5132] font-medium pt-1">
                ප්‍රායෝගික උපදෙස: {SIMULATOR_STEPS[simStep].actionNoteSi}
              </div>
            </div>
          </div>

          {/* Plain-Sinhala Library Glossary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#0F5132]" />
                <h2 className="text-base font-bold text-slate-900">
                  පුස්තකාල පදමාලාව (සරල සිංහල අර්ථ දැක්වීම්)
                </h2>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="වචනයක් සොයන්න (උදා: GSM, DDC)..."
                  value={glossaryQuery}
                  onChange={(e) => setGlossaryQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredGlossary.map((item) => (
                <div
                  key={item.term}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50"
                >
                  <div className="text-xs font-bold text-slate-900">{item.term}</div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.meaning}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'lessons' && <TrainingView />}

      {activeTab === 'circular-guide' && (
        <div className="space-y-6">
          {/* MoE Circular Core Duties Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                අධ්‍යාපන අමාත්‍යාංශ පාසල් පුස්තකාල චක්‍රලේඛ නඩත්තු රාජකාරි
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                පුස්තකාලයාධිපති හෝ භාර ගුරුවරයා විසින් අඛණ්ඩව පවත්වාගත යුතු ප්‍රධාන ලේඛන හා ක්‍රියාපටිපාටි 4
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOE_CIRCULAR_PILLARS.map((pillar) => (
                <div
                  key={pillar.titleSi}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                >
                  <div className="text-sm font-bold text-slate-900">{pillar.titleSi}</div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {pillar.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Maintenance, FAQ & Admin Support Tickets */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>පොදු ගැටළු (FAQ) සහ පරිපාලක සහාය ඉල්ලීම්</span>
            </div>
            <GuidesAndMaintenanceView mode="maintenance" onPreparePrintPortal={onPreparePrintPortal} />
          </div>
        </div>
      )}
    </div>
  );
};
