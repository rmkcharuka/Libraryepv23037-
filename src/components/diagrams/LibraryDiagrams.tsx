import React, { useState } from 'react';

interface DiagramProps {
  diagramId: 'dewey-shelf' | 'card-anatomy' | 'issue-return-flow' | 'filing-trays';
}

export const LibraryDiagram: React.FC<DiagramProps> = ({ diagramId }) => {
  const [selectedPart, setSelectedPart] = useState<string>('pocket');

  if (diagramId === 'dewey-shelf') {
    const books = [
      { code: '500', author: 'SIL', acc: '0102', color: '#E2E8F0', title: 'විද්‍යා හැඳින්වීම' },
      { code: '510', author: 'PER', acc: '0114', color: '#D1FAE5', title: 'ගණිතය 9 ශ්‍රේණිය' },
      { code: '530', author: 'GUN', acc: '0241', color: '#DBEAFE', title: 'භෞතික විද්‍යාව' },
      { code: '530', author: 'PER', acc: '0412', color: '#DBEAFE', title: 'සරල භෞතික විද්‍යාව' },
      { code: '540', author: 'JAY', acc: '0308', color: '#FEF3C7', title: 'රසායන විද්‍යාව' },
      { code: '580', author: 'BAN', acc: '0510', color: '#DCFCE7', title: 'ශාක විද්‍යාව' },
    ];

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 my-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              රූප සටහන: රාක්කයක පොත් පෙළගැස්වීමේ නිවැරදි ක්‍රමය (Left → Right)
            </h4>
            <p className="text-xs text-slate-500">
              Classification Number ආරෝහණ පිළිවෙළට → සමාන අංක ඇති විට කර්තෘගේ මුල් අකුරු අනුව (GUN → PER)
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600">රාක්කය S-05 · 500 විද්‍යාව සහ ගණිතය</span>
        </div>

        <div className="border border-slate-300 rounded-lg bg-[#FAF8F5] p-4 overflow-x-auto">
          <div className="flex items-end gap-2 min-w-[540px] border-b-8 border-[#785A3C] pb-0 px-2">
            {books.map((bk) => (
              <div
                key={bk.acc}
                className="flex flex-col justify-between w-16 h-44 rounded-t border border-slate-400 p-1.5 shadow-xs"
                style={{ backgroundColor: bk.color }}
              >
                <div className="text-[10px] font-medium text-slate-800 leading-tight text-center break-words">
                  {bk.title}
                </div>
                <div className="bg-white border border-slate-500 rounded-xs px-1 py-1 text-center font-mono text-[10px] leading-tight text-slate-900 mb-3">
                  <div className="font-bold">{bk.code}</div>
                  <div>{bk.author}</div>
                  <div className="text-[8px] text-slate-600">{bk.acc}</div>
                </div>
              </div>
            ))}
            {/* Bookend + 25% growth space */}
            <div className="w-3 h-28 bg-slate-700 rounded-t-xs ml-1" title="Bookend" />
            <div className="flex-1 h-32 border border-dashed border-slate-300 rounded flex items-center justify-center text-center px-3 text-xs text-slate-500">
              25% හිස් ඉඩ
              <br />
              (නව පොත් සඳහා)
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 px-2">
            <span className="font-semibold text-[#0F5132]">← වමේ සිට දකුණට (500 → 580)</span>
            <span className="font-mono">Spine Label උස: පහළින් 25 mm ඉහළින්</span>
          </div>
        </div>
      </div>
    );
  }

  if (diagramId === 'card-anatomy') {
    const parts: Record<string, { title: string; desc: string; size: string }> = {
      pocket: {
        title: 'Book Pocket (පොත් සාක්කුව)',
        desc: 'පොතේ පිටුපස ඇතුළු කවරයේ අලවයි. පොත රාක්කයේ ඇති විට Book Card එක මෙහි බහා තැබේ.',
        size: '88 × 112 mm (180 GSM)',
      },
      card: {
        title: 'Book Card (පොත් කාඩ්පත)',
        desc: 'පොත නිකුත් කළ විට ඉවතට ගෙන පාඨක අංකය හා දින සටහන් කර පුස්තකාල කාඩ්පත් පෙට්ටියේ තබයි.',
        size: '75 × 125 mm (220 GSM)',
      },
      slip: {
        title: 'Date Due Slip (භාරදිය යුතු දින පත්‍රිකාව)',
        desc: 'පොතේ අවසාන නිදහස් පිටුවේ ඉහළ දාරයෙන් පමණක් අලවයි. පාඨකයාට ආපසු දිය යුතු දිනය මෙහි සටහන් කෙරේ.',
        size: '75 × 125 mm (80 GSM)',
      },
      label: {
        title: 'Book Spine Label (පොත් කොඳු ලේබලය)',
        desc: 'පොතේ කොඳු පිටේ පහළින් 25 mm ඉහළින් අලවා ටේප් ආවරණය කරයි.',
        size: '38 × 25 mm (Sticker)',
      },
    };

    const current = parts[selectedPart] || parts.pocket;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 my-5">
        <h4 className="text-sm font-semibold text-slate-900 mb-1">
          අන්තර්ක්‍රියාකාරී රූප සටහන: පොතක් ඇතුළත කාඩ්පත් අංග සවි කරන ස්ථාන
        </h4>
        <p className="text-xs text-slate-500 mb-4">
          විස්තර බැලීමට පහත එක් එක් අංගය මත ක්ලික් කරන්න.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="lg:col-span-2 grid grid-cols-2 border-2 border-slate-700 rounded-lg bg-[#FDFBF7] p-4 gap-4">
            {/* Left page: Flyleaf with Date Due Slip */}
            <div className="border-r border-slate-300 pr-4 flex flex-col items-center">
              <span className="text-[11px] text-slate-500 mb-2">අවසාන නිදහස් පිටුව (Flyleaf)</span>
              <button
                type="button"
                onClick={() => setSelectedPart('slip')}
                className={`w-36 h-48 border rounded p-2 text-left transition-colors ${
                  selectedPart === 'slip'
                    ? 'border-[#0F5132] bg-emerald-50/70 ring-2 ring-[#0F5132]/25'
                    : 'border-slate-400 bg-white hover:border-slate-600'
                }`}
              >
                <div className="text-[9px] text-slate-500 border-b border-dashed border-slate-400 pb-1 mb-1">
                  මැලියම් තීරුව (10 mm)
                </div>
                <div className="text-[10px] font-bold text-center text-slate-900">DATE DUE SLIP</div>
                <div className="text-[9px] text-center text-slate-600 mb-2">භාරදිය යුතු දිනය</div>
                <div className="space-y-1.5">
                  <div className="h-2.5 border-b border-slate-300 text-[8px] font-mono">2026-05-18</div>
                  <div className="h-2.5 border-b border-slate-300" />
                  <div className="h-2.5 border-b border-slate-300" />
                  <div className="h-2.5 border-b border-slate-300" />
                </div>
              </button>
            </div>

            {/* Right inside back cover: Book Pocket + Book Card */}
            <div className="flex flex-col items-center">
              <span className="text-[11px] text-slate-500 mb-2">පිටුපස ඇතුළු කවරය (Inside Back Cover)</span>
              <div className="relative w-40 h-48 flex flex-col items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedPart('card')}
                  className={`w-32 h-36 border rounded-t p-2 text-left z-10 -mb-20 transition-colors ${
                    selectedPart === 'card'
                      ? 'border-[#0F5132] bg-emerald-50 ring-2 ring-[#0F5132]/25'
                      : 'border-slate-500 bg-[#FFFDF7] hover:border-slate-700'
                  }`}
                >
                  <div className="text-[9px] font-bold text-slate-900">BOOK CARD</div>
                  <div className="text-[8px] font-mono text-slate-600">ACC-00248</div>
                  <div className="text-[8px] text-slate-700 truncate">මඩොල් දූව</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPart('pocket')}
                  className={`w-36 h-28 border-2 rounded-b p-2 flex flex-col justify-end text-center z-20 transition-colors ${
                    selectedPart === 'pocket'
                      ? 'border-[#0F5132] bg-[#F3EAD8] ring-2 ring-[#0F5132]/25'
                      : 'border-amber-800/50 bg-[#F5EFE2] hover:border-amber-800'
                  }`}
                >
                  <div className="text-[10px] font-semibold text-slate-900">BOOK POCKET</div>
                  <div className="text-[8px] text-slate-600">පොත් සාක්කුව</div>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPart('label')}
                className={`mt-3 px-3 py-1 border rounded text-[10px] font-mono transition-colors ${
                  selectedPart === 'label'
                    ? 'border-[#0F5132] bg-emerald-50 text-[#0F5132] font-semibold'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500'
                }`}
              >
                Spine Label: 891.483 WIC
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="text-xs font-mono text-[#0F5132] mb-1">{current.size}</div>
            <h5 className="text-sm font-semibold text-slate-900 mb-2">{current.title}</h5>
            <p className="text-xs text-slate-600 leading-relaxed">{current.desc}</p>
          </div>
        </div>
      </div>
    );
  }

  if (diagramId === 'issue-return-flow') {
    const steps = [
      { no: '01', title: 'Reader Card පරීක්ෂාව', sub: 'අනන්‍යතාව සහ සීමාව' },
      { no: '02', title: 'Book Card ඉවත් කිරීම', sub: 'Book Pocket තුළින්' },
      { no: '03', title: 'දින සටහන් කිරීම', sub: 'Book Card + Due Slip' },
      { no: '04', title: 'Issued Tray ගොනුව', sub: 'Due Date අනුව තැබීම' },
    ];
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 my-5">
        <h4 className="text-sm font-semibold text-slate-900 mb-3">
          පොත් නිකුත් කිරීමේ කාඩ්පත් චක්‍රය (Manual Circulation Flow)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {steps.map((st) => (
            <div key={st.no} className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70">
              <div className="text-xs font-mono font-semibold text-[#0F5132] mb-1">පියවර {st.no}</div>
              <div className="text-sm font-semibold text-slate-900">{st.title}</div>
              <div className="text-xs text-slate-600 mt-0.5">{st.sub}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // filing-trays
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 my-5">
      <h4 className="text-sm font-semibold text-slate-900 mb-1">
        රූප සටහන: Due Date කාඩ්පත් පෙට්ටිය (Issued Circulation Tray)
      </h4>
      <p className="text-xs text-slate-500 mb-4">
        අද දිනයට පෙර දිනවල ඉතිරිව ඇති කාඩ්පත් ක්ෂණිකව Overdue ලෙස හඳුනාගත හැකිය.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
        {[
          { label: 'OVERDUE', count: 'ප්‍රමාද (3)', tone: 'border-red-300 bg-red-50 text-red-900' },
          { label: 'දිනය 14', count: 'කාඩ්පත් 8', tone: 'border-slate-300 bg-white text-slate-800' },
          { label: 'දිනය 18 (අද)', count: 'කාඩ්පත් 12', tone: 'border-[#0F5132] bg-emerald-50 text-[#0F5132]' },
          { label: 'දිනය 21', count: 'කාඩ්පත් 15', tone: 'border-slate-300 bg-white text-slate-800' },
          { label: 'දිනය 25', count: 'කාඩ්පත් 9', tone: 'border-slate-300 bg-white text-slate-800' },
        ].map((tab) => (
          <div key={tab.label} className={`border rounded-lg p-3 ${tab.tone}`}>
            <div className="text-xs font-mono font-bold">{tab.label}</div>
            <div className="text-xs mt-1">{tab.count}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
