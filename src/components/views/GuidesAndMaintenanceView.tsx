import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, LifeBuoy, Printer, Send, Wrench } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { MAINTENANCE_AND_HELP_FAQ, OPERATIONAL_GUIDES } from '../../data/checklistAndWizard';
import type { SupportTicket } from '../../types/library';
import { triggerExactScalePrint } from '../../utils/pdfExport';

interface GuidesAndMaintenanceViewProps {
  mode: 'guides' | 'maintenance';
  onPreparePrintPortal: (node: React.ReactNode) => void;
}

const TICKET_CATEGORY_LABELS: Record<SupportTicket['category'], string> = {
  password_reset: 'මුරපද නැවත සැකසීමේ සහාය (Password Reset)',
  technical: 'තාක්ෂණික ගැටලුවක් (Technical Issue)',
  training: 'පුහුණු / ක්‍රමවේද සහාය (Library Training Help)',
  maintenance: 'පද්ධති නඩත්තු සහාය (System Maintenance)',
};

const TICKET_STATUS_LABELS: Record<SupportTicket['status'], { labelSi: string; className: string }> = {
  open: { labelSi: 'විවෘතයි · Open', className: 'text-amber-700' },
  in_progress: { labelSi: 'විමර්ශනය වෙමින් · In Progress', className: 'text-blue-700' },
  resolved: { labelSi: 'විසඳා ඇත · Resolved', className: 'text-emerald-700' },
};

export const GuidesAndMaintenanceView: React.FC<GuidesAndMaintenanceViewProps> = ({
  mode,
  onPreparePrintPortal,
}) => {
  const {
    user,
    emailVerified,
    schoolProfile,
    systemSettings,
    mySupportTickets,
    submitSupportTicket,
  } = useLibrary();

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [ticketCategory, setTicketCategory] = useState<SupportTicket['category']>('technical');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketFeedback, setTicketFeedback] = useState<string | null>(null);

  const activeGuide =
    OPERATIONAL_GUIDES.find((g) => g.periodId === period) || OPERATIONAL_GUIDES[0];

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const subjectTrimmed = ticketSubject.trim();
    const messageTrimmed = ticketMessage.trim();
    if (!subjectTrimmed || !messageTrimmed) {
      setTicketFeedback('කරුණාකර මාතෘකාව සහ විස්තරය සම්පූර්ණ කරන්න.');
      return;
    }
    setSubmittingTicket(true);
    setTicketFeedback(null);
    try {
      const ok = await submitSupportTicket(ticketCategory, subjectTrimmed, messageTrimmed);
      if (ok) {
        setTicketSubject('');
        setTicketMessage('');
        setTicketFeedback('ඔබගේ ඉල්ලීම පද්ධති පරිපාලක වෙත සාර්ථකව යොමු කරන ලදී.');
      }
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handlePrintAllGuides = () => {
    onPreparePrintPortal(
      <div
        className="print-sheet-page"
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '14mm',
          backgroundColor: '#FFFFFF',
          color: '#111827',
          fontFamily: "'Noto Sans Sinhala', 'Plus Jakarta Sans', sans-serif",
          boxSizing: 'border-box',
        }}
      >
        <div style={{ borderBottom: '2px solid #0F5132', paddingBottom: '4mm', marginBottom: '6mm' }}>
          <div style={{ fontSize: '14pt', fontWeight: 700, color: '#0F5132' }}>
            {schoolProfile.schoolName} — පුස්තකාල කාර්ය සටහන් මාර්ගෝපදේශය
          </div>
          <div style={{ fontSize: '9pt', color: '#4B5563' }}>
            Daily, Weekly & Monthly Manual Library Circulation Guide
          </div>
        </div>
        {OPERATIONAL_GUIDES.map((g) => (
          <div key={g.periodId} style={{ marginBottom: '7mm' }}>
            <div
              style={{
                fontSize: '11pt',
                fontWeight: 700,
                backgroundColor: '#F3F4F6',
                padding: '2mm 3mm',
                border: '0.8px solid #CBD5E1',
                marginBottom: '2.5mm',
              }}
            >
              {g.titleSi} ({g.titleEn})
            </div>
            {g.tasks.map((t, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: '8.8pt',
                  marginBottom: '2mm',
                  paddingLeft: '3mm',
                  lineHeight: 1.5,
                }}
              >
                <strong>
                  0{idx + 1}. {t.titleSi}
                </strong>{' '}
                — {t.detailSi} <span style={{ color: '#4B5563' }}>({t.timeHintSi})</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
    triggerExactScalePrint();
  };

  if (mode === 'guides') {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              දෛනික, සතිපතා සහ මාසික මාර්ගෝපදේශ
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              පුස්තකාල කාඩ්පත් ක්‍රමය දිනපතා පිළිවෙළකට ක්‍රියාත්මක කිරීම සඳහා ප්‍රායෝගික කාලසටහන.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrintAllGuides}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            මේස මාර්ගෝපදේශය මුද්‍රණය කරන්න
          </button>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {OPERATIONAL_GUIDES.map((g) => (
            <button
              key={g.periodId}
              type="button"
              onClick={() => setPeriod(g.periodId)}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                period === g.periodId
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g.titleSi}
            </button>
          ))}
        </div>

        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <div className="text-xs font-mono text-[#0F5132]">{activeGuide.titleEn}</div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">{activeGuide.titleSi}</h2>
            <p className="text-sm text-slate-600 mt-1">{activeGuide.subtitleSi}</p>
          </div>
          <div className="divide-y divide-slate-100">
            {activeGuide.tasks.map((task, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    0{idx + 1}. {task.titleSi}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{task.detailSi}</p>
                </div>
                <span className="text-xs font-mono text-slate-500 shrink-0 sm:text-right">
                  {task.timeHintSi}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Maintenance, Admin Support & Help Section
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 text-[#0F5132] mb-1">
          <Wrench className="w-4 h-4" />
          <span className="text-xs font-mono font-semibold">MAINTENANCE, SUPPORT & HELP</span>
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          නඩත්තු, අධීක්ෂණ සහ පරිපාලක සහාය
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          කාඩ්පත් ක්‍රමය දිගුකාලීනව පවත්වාගෙන යාම, වාර්ෂික තොග සමීක්ෂණය සහ පද්ධති පරිපාලක වෙත සහාය ඉල්ලීම් යොමු කිරීම.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'කාඩ්පත් හා සාක්කු නඩත්තුව',
            points: [
              'මාසිකව ඉරුණු Book Pockets නව සාක්කුවකින් ප්‍රතිස්ථාපනය කරන්න.',
              'Date Due Slip පිරුණු විට ඉහළ දාරයෙන් ගලවා නව පත්‍රිකාවක් අලවන්න.',
              'Book Card එකේ පේළි පිරුණු විට පිටුපස භාවිත කර, ඉන්පසු "Card #2" ලෙස නව කාඩ්පතක් සකසන්න.',
            ],
          },
          {
            title: 'පාලන අධීක්ෂණය (Supervision)',
            points: [
              'සෑම මාස අවසානයකම Issued Tray කාඩ්පත් ගණන සහ Return/Issue ලේඛන සසඳන්න.',
              'වාර අවසාන නිවාඩුවට සතියකට පෙර සියලු පොත් ආපසු ගෙන්වාගන්න.',
              'වසරකට වරක් Stock Verification Sheet භාවිතයෙන් සම්පූර්ණ පොත් තොග සමීක්ෂණය සිදු කරන්න.',
            ],
          },
          {
            title: 'ශිෂ්‍ය සහායක කණ්ඩායම',
            points: [
              '9–11 ශ්‍රේණිවලින් ශිෂ්‍ය පුස්තකාල සහායකයන් 4–6 ක් පුහුණු කරන්න.',
              'පොත් රාක්කයට යොමු කිරීම (Reshelving) සහ Pockets ඇලවීම සඳහා ඔවුන්ගේ සහාය ගන්න.',
              'Accession Register සහ Lost Book Register සටහන් සෑම විටම පුස්තකාලයාධිපති විසින්ම සිදු කරන්න.',
            ],
          },
        ].map((card) => (
          <div key={card.title} className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">{card.title}</h2>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              {card.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#0F5132] font-bold">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Contact System Admin / Submit Support Ticket */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-[#0F5132]" />
            <h2 className="text-base font-bold text-slate-900">
              පද්ධති පරිපාලක සහාය සහ නඩත්තු ඉල්ලීම් (Contact System Admin)
            </h2>
          </div>
          {systemSettings.supportEmail && (
            <div className="text-xs text-slate-500 font-mono">
              සෘජු විද්‍යුත් තැපෑල: {systemSettings.supportEmail}
              {systemSettings.supportPhone ? ` · ${systemSettings.supportPhone}` : ''}
            </div>
          )}
        </div>

        {user && emailVerified ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <form onSubmit={(e) => void handleSubmitTicket(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ඉල්ලීමේ වර්ගය (Category)
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value as SupportTicket['category'])}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                >
                  {(Object.keys(TICKET_CATEGORY_LABELS) as SupportTicket['category'][]).map((cat) => (
                    <option key={cat} value={cat}>
                      {TICKET_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  මාතෘකාව (Subject)
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="උදා: මුරපද නැවත සැකසීම / පාසල් දත්ත යාවත්කාලීන සහාය"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  විස්තරය (Message)
                </label>
                <textarea
                  rows={4}
                  maxLength={1500}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="ඔබට අවශ්‍ය තාක්ෂණික හෝ පුස්තකාල සැකසුම් සහාය පැහැදිලිව සඳහන් කරන්න..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                />
              </div>

              {ticketFeedback && (
                <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#0F5132]" />
                  <span>{ticketFeedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submittingTicket}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingTicket ? 'යොමු කරමින් පවතී...' : 'පරිපාලක වෙත යොමු කරන්න'}
              </button>
            </form>

            {/* Submitted Tickets History */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900">
                  ඔබ යොමු කළ ඉල්ලීම් ({mySupportTickets.length})
                </h3>
                <span className="text-[11px] text-slate-500">Live Status</span>
              </div>
              {mySupportTickets.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  තවමත් පරිපාලක වෙත ඉල්ලීම් යොමු කර නොමැත.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {mySupportTickets.map((t) => {
                    const statusMeta = TICKET_STATUS_LABELS[t.status] || TICKET_STATUS_LABELS.open;
                    return (
                      <div
                        key={t.ticketId}
                        className="bg-white border border-slate-200 rounded-lg p-3 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-semibold text-slate-900 leading-snug">
                            {t.subject}
                          </div>
                          <span className={`text-[11px] font-semibold shrink-0 ${statusMeta.className}`}>
                            {statusMeta.labelSi}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {TICKET_CATEGORY_LABELS[t.category]}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{t.message}</p>
                        {t.adminNote && (
                          <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-[#0F5132]">
                            <span className="font-semibold">පරිපාලක පිළිතුර: </span>
                            {t.adminNote}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 leading-relaxed">
            පද්ධති පරිපාලක වෙත සෘජු සහාය ඉල්ලීම් (Support Tickets) යොමු කිරීම සඳහා සත්‍යාපනය කළ පාසල් ගිණුමකින් පිවිසිය යුතුය. හදිසි මුරපද සහාය සඳහා පිවිසුම් තිරයේ ඇති &ldquo;මුරපදය අමතකද?&rdquo; පහසුකම භාවිත කරන්න.
          </div>
        )}
      </section>

      {/* Help / FAQ */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <HelpCircle className="w-4 h-4 text-[#0F5132]" />
          <h2 className="text-base font-bold text-slate-900">
            නිතර අසනු ලබන ප්‍රශ්න සහ තාක්ෂණික උපදෙස් (Help & Troubleshooting)
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {MAINTENANCE_AND_HELP_FAQ.map((item, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-sm font-semibold text-slate-900">
                0{idx + 1}. {item.qSi}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.aSi}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
