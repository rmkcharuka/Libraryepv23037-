import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  KeyRound,
  LifeBuoy,
  ScrollText,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { triggerBlobDownload } from '../../utils/pdfExport';

type AdminTab = 'schools' | 'tickets' | 'maintenance' | 'admins-logs';

const FIREBASE_AUTH_PROVIDERS_URL =
  'https://console.firebase.google.com/project/academic-nova-7pz3c/authentication/providers';

export const AdminConsoleView: React.FC = () => {
  const {
    user,
    isAdmin,
    isBootstrapAdmin,
    adminSchools,
    adminTickets,
    adminLogs,
    adminAccounts,
    systemSettings,
    adminSendPasswordReset,
    adminUpdateSystemSettings,
    adminUpdateSchoolStatus,
    adminUpdateTicket,
    adminAddAdminAccount,
    adminRemoveAdminAccount,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState<AdminTab>('schools');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [manualResetEmail, setManualResetEmail] = useState('');
  const [manualResetSchool, setManualResetSchool] = useState('');
  const [sendingResetFor, setSendingResetFor] = useState<string | null>(null);

  // Maintenance settings form state
  const [maintMode, setMaintMode] = useState(systemSettings.maintenanceMode);
  const [announceSi, setAnnounceSi] = useState(systemSettings.announcementSi);
  const [announceEn, setAnnounceEn] = useState(systemSettings.announcementEn);
  const [supportEmail, setSupportEmail] = useState(systemSettings.supportEmail);
  const [supportPhone, setSupportPhone] = useState(systemSettings.supportPhone);

  // Sync form state whenever live Firestore systemSettings updates
  useEffect(() => {
    setMaintMode(systemSettings.maintenanceMode);
    setAnnounceSi(systemSettings.announcementSi);
    setAnnounceEn(systemSettings.announcementEn);
    setSupportEmail(systemSettings.supportEmail);
    setSupportPhone(systemSettings.supportPhone);
  }, [
    systemSettings.maintenanceMode,
    systemSettings.announcementSi,
    systemSettings.announcementEn,
    systemSettings.supportEmail,
    systemSettings.supportPhone,
  ]);

  // Ticket reply drafts
  const [ticketNotes, setTicketNotes] = useState<Record<string, string>>({});
  const [ticketFilter, setTicketFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved'>('all');

  // Add co-admin form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  if (!isAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-3">
        <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">පරිපාලක අවසරය අවශ්‍යයි</h2>
        <p className="text-sm text-slate-600">
          මෙම පද්ධති පරිපාලන සහ නඩත්තු පුවරුවට පිවිසිය හැක්කේ බලයලත් පරිපාලක ගිණුමකට පමණි.
        </p>
      </div>
    );
  }

  const filteredSchools = adminSchools.filter(
    (s) =>
      s.schoolName.toLowerCase().includes(schoolSearch.toLowerCase()) ||
      s.schoolEmail.toLowerCase().includes(schoolSearch.toLowerCase()) ||
      s.district.toLowerCase().includes(schoolSearch.toLowerCase()) ||
      s.schoolCode.toLowerCase().includes(schoolSearch.toLowerCase())
  );

  const openTicketCount = adminTickets.filter((t) => t.status !== 'resolved').length;
  const filteredTickets =
    ticketFilter === 'all' ? adminTickets : adminTickets.filter((t) => t.status === ticketFilter);

  const handleDispatchReset = async (email: string, schoolName: string, key: string) => {
    setSendingResetFor(key);
    await adminSendPasswordReset(email, schoolName);
    setSendingResetFor(null);
  };

  const handleManualReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualResetEmail.trim()) return;
    setSendingResetFor('manual');
    const res = await adminSendPasswordReset(manualResetEmail, manualResetSchool || 'Manual Reset');
    setSendingResetFor(null);
    if (res.ok) {
      setManualResetEmail('');
      setManualResetSchool('');
    }
  };

  const handleSaveMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminUpdateSystemSettings({
      maintenanceMode: maintMode,
      announcementSi: announceSi,
      announcementEn: announceEn,
      supportEmail,
      supportPhone,
    });
  };

  const csvCell = (val: string | number) => {
    const raw = String(val ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };

  const handleExportSchoolsCsv = () => {
    const rows = [
      '\uFEFFSchool Name,English Name,Code,District,Librarian,Email,Phone,Total Books,Students,Teachers,Status,Owner UID',
      ...adminSchools.map((s) =>
        [
          csvCell(s.schoolName),
          csvCell(s.schoolNameEn),
          csvCell(s.schoolCode),
          csvCell(s.district),
          csvCell(s.librarianName),
          csvCell(s.schoolEmail),
          csvCell(s.schoolPhone),
          s.totalBooks,
          s.totalStudents,
          s.totalTeachers,
          csvCell(s.accountStatus),
          csvCell(s.ownerId),
        ].join(',')
      ),
    ].join('\n');
    triggerBlobDownload(
      new Blob([rows], { type: 'text/csv;charset=utf-8' }),
      'SLMS_Registered_Schools_Backup.csv'
    );
  };

  const handleExportFullJson = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      exportedBy: user?.email,
      systemSettings,
      schoolsCount: adminSchools.length,
      schools: adminSchools,
      tickets: adminTickets,
      auditLogs: adminLogs,
    };
    triggerBlobDownload(
      new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }),
      'SLMS_System_Maintenance_Backup.json'
    );
  };

  const handleAddCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    await adminAddAdminAccount(newAdminUid, newAdminEmail, newAdminName);
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminName('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Key System Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-[#0F5132]">
            System Administration & Maintenance · {user?.email}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-0.5">
            පද්ධති පරිපාලන සහ නඩත්තු පුවරුව
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            ලියාපදිංචි පාසල් අධීක්ෂණය, මුරපද Reset සබැඳි යැවීම, සහාය ඉල්ලීම් විසඳීම සහ පද්ධති උපස්ථ (Backup) කළමනාකරණය.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm shrink-0">
          <div>
            <div className="text-xs text-slate-500">ලියාපදිංචි පාසල්</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900">
              {adminSchools.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div>
            <div className="text-xs text-slate-500">විවෘත සහාය ඉල්ලීම්</div>
            <div className="text-xl font-bold font-mono tabular-nums text-amber-700">
              {openTicketCount}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div>
            <div className="text-xs text-slate-500">පද්ධති තත්ත්වය</div>
            <div
              className={`text-sm font-bold ${
                systemSettings.maintenanceMode ? 'text-amber-700' : 'text-[#0F5132]'
              }`}
            >
              {systemSettings.maintenanceMode ? 'නඩත්තු ප්‍රකාරය' : 'සක්‍රීයයි (Active)'}
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('schools')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'schools' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          පාසල් සහ මුරපද Reset ({adminSchools.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tickets')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'tickets' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          සහාය ඉල්ලීම් ({openTicketCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('maintenance')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'maintenance' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          නඩත්තුව සහ Backup
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('admins-logs')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'admins-logs' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ScrollText className="w-3.5 h-3.5" />
          පරිපාලකයින් සහ විගණන වාර්තා
        </button>
      </div>

      {/* TAB 1: SCHOOLS & PASSWORD RESETS */}
      {activeTab === 'schools' && (
        <div className="space-y-6">
          {/* Quick Direct Password Reset Dispatch */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  ක්ෂණික මුරපද Reset සබැඳිය යැවීම (Direct Password Reset)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  ඕනෑම පාසල් ගිණුමක විද්‍යුත් තැපැල් ලිපිනය ඇතුළත් කර Firebase Password Reset සබැඳියක් ක්ෂණිකව යවන්න.
                </p>
              </div>
              <a
                href={FIREBASE_AUTH_PROVIDERS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5132] hover:underline whitespace-nowrap"
              >
                Firebase Auth Providers සකසන්න
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <form
              onSubmit={(e) => void handleManualReset(e)}
              className="grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <input
                type="email"
                required
                value={manualResetEmail}
                onChange={(e) => setManualResetEmail(e.target.value)}
                placeholder="පාසල් විද්‍යුත් තැපැල් ලිපිනය (school@example.com)"
                className="md:col-span-5 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <input
                type="text"
                value={manualResetSchool}
                onChange={(e) => setManualResetSchool(e.target.value)}
                placeholder="පාසලේ නම (විගණන සටහන සඳහා)"
                className="md:col-span-4 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <button
                type="submit"
                disabled={sendingResetFor === 'manual'}
                className="md:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {sendingResetFor === 'manual' ? 'යවමින්...' : 'Reset ඊමේල් යවන්න'}
              </button>
            </form>
          </section>

          {/* Registered Schools Directory Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  ලියාපදිංචි පාසල් නාමාවලිය (Registered Schools)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  එක් එක් පාසලේ දත්ත පරීක්ෂා කිරීම, මුරපද Reset යැවීම සහ ගිණුම් තත්ත්වය පාලනය.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={schoolSearch}
                    onChange={(e) => setSchoolSearch(e.target.value)}
                    placeholder="පාසල හෝ ඊමේල් සොයන්න..."
                    className="pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportSchoolsCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </div>

            {!isBootstrapAdmin ? (
              <div className="p-6 text-xs text-slate-500">
                සියලු පාසල් ලැයිස්තුව බැලීමට ප්‍රධාන පරිපාලක (Super Admin) ගිණුමෙන් පිවිසෙන්න.
              </div>
            ) : filteredSchools.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                තවමත් පාසල් වාර්තා හමු නොවීය.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="text-left font-semibold px-5 py-3">පාසල / පුස්තකාලයාධිපති</th>
                      <th className="text-left font-semibold px-3 py-3">ඊමේල් / දුරකථන</th>
                      <th className="text-right font-semibold px-3 py-3">පොත්</th>
                      <th className="text-right font-semibold px-3 py-3">පාඨකයන්</th>
                      <th className="text-left font-semibold px-3 py-3">තත්ත්වය</th>
                      <th className="text-right font-semibold px-5 py-3">පරිපාලන ක්‍රියාමාර්ග</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSchools.map((s) => (
                      <tr key={s.ownerId} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3">
                          <div className="font-semibold text-slate-900">{s.schoolName}</div>
                          <div className="text-[11px] text-slate-500">
                            {s.librarianName || '—'}
                            {s.district ? ` · ${s.district}` : ''}
                            {s.schoolCode ? ` · ${s.schoolCode}` : ''}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-mono text-slate-800">{s.schoolEmail || '—'}</div>
                          <div className="text-[11px] text-slate-500">{s.schoolPhone || '—'}</div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-900">
                          {s.totalBooks.toLocaleString()}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-900">
                          {(s.totalStudents + s.totalTeachers).toLocaleString()}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`font-semibold ${
                              s.accountStatus === 'maintenance_hold'
                                ? 'text-amber-700'
                                : 'text-[#0F5132]'
                            }`}
                          >
                            {s.accountStatus === 'maintenance_hold' ? 'රඳවා ඇත (Hold)' : 'සක්‍රීයයි'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                          {s.schoolEmail && (
                            <button
                              type="button"
                              disabled={sendingResetFor === s.ownerId}
                              onClick={() =>
                                void handleDispatchReset(s.schoolEmail, s.schoolName, s.ownerId)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F5132] border border-[#0F5132]/30 rounded-md hover:bg-emerald-50 disabled:opacity-50"
                            >
                              <KeyRound className="w-3 h-3" />
                              {sendingResetFor === s.ownerId ? 'යවමින්...' : 'Password Reset'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              void adminUpdateSchoolStatus(
                                s.ownerId,
                                s.accountStatus === 'active' ? 'maintenance_hold' : 'active',
                                s.schoolName,
                                s.schoolEmail
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-100"
                          >
                            {s.accountStatus === 'active' ? 'Hold කරන්න' : 'සක්‍රීය කරන්න'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: SUPPORT & MAINTENANCE TICKETS */}
      {activeTab === 'tickets' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                පාසල් සහාය සහ මුරපද ඉල්ලීම් (Support Tickets)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                පාසල් මගින් යොමු කළ නඩත්තු, තාක්ෂණික සහ මුරපද සහාය ඉල්ලීම් මෙහිදී විසඳන්න.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              {(['all', 'open', 'in_progress', 'resolved'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTicketFilter(st)}
                  className={`px-2.5 py-1 rounded-md font-medium ${
                    ticketFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {st === 'all'
                    ? 'සියල්ල'
                    : st === 'open'
                    ? 'විවෘත'
                    : st === 'in_progress'
                    ? 'සලකා බලමින්'
                    : 'විසඳා ඇත'}
                </button>
              ))}
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
              මෙම කාණ්ඩය යටතේ සහාය ඉල්ලීම් නොමැත.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((t) => {
                const draftNote = ticketNotes[t.ticketId] ?? t.adminNote;
                return (
                  <div
                    key={t.ticketId}
                    className="border border-slate-200 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500">
                          {t.schoolName} · {t.contactEmail} · {t.category}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5">{t.subject}</h3>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          t.status === 'resolved'
                            ? 'text-[#0F5132]'
                            : t.status === 'in_progress'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }`}
                      >
                        {t.status === 'resolved'
                          ? 'විසඳා ඇත'
                          : t.status === 'in_progress'
                          ? 'සලකා බලමින්'
                          : 'විවෘතයි'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg leading-relaxed">
                      {t.message}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                      <input
                        type="text"
                        value={draftNote}
                        onChange={(e) =>
                          setTicketNotes((prev) => ({ ...prev, [t.ticketId]: e.target.value }))
                        }
                        placeholder="පරිපාලක ප්‍රතිචාර සටහන ඇතුළත් කරන්න..."
                        className="md:col-span-6 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                      />
                      <div className="md:col-span-6 flex flex-wrap items-center justify-end gap-2">
                        {t.contactEmail && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleDispatchReset(t.contactEmail, t.schoolName, t.ticketId)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0F5132] border border-[#0F5132]/30 rounded-lg hover:bg-emerald-50"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Reset ඊමේල්
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void adminUpdateTicket(
                              t.ticketId,
                              'in_progress',
                              draftNote,
                              t.schoolName,
                              t.contactEmail
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-medium text-amber-800 border border-amber-300 rounded-lg hover:bg-amber-50"
                        >
                          සලකා බලමින්
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void adminUpdateTicket(
                              t.ticketId,
                              'resolved',
                              draftNote || 'විසඳා අවසන් කරන ලදී.',
                              t.schoolName,
                              t.contactEmail
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          විසඳූ බව සලකුණු කරන්න
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: SYSTEM MAINTENANCE & BACKUPS */}
      {activeTab === 'maintenance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 mb-1">
              පද්ධති නඩත්තු ප්‍රකාරය සහ පොදු නිවේදන
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              සියලුම පාසල් පරිශීලකයන්ට පෙනෙන පරිදි පද්ධති නඩත්තු පණිවුඩයක් හෝ දැනුම්දීමක් ප්‍රකාශයට පත් කරන්න.
            </p>

            <form onSubmit={(e) => void handleSaveMaintenance(e)} className="space-y-4">
              <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    පද්ධති නඩත්තු දැන්වීම සක්‍රීය කරන්න (Maintenance Banner)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    සක්‍රීය කළ විට සියලු පාසල් පුවරු ඉහළින් නඩත්තු දැනුම්දීම ප්‍රදර්ශනය වේ.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={maintMode}
                  onChange={(e) => setMaintMode(e.target.checked)}
                  className="w-5 h-5 accent-[#0F5132]"
                />
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  පොදු නිවේදනය (සිංහලෙන්)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={announceSi}
                  onChange={(e) => setAnnounceSi(e.target.value)}
                  placeholder="උදා: නව මුද්‍රණ ආකෘති යාවත්කාලීන කිරීම හේතුවෙන් ඉරිදා රාත්‍රී 10 සිට 11 දක්වා නඩත්තු කටයුතු සිදු කෙරේ."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  System Announcement (English — Optional)
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={announceEn}
                  onChange={(e) => setAnnounceEn(e.target.value)}
                  placeholder="Scheduled maintenance window notice..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    පරිපාලක සහාය ඊමේල්
                  </label>
                  <input
                    type="email"
                    maxLength={120}
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    පරිපාලක සහාය දුරකථන
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={supportPhone}
                    onChange={(e) => setSupportPhone(e.target.value)}
                    placeholder="011-0000000"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] transition-colors"
              >
                නඩත්තු සැකසුම් සුරකින්න
              </button>
            </form>
          </section>

          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                දත්ත උපස්ථ සහ නඩත්තු මෙවලම් (Backups)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                ලියාපදිංචි පාසල් දත්ත, සහාය ඉල්ලීම් සහ විගණන වාර්තා ආරක්ෂිතව බාගත කරගන්න.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleExportSchoolsCsv}
                className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#0F5132]"
              >
                <span>පාසල් නාමාවලිය CSV ලෙස බාගන්න</span>
                <Download className="w-4 h-4 text-[#0F5132]" />
              </button>
              <button
                type="button"
                onClick={handleExportFullJson}
                className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#0F5132]"
              >
                <span>සම්පූර්ණ පද්ධති Backup (JSON)</span>
                <Download className="w-4 h-4 text-[#0F5132]" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs text-slate-600">
              <div className="font-semibold text-slate-900">
                ආරක්ෂක සහ Firebase සැකසුම් තහවුරු කිරීම
              </div>
              <ul className="space-y-1.5 text-[11px] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>
                    Firestore Security Rules යොදවා ඇත — පාසල් දත්ත හිමිකරුට පමණක් සීමා වන අතර විගණන වාර්තා වෙනස් කළ නොහැක.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>
                    Email/Password ලියාපදිංචිය සහ මුරපද Reset සඳහා Firebase Console හි{' '}
                    <strong>Authentication → Sign-in method → Email/Password</strong> සක්‍රීය කර ඇති බව තහවුරු කරන්න.
                  </span>
                </li>
              </ul>
              <a
                href={FIREBASE_AUTH_PROVIDERS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0F5132] hover:underline"
              >
                Firebase Console (Sign-in method) විවෘත කරන්න
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: ADMIN ACCOUNTS & AUDIT LOGS */}
      {activeTab === 'admins-logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0F5132]" />
                <h2 className="text-base font-bold text-slate-900">පරිපාලක ගිණුම් (Admins)</h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                ප්‍රධාන පරිපාලකයන්:{' '}
                <span className="font-mono text-slate-800">library.epv@gmail.com</span> ·{' '}
                <span className="font-mono text-slate-800">rmk.charuka@gmail.com</span>
              </p>
            </div>

            <form onSubmit={(e) => void handleAddCoAdmin(e)} className="space-y-3 pt-2 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-[#0F5132]" />
                අමතර පරිපාලකයෙකු එක් කරන්න
              </div>
              <input
                type="text"
                required
                value={newAdminUid}
                onChange={(e) => setNewAdminUid(e.target.value)}
                placeholder="Firebase User UID"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="පරිපාලක ඊමේල් ලිපිනය"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <input
                type="text"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                placeholder="නම"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <button
                type="submit"
                className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26]"
              >
                පරිපාලක අවසරය ලබා දෙන්න
              </button>
            </form>

            {adminAccounts.length > 0 && (
              <div className="divide-y divide-slate-100 pt-2 border-t border-slate-100">
                {adminAccounts.map((acc) => (
                  <div key={acc.uid} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {acc.displayName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate">{acc.email}</div>
                    </div>
                    {acc.uid !== user?.uid && (
                      <button
                        type="button"
                        onClick={() => void adminRemoveAdminAccount(acc.uid, acc.email)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                        aria-label="Remove admin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 mb-1">
              පරිපාලන විගණන වාර්තා (Audit Logs)
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              මුරපද Reset යැවීම් සහ නඩත්තු ක්‍රියාමාර්ග ස්වයංක්‍රීයව මෙහි සටහන් වේ.
            </p>

            {adminLogs.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                තවමත් විගණන වාර්තා සටහන් වී නොමැත.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {adminLogs.slice(0, 40).map((log) => (
                  <div key={log.logId} className="py-3 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {log.action} · {log.targetSchoolName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{log.details}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      ඉලක්කය: {log.targetEmail || '—'} · ක්‍රියාත්මක කළේ: {log.performedByEmail}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
