import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  School,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import portalHeroImg from '../../assets/images/school_library_portal_hero_1795264644187.jpg';

interface AuthPortalViewProps {
  onEnterDemo: () => void;
  onAdminSignedIn: () => void;
}

type PortalTab = 'school-login' | 'school-register' | 'admin-login';

export const AuthPortalView: React.FC<AuthPortalViewProps> = ({
  onEnterDemo,
  onAdminSignedIn,
}) => {
  const {
    signInWithGoogle,
    signInWithEmail,
    registerSchoolWithEmail,
    setupAdminAccountWithEmail,
    sendPasswordReset,
  } = useLibrary();

  const [tab, setTab] = useState<PortalTab>('school-login');
  const [showForgot, setShowForgot] = useState(false);
  const [adminFirstSetup, setAdminFirstSetup] = useState(false);
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot password field
  const [resetEmail, setResetEmail] = useState('');

  // Registration fields
  const [regSchoolName, setRegSchoolName] = useState('');
  const [regSchoolNameEn, setRegSchoolNameEn] = useState('');
  const [regSchoolCode, setRegSchoolCode] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regLibrarian, setRegLibrarian] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regBooks, setRegBooks] = useState(1200);
  const [regStudents, setRegStudents] = useState(450);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const clearFeedback = () => {
    setErrorMsg(null);
    setErrorCode(null);
    setSuccessMsg(null);
  };

  const handleTabChange = (next: PortalTab) => {
    setTab(next);
    setShowForgot(false);
    setAdminFirstSetup(false);
    setAdminConfirmPassword('');
    clearFeedback();
  };

  const handleEmailLogin = async (e: React.FormEvent, isAdminTab: boolean) => {
    e.preventDefault();
    clearFeedback();
    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('කරුණාකර විද්‍යුත් තැපැල් ලිපිනය සහ මුරපදය ඇතුළත් කරන්න.');
      return;
    }
    setBusy(true);
    const res = await signInWithEmail(loginEmail, loginPassword);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.errorMessageSi || 'පිවිසීම අසාර්ථක විය.');
      setErrorCode(res.errorCode || null);
      return;
    }
    if (isAdminTab) {
      onAdminSignedIn();
    }
  };

  const handleAdminFirstSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!loginEmail.trim() || loginPassword.length < 6) {
      setErrorMsg('බලයලත් පරිපාලක විද්‍යුත් තැපෑල සහ අවම අක්ෂර 6 ක මුරපදයක් ඇතුළත් කරන්න.');
      return;
    }
    if (loginPassword !== adminConfirmPassword) {
      setErrorMsg('මුරපද දෙක සමාන නොවේ. කරුණාකර නැවත පරීක්ෂා කරන්න.');
      return;
    }
    setBusy(true);
    const res = await setupAdminAccountWithEmail(loginEmail, loginPassword);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.errorMessageSi || 'පරිපාලක ගිණුම සැකසීම අසාර්ථක විය.');
      setErrorCode(res.errorCode || null);
      return;
    }
    onAdminSignedIn();
  };

  const handleGoogleLogin = async (isAdminTab: boolean) => {
    clearFeedback();
    setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.errorMessageSi || 'Google පිවිසීම අසාර්ථක විය.');
      setErrorCode(res.errorCode || null);
      return;
    }
    if (isAdminTab) {
      onAdminSignedIn();
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!regSchoolName.trim() || !regLibrarian.trim() || !regEmail.trim()) {
      setErrorMsg('පාසලේ නම, පුස්තකාල භාර ගුරුවරයාගේ නම සහ විද්‍යුත් තැපැල් ලිපිනය අනිවාර්යයි.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('මුරපදය අවම වශයෙන් අක්ෂර 6 ක් වත් දිගු විය යුතුය.');
      return;
    }
    if (regPassword !== regConfirm) {
      setErrorMsg('මුරපද දෙක සමාන නොවේ. කරුණාකර නැවත පරීක්ෂා කරන්න.');
      return;
    }
    setBusy(true);
    const res = await registerSchoolWithEmail({
      email: regEmail,
      password: regPassword,
      schoolName: regSchoolName,
      schoolNameEn: regSchoolNameEn || regSchoolName,
      schoolCode: regSchoolCode,
      district: regDistrict,
      librarianName: regLibrarian,
      schoolPhone: regPhone,
      totalBooks: regBooks,
      totalStudents: regStudents,
    });
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.errorMessageSi || 'ලියාපදිංචිය අසාර්ථක විය.');
      setErrorCode(res.errorCode || null);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!resetEmail.trim()) {
      setErrorMsg('මුරපදය Reset කිරීමට ලියාපදිංචි විද්‍යුත් තැපැල් ලිපිනය ඇතුළත් කරන්න.');
      return;
    }
    setBusy(true);
    const res = await sendPasswordReset(resetEmail);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.errorMessageSi || 'Reset සබැඳිය යැවීම අසාර්ථක විය.');
      setErrorCode(res.errorCode || null);
      return;
    }
    setSuccessMsg(
      `${resetEmail.trim()} වෙත මුරපදය නැවත සැකසීමේ (Password Reset) සබැඳිය යවන ලදී. ඔබගේ Inbox හෝ Spam ෆෝල්ඩරය පරීක්ෂා කරන්න.`
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <div className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          පාසල් පුස්තකාල කාඩ්පත් පද්ධතිය
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleTabChange('school-login')}
            className={`hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0 ${
              tab === 'school-login' ? 'text-[#0F5132] font-semibold' : ''
            }`}
          >
            පාසල් පිවිසුම
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('school-register')}
            className={`hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0 ${
              tab === 'school-register' ? 'text-[#0F5132] font-semibold' : ''
            }`}
          >
            නව පාසල් ලියාපදිංචිය
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('admin-login')}
            className={`hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0 ${
              tab === 'admin-login' ? 'text-[#0F5132] font-semibold' : ''
            }`}
          >
            පරිපාලක පිවිසුම
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onEnterDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F5132] bg-emerald-50 border border-[#0F5132]/25 rounded-lg hover:bg-emerald-100/70 transition-colors whitespace-nowrap shrink-0"
          >
            පද්ධතිය පරීක්ෂා කරන්න
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main 2-Column Balanced Split Portal */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-5 sm:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Editorial Showcase Column */}
          <section className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#0F5132] mb-2">
                Manual Library Card System · සම්පූර්ණ පාසල් පුස්තකාල මගපෙන්වන්නා
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight text-balance">
                පූර්ව දැනුමක් නොමැතිව වුවද ඔබේ පාසල් පුස්තකාලය පියවරෙන් පියවර ගොඩනඟන්න
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed max-w-xl">
                පුස්තකාලයාධිපතිට හෝ භාර ගුරුවරයාට පහසුවෙන් ඉගෙන ගැනීමට, අවශ්‍ය කාඩ්පත් සහ කඩදාසි ගණනය කිරීමට, 100% නිවැරදි ප්‍රමාණයේ PDF මුද්‍රණය කිරීමට සහ පුස්තකාලය ක්‍රමානුකූලව සකස් කිරීමට නිර්මාණය කළ සරල පද්ධතියයි.
              </p>
            </div>

            {/* Hero Editorial Photograph */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[260px] lg:min-h-[310px]">
              {!heroImgFailed ? (
                <img
                  src={portalHeroImg}
                  alt="පාසල් පුස්තකාල කාඩ්පත් ක්‍රමයේ මේසය සහ පොත් රාක්ක"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0F5132] to-slate-900 text-white">
                  <BookOpen className="w-12 h-12 mb-3 opacity-80" />
                  <p className="text-base font-semibold">පාසල් පුස්තකාල කාඩ්පත් පද්ධතිය</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex flex-col justify-end p-6">
                <p className="text-xs text-emerald-200 font-medium">
                  එක් එක් පාසලට වෙන්වූ ආරක්ෂිත Cloud ගිණුමක්
                </p>
                <p className="text-sm sm:text-base text-white font-semibold mt-1">
                  පන්ච් කාඩ් සැලසුම් 10 · පාසල් ලාංඡන හා තීම්ස් · ස්වයංක්‍රීය A4 ගණකය · අධ්‍යයන අංශය
                </p>
              </div>
            </div>

            {/* 4-Step Beginner Value Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200">
              <div>
                <div className="text-xs font-mono text-[#0F5132] font-semibold">01. ඉගෙන ගන්න</div>
                <div className="text-xs text-slate-600 mt-1">
                  පූර්ව දැනුම නැති අයට සරල රූපමය පුහුණුව
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-[#0F5132] font-semibold">02. ගණනය කරන්න</div>
                <div className="text-xs text-slate-600 mt-1">
                  පොත් හා සිසුන් අනුව අවශ්‍ය A4 පිටු ගණන
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-[#0F5132] font-semibold">03. මුද්‍රණය කරන්න</div>
                <div className="text-xs text-slate-600 mt-1">
                  75×125 mm කාඩ්පත්, සාක්කු සහ තොග ලේඛන 10ක්
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-[#0F5132] font-semibold">04. ක්‍රියාත්මක කරන්න</div>
                <div className="text-xs text-slate-600 mt-1">
                  දින 14ක සරල සැලැස්ම සහ Checklist
                </div>
              </div>
            </div>
          </section>

          {/* Right Authentication Card Column */}
          <section className="lg:col-span-6 flex flex-col">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                {/* Segmented Portal Mode Selector */}
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
                  <button
                    type="button"
                    onClick={() => handleTabChange('school-login')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      tab === 'school-login'
                        ? 'bg-white text-[#0F5132] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <School className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">පාසල් පිවිසුම</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange('school-register')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      tab === 'school-register'
                        ? 'bg-white text-[#0F5132] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">නව පාසලක්</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange('admin-login')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      tab === 'admin-login'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">පරිපාලක</span>
                  </button>
                </div>

                {/* Feedback Messages */}
                {errorMsg && (
                  <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 space-y-2">
                    <div className="font-semibold">{errorMsg}</div>
                    {errorCode === 'auth/operation-not-allowed' && (
                      <div className="pt-2 border-t border-red-200/80 text-red-800 space-y-1">
                        <div className="font-medium">
                          පද්ධති පරිපාලක සැකසුම අවශ්‍යයි (Email/Password Provider):
                        </div>
                        <p>
                          Firebase Authentication → Sign-in method තුළ Email/Password සක්‍රීය කරන්න. එතෙක් Google ගිණුමෙන් පිවිසිය හැකිය.
                        </p>
                      </div>
                    )}
                    {errorCode === 'auth/unauthorized-domain' && (
                      <div className="pt-2 border-t border-red-200/80 text-red-800 space-y-1">
                        <div className="font-medium">
                          ප්‍රකාශිත Domain ලිපිනය අනුමත කරන්න (Authorized Domains):
                        </div>
                        <p>
                          Firebase Console → Authentication → Settings → Authorized domains වෙත{' '}
                          <span className="font-mono font-semibold">
                            {typeof window !== 'undefined' ? window.location.hostname : ''}
                          </span>{' '}
                          එක් කරන්න. ඒ අතරතුර Email/Password පිවිසුම සාමාන්‍ය පරිදි භාවිත කළ හැකිය.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {successMsg && (
                  <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {/* TAB 1: SCHOOL LOGIN */}
                {tab === 'school-login' && !showForgot && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      පාසල් පුස්තකාල ගිණුමට පිවිසෙන්න
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 mb-5">
                      ඔබේ පාසලට වෙන්වූ විද්‍යුත් තැපැල් ලිපිනය සහ මුරපදය භාවිත කරන්න, නැතහොත් Google ගිණුමෙන් එක් ක්ලික් කිරීමකින් පිවිසෙන්න.
                    </p>

                    <form onSubmit={(e) => void handleEmailLogin(e, false)} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          පාසල් විද්‍යුත් තැපැල් ලිපිනය (School Email)
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            placeholder="school.library@example.com"
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-slate-700">
                            මුරපදය (Password)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setResetEmail(loginEmail);
                              setShowForgot(true);
                              clearFeedback();
                            }}
                            className="text-xs font-medium text-[#0F5132] hover:underline"
                          >
                            මුරපදය අමතකද? (Reset)
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
                      >
                        {busy ? 'පිවිසෙමින් පවතී...' : 'මුරපදයෙන් පිවිසෙන්න (Sign In)'}
                      </button>
                    </form>

                    <div className="flex items-center gap-3 my-5">
                      <div className="flex-1 h-px bg-slate-200" />
                      <span className="text-xs text-slate-400">හෝ ඉක්මන් පිවිසුම</span>
                      <div className="flex-1 h-px bg-slate-200" />
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleGoogleLogin(false)}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                        />
                        <path
                          fill="#34A853"
                          d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                        />
                      </svg>
                      Google ගිණුමෙන් පිවිසෙන්න
                    </button>
                  </div>
                )}

                {/* FORGOT PASSWORD VIEW */}
                {tab === 'school-login' && showForgot && (
                  <div>
                    <div className="flex items-center gap-2 text-[#0F5132] mb-2">
                      <KeyRound className="w-5 h-5" />
                      <h2 className="text-xl font-bold text-slate-900">
                        මුරපදය නැවත සැකසීම (Password Reset)
                      </h2>
                    </div>
                    <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                      ඔබගේ පාසල ලියාපදිංචි කළ විද්‍යුත් තැපැල් ලිපිනය ඇතුළත් කරන්න. නව මුරපදයක් සාදා ගැනීම සඳහා ආරක්ෂිත සබැඳියක් ඔබගේ ඊමේල් ලිපිනයට එවනු ලැබේ. ඊමේල් ලිපිනය අමතක නම් පද්ධති පරිපාලක (Admin) අමතන්න.
                    </p>
                    <form onSubmit={(e) => void handleForgotSubmit(e)} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          ලියාපදිංචි විද්‍යුත් තැපැල් ලිපිනය
                        </label>
                        <input
                          type="email"
                          required
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          placeholder="school.library@example.com"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
                      >
                        {busy ? 'යවමින් පවතී...' : 'Reset සබැඳිය ඊමේල් වෙත යවන්න'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowForgot(false);
                          clearFeedback();
                        }}
                        className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        ← පිවිසුම් පිටුවට ආපසු යන්න
                      </button>
                    </form>
                  </div>
                )}

                {/* TAB 2: REGISTER NEW SCHOOL */}
                {tab === 'school-register' && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      නව පාසලක් ලියාපදිංචි කරන්න
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 mb-5">
                      ඔබගේ පාසලේ මූලික තොරතුරු ඇතුළත් කර මුරපදයක් සකස් කරගන්න. පද්ධතිය ස්වයංක්‍රීයව ඔබේ පුස්තකාල සැලැස්ම සකස් කරයි.
                    </p>

                    <form onSubmit={(e) => void handleRegister(e)} className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            පාසලේ නම (සිංහලෙන්) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={160}
                            value={regSchoolName}
                            onChange={(e) => setRegSchoolName(e.target.value)}
                            placeholder="උදා: ශ්‍රී රාහුල මහා විද්‍යාලය"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            School Name (English)
                          </label>
                          <input
                            type="text"
                            maxLength={160}
                            value={regSchoolNameEn}
                            onChange={(e) => setRegSchoolNameEn(e.target.value)}
                            placeholder="Sri Rahula Maha Vidyalaya"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            පාසල් අංකය / දිස්ත්‍රික්කය
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              maxLength={40}
                              value={regSchoolCode}
                              onChange={(e) => setRegSchoolCode(e.target.value)}
                              placeholder="කේතය"
                              className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                            />
                            <input
                              type="text"
                              maxLength={80}
                              value={regDistrict}
                              onChange={(e) => setRegDistrict(e.target.value)}
                              placeholder="දිස්ත්‍රික්කය"
                              className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            පුස්තකාල භාර ගුරුවරයා / පුස්තකාලයාධිපති *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={regLibrarian}
                            onChange={(e) => setRegLibrarian(e.target.value)}
                            placeholder="නම ඇතුළත් කරන්න"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            දුරකථන අංකය
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="011-2345678"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            දළ පොත් සංඛ්‍යාව
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={1000000}
                            value={regBooks}
                            onChange={(e) => setRegBooks(Number(e.target.value))}
                            className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            දළ සිසුන් සංඛ්‍යාව
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100000}
                            value={regStudents}
                            onChange={(e) => setRegStudents(Number(e.target.value))}
                            className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            පිවිසුම් විද්‍යුත් තැපැල් ලිපිනය (Login Email) *
                          </label>
                          <input
                            type="email"
                            required
                            maxLength={120}
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="library@yourschool.lk"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            මුරපදය (අවම අක්ෂර 6) *
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            මුරපදය තහවුරු කරන්න *
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={regConfirm}
                            onChange={(e) => setRegConfirm(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F5132]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 transition-colors mt-1"
                      >
                        {busy ? 'ගිණුම සාදමින් පවතී...' : 'පාසල ලියාපදිංචි කර ආරම්භ කරන්න'}
                      </button>
                    </form>
                  </div>
                )}

                {/* TAB 3: ADMIN LOGIN & FIRST-TIME ADMIN SETUP */}
                {tab === 'admin-login' && !showForgot && (
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <ShieldCheck className="w-5 h-5 text-slate-900" />
                      <h2 className="text-xl font-bold text-slate-900">
                        {adminFirstSetup
                          ? 'පළමු වරට පරිපාලක ගිණුම සකසන්න'
                          : 'පද්ධති පරිපාලක පිවිසුම (Admin Portal)'}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 mb-5 leading-relaxed">
                      {adminFirstSetup
                        ? 'බලයලත් පරිපාලක විද්‍යුත් තැපැල් ලිපිනය සඳහා Firebase මුරපද පිවිසුම ප්‍රථම වරට සකස් කර, විද්‍යුත් තැපෑල තහවුරු කරන්න.'
                        : 'ලියාපදිංචි පාසල් කළමනාකරණය, මුරපද Reset සබැඳි යැවීම, සහාය ඉල්ලීම් විසඳීම සහ පද්ධති නඩත්තු පාලනය සඳහා බලයලත් පරිපාලක ගිණුමෙන් පිවිසෙන්න.'}
                    </p>

                    {!adminFirstSetup && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleGoogleLogin(true)}
                          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2 mb-5"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          පරිපාලක Google ගිණුමෙන් පිවිසෙන්න
                        </button>

                        <div className="flex items-center gap-3 mb-5">
                          <div className="flex-1 h-px bg-slate-200" />
                          <span className="text-xs text-slate-400">හෝ පරිපාලක ඊමේල් සහ මුරපදය</span>
                          <div className="flex-1 h-px bg-slate-200" />
                        </div>
                      </>
                    )}

                    <form
                      onSubmit={(e) =>
                        void (adminFirstSetup
                          ? handleAdminFirstSetup(e)
                          : handleEmailLogin(e, true))
                      }
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          පරිපාලක විද්‍යුත් තැපැල් ලිපිනය (Admin Email)
                        </label>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="admin@yourschool.lk"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-slate-700">
                            {adminFirstSetup ? 'නව මුරපදය (අවම අක්ෂර 6)' : 'මුරපදය (Password)'}
                          </label>
                          {!adminFirstSetup && (
                            <button
                              type="button"
                              onClick={() => {
                                setResetEmail(loginEmail);
                                setShowForgot(true);
                                clearFeedback();
                              }}
                              className="text-xs font-medium text-[#0F5132] hover:underline"
                            >
                              මුරපදය අමතකද?
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {adminFirstSetup && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            මුරපදය තහවුරු කරන්න (Confirm Password)
                          </label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={adminConfirmPassword}
                            onChange={(e) => setAdminConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                          />
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors"
                      >
                        {busy
                          ? 'තහවුරු කරමින්...'
                          : adminFirstSetup
                          ? 'පරිපාලක ගිණුම සකස් කරන්න'
                          : 'පරිපාලක පුවරුවට පිවිසෙන්න'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminFirstSetup((prev) => !prev);
                          setAdminConfirmPassword('');
                          clearFeedback();
                        }}
                        className="w-full py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        {adminFirstSetup
                          ? '← දැනටමත් ගිණුම ඇත — පරිපාලක පිවිසුමට යන්න'
                          : 'පළමු වරට Email/Password පරිපාලක ගිණුම සකසන්න →'}
                      </button>
                    </form>
                  </div>
                )}

                {/* ADMIN FORGOT PASSWORD */}
                {tab === 'admin-login' && showForgot && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      පරිපාලක මුරපදය නැවත සකසන්න
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 mb-5 leading-relaxed">
                      පරිපාලක විද්‍යුත් තැපැල් ලිපිනය ඇතුළත් කරන්න. මුරපදය අලුත් කිරීමේ සබැඳිය විද්‍යුත් තැපෑල වෙත යැවේ.
                    </p>
                    <form onSubmit={(e) => void handleForgotSubmit(e)} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          පරිපාලක විද්‍යුත් තැපැල් ලිපිනය
                        </label>
                        <input
                          type="email"
                          required
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          placeholder="admin@yourschool.lk"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors"
                      >
                        {busy ? 'යවමින් පවතී...' : 'Reset සබැඳිය යවන්න'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowForgot(false);
                          clearFeedback();
                        }}
                        className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        ← පරිපාලක පිවිසුමට ආපසු යන්න
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Subtle Footer Note inside Auth Card */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>පළමු වරට භාවිත කරන ගුරුවරුන්ට සරල ආරම්භක මගපෙන්වීම ඇතුළත්ය.</span>
                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="font-semibold text-[#0F5132] hover:underline whitespace-nowrap"
                >
                  ගිණුමක් නොමැතිව පරීක්ෂා කරන්න →
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
