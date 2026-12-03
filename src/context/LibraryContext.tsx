import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { CHECKLIST_PHASES, WIZARD_STEPS } from '../data/checklistAndWizard';
import {
  DEFAULT_COST_CONFIG,
  DEFAULT_INVENTORY_ITEMS,
  DEFAULT_PUNCH_CARD_DESIGN,
  DEFAULT_SCHOOL_PROFILE,
  INITIAL_SAMPLE_BOOKS,
  INITIAL_SAMPLE_READERS,
} from '../data/templatesAndDefaults';
import { TRAINING_LESSONS } from '../data/trainingLessons';
import type {
  AdminAccountRecord,
  AdminAuditLog,
  AdminSchoolSummary,
  CalculatedRequirementRow,
  ChecklistRecord,
  CostEstimateConfig,
  LibraryBook,
  LibraryReader,
  PrintOrderRecord,
  PunchAccentColor,
  PunchBorderStyle,
  PunchCardDesignConfig,
  PunchCardLanguage,
  PunchEmblemStyle,
  PunchHeaderStyle,
  PunchHolePosition,
  PunchLogoPlacement,
  PunchThemeId,
  ResourceInventoryItem,
  SchoolProfile,
  SchoolRegistrationInput,
  SupportTicket,
  SystemSettings,
  TrainingProgressRecord,
  WizardStepRecord,
} from '../types/library';

const BOOTSTRAP_ADMIN_EMAILS = ['library.epv@gmail.com', 'rmk.charuka@gmail.com'];
const DEFAULT_SUPPORT_EMAIL = 'library.epv@gmail.com';

export interface AuthActionResult {
  ok: boolean;
  errorCode?: string;
  errorMessageSi?: string;
  needsVerification?: boolean;
}

const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  maintenanceMode: false,
  announcementSi: '',
  announcementEn: '',
  supportEmail: DEFAULT_SUPPORT_EMAIL,
  supportPhone: '',
  updatedBy: '',
};

function mapFirebaseAuthErrorSi(err: unknown): { code: string; messageSi: string } {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : 'auth/unknown';

  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        code,
        messageSi:
          'Firebase Console හි Email/Password පිවිසුම තවම සක්‍රීය කර නොමැත. පහත උපදෙස් අනුව එය සක්‍රීය කරන්න, නැතහොත් දැන්ම Google ගිණුමෙන් පිවිසෙන්න.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        messageSi: 'විද්‍යුත් තැපැල් ලිපිනය හෝ මුරපදය වැරදියි. කරුණාකර පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        messageSi: 'මෙම විද්‍යුත් තැපැල් ලිපිනය දැනටමත් ලියාපදිංචි කර ඇත. කරුණාකර පිවිසුම් පිටුවෙන් ඇතුළු වන්න.',
      };
    case 'auth/weak-password':
      return {
        code,
        messageSi: 'මුරපදය අවම වශයෙන් අක්ෂර 6 ක් වත් දිගු විය යුතුය.',
      };
    case 'auth/invalid-email':
      return {
        code,
        messageSi: 'වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        messageSi: 'උත්සාහයන් වැඩි බැවින් මොහොතකට අවහිර කර ඇත. මිනිත්තු කිහිපයකින් නැවත උත්සාහ කරන්න.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        code,
        messageSi: 'Google පිවිසුම් කවුළුව වසා දමන ලදී. නැවත උත්සාහ කරන්න.',
      };
    case 'auth/popup-blocked':
      return {
        code,
        messageSi:
          'බ්‍රවුසරය Google පිවිසුම් කවුළුව අවහිර කර ඇත. කරුණාකර Pop-up අවසර ලබා දී නැවත උත්සාහ කරන්න, නැතහොත් Email/Password මගින් පිවිසෙන්න.',
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        messageSi:
          'මෙම ප්‍රකාශිත වෙබ් ලිපිනය (Domain) Firebase Authorized Domains ලැයිස්තුවට තවම එක් කර නොමැත. ඒ අතරතුර Email/Password මගින් ඍජුව පිවිසිය හැකිය.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        messageSi: 'ජාල සම්බන්ධතාව බිඳ වැටී ඇත. අන්තර්ජාල සම්බන්ධතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
      };
    default:
      return {
        code,
        messageSi: 'පිවිසුම් ක්‍රියාවලියේ දෝෂයක් ඇතිවිය. අන්තර්ජාල සම්බන්ධතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
      };
  }
}

const LOCAL_STORAGE_KEY = 'slms_manual_card_workspace_v1';

interface LocalSnapshot {
  schoolProfile: SchoolProfile;
  trainingMap: Record<string, TrainingProgressRecord>;
  checklistMap: Record<string, ChecklistRecord>;
  inventoryMap: Record<string, ResourceInventoryItem>;
  wizardMap: Record<string, WizardStepRecord>;
  printOrders: PrintOrderRecord[];
  costConfig: CostEstimateConfig;
  books: LibraryBook[];
  readers: LibraryReader[];
}

function clampStr(v: string, max: number): string {
  return (v ?? '').slice(0, max);
}

function clampNum(v: number, min: number, max: number): number {
  const n = Number.isFinite(v) ? v : min;
  return Math.max(min, Math.min(max, n));
}

function sanitizeId(raw: string, maxLen = 64): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, maxLen);
  return cleaned || `id-${Date.now()}`;
}

const ALLOWED_THEMES: PunchThemeId[] = [
  'classic-emerald',
  'royal-blue',
  'heritage-maroon',
  'modern-teal',
  'warm-amber',
  'ink-saver-minimal',
];
const ALLOWED_HEADER_STYLES: PunchHeaderStyle[] = [
  'tinted-band',
  'solid-banner',
  'framed-classic',
  'minimal-line',
];
const ALLOWED_EMBLEMS: PunchEmblemStyle[] = ['none', 'crest', 'book', 'lamp', 'lotus', 'monogram', 'custom'];
const ALLOWED_LOGO_PLACEMENTS: PunchLogoPlacement[] = ['all', 'pocket-and-cards', 'pocket-only'];
const ALLOWED_ACCENTS: PunchAccentColor[] = ['#0F5132', '#1E3A8A', '#7F1D1D', '#111827', '#115E59', '#78350F'];
const ALLOWED_PUNCH_POS: PunchHolePosition[] = ['bottom-center', 'top-left', 'top-center', 'side-edge', 'none'];
const ALLOWED_BORDERS: PunchBorderStyle[] = ['solid', 'double', 'rounded'];
const ALLOWED_LANGS: PunchCardLanguage[] = ['si-en', 'si-only'];

function sanitizeLogoDataUrl(val: unknown): string {
  const s = typeof val === 'string' ? val.trim() : '';
  if (!s || s.length > 180000) return '';
  const parts = s.split(';base64,');
  if (parts.length !== 2 || parts[1].length < 8) return '';
  if (
    parts[0] === 'data:image/png' ||
    parts[0] === 'data:image/jpeg' ||
    parts[0] === 'data:image/webp'
  ) {
    return s;
  }
  return '';
}

function sanitizePunchDesign(raw?: Partial<PunchCardDesignConfig> | null): PunchCardDesignConfig {
  const d = raw || {};
  const cleanLogo = sanitizeLogoDataUrl(d.customLogoDataUrl);
  const rawEmblem = ALLOWED_EMBLEMS.includes(d.emblemStyle as PunchEmblemStyle)
    ? (d.emblemStyle as PunchEmblemStyle)
    : DEFAULT_PUNCH_CARD_DESIGN.emblemStyle;
  return {
    themeId: ALLOWED_THEMES.includes(d.themeId as PunchThemeId)
      ? (d.themeId as PunchThemeId)
      : DEFAULT_PUNCH_CARD_DESIGN.themeId,
    headerStyle: ALLOWED_HEADER_STYLES.includes(d.headerStyle as PunchHeaderStyle)
      ? (d.headerStyle as PunchHeaderStyle)
      : DEFAULT_PUNCH_CARD_DESIGN.headerStyle,
    schoolMotto: clampStr(String(d.schoolMotto ?? DEFAULT_PUNCH_CARD_DESIGN.schoolMotto), 120),
    libraryTitleSi: clampStr(String(d.libraryTitleSi ?? DEFAULT_PUNCH_CARD_DESIGN.libraryTitleSi), 100),
    emblemStyle: rawEmblem === 'custom' && !cleanLogo ? 'crest' : rawEmblem,
    customLogoDataUrl: cleanLogo,
    logoPlacement: ALLOWED_LOGO_PLACEMENTS.includes(d.logoPlacement as PunchLogoPlacement)
      ? (d.logoPlacement as PunchLogoPlacement)
      : DEFAULT_PUNCH_CARD_DESIGN.logoPlacement,
    monogramText: clampStr(String(d.monogramText ?? DEFAULT_PUNCH_CARD_DESIGN.monogramText), 8),
    accentColor: ALLOWED_ACCENTS.includes(d.accentColor as PunchAccentColor)
      ? (d.accentColor as PunchAccentColor)
      : DEFAULT_PUNCH_CARD_DESIGN.accentColor,
    punchPosition: ALLOWED_PUNCH_POS.includes(d.punchPosition as PunchHolePosition)
      ? (d.punchPosition as PunchHolePosition)
      : DEFAULT_PUNCH_CARD_DESIGN.punchPosition,
    punchHoleDiameterMm: clampNum(
      Number(d.punchHoleDiameterMm ?? DEFAULT_PUNCH_CARD_DESIGN.punchHoleDiameterMm),
      3,
      10
    ),
    borderStyle: ALLOWED_BORDERS.includes(d.borderStyle as PunchBorderStyle)
      ? (d.borderStyle as PunchBorderStyle)
      : DEFAULT_PUNCH_CARD_DESIGN.borderStyle,
    loanDays: clampNum(Number(d.loanDays ?? DEFAULT_PUNCH_CARD_DESIGN.loanDays), 1, 60),
    maxBooksPerReader: clampNum(
      Number(d.maxBooksPerReader ?? DEFAULT_PUNCH_CARD_DESIGN.maxBooksPerReader),
      1,
      10
    ),
    accPrefix: clampStr(String(d.accPrefix ?? DEFAULT_PUNCH_CARD_DESIGN.accPrefix), 20),
    readerPrefix: clampStr(String(d.readerPrefix ?? DEFAULT_PUNCH_CARD_DESIGN.readerPrefix), 20),
    customCardRuleSi: clampStr(
      String(d.customCardRuleSi ?? DEFAULT_PUNCH_CARD_DESIGN.customCardRuleSi),
      220
    ),
    cardFooterNoteSi: clampStr(
      String(d.cardFooterNoteSi ?? DEFAULT_PUNCH_CARD_DESIGN.cardFooterNoteSi),
      160
    ),
    showPhotoBox:
      typeof d.showPhotoBox === 'boolean' ? d.showPhotoBox : DEFAULT_PUNCH_CARD_DESIGN.showPhotoBox,
    cardLanguage: ALLOWED_LANGS.includes(d.cardLanguage as PunchCardLanguage)
      ? (d.cardLanguage as PunchCardLanguage)
      : DEFAULT_PUNCH_CARD_DESIGN.cardLanguage,
  };
}

function buildInitialInventoryMap(): Record<string, ResourceInventoryItem> {
  const map: Record<string, ResourceInventoryItem> = {};
  for (const item of DEFAULT_INVENTORY_ITEMS) {
    map[item.resourceId] = { ...item };
  }
  return map;
}

function buildInitialWizardMap(): Record<string, WizardStepRecord> {
  const map: Record<string, WizardStepRecord> = {};
  for (const step of WIZARD_STEPS) {
    map[step.id] = {
      stepId: step.id,
      status: 'not_started',
      summaryNote: '',
      targetDate: '',
    };
  }
  return map;
}

function loadLocalFallback(): LocalSnapshot {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
      return {
        schoolProfile: { ...DEFAULT_SCHOOL_PROFILE, ...(parsed.schoolProfile || {}) },
        trainingMap: parsed.trainingMap || {},
        checklistMap: parsed.checklistMap || {},
        inventoryMap:
          parsed.inventoryMap && Object.keys(parsed.inventoryMap).length > 0
            ? parsed.inventoryMap
            : buildInitialInventoryMap(),
        wizardMap: { ...buildInitialWizardMap(), ...(parsed.wizardMap || {}) },
        printOrders: Array.isArray(parsed.printOrders) ? parsed.printOrders : [],
        costConfig: { ...DEFAULT_COST_CONFIG, ...(parsed.costConfig || {}) },
        books: Array.isArray(parsed.books) ? parsed.books : INITIAL_SAMPLE_BOOKS,
        readers: Array.isArray(parsed.readers) ? parsed.readers : INITIAL_SAMPLE_READERS,
      };
    }
  } catch {
    // ignore corrupted localStorage
  }
  return {
    schoolProfile: DEFAULT_SCHOOL_PROFILE,
    trainingMap: {},
    checklistMap: {},
    inventoryMap: buildInitialInventoryMap(),
    wizardMap: buildInitialWizardMap(),
    printOrders: [],
    costConfig: DEFAULT_COST_CONFIG,
    books: INITIAL_SAMPLE_BOOKS,
    readers: INITIAL_SAMPLE_READERS,
  };
}

interface LibraryContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isBootstrapAdmin: boolean;
  emailVerified: boolean;
  cloudSynced: boolean;
  isSaving: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  registerSchoolWithEmail: (input: SchoolRegistrationInput) => Promise<AuthActionResult>;
  setupAdminAccountWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<void>;
  refreshEmailVerification: () => Promise<boolean>;
  signOutUser: () => Promise<void>;

  schoolProfile: SchoolProfile;
  punchDesign: PunchCardDesignConfig;
  trainingMap: Record<string, TrainingProgressRecord>;
  checklistMap: Record<string, ChecklistRecord>;
  inventoryItems: ResourceInventoryItem[];
  wizardMap: Record<string, WizardStepRecord>;
  printOrders: PrintOrderRecord[];
  costConfig: CostEstimateConfig;
  books: LibraryBook[];
  readers: LibraryReader[];
  systemSettings: SystemSettings;
  mySupportTickets: SupportTicket[];

  // Admin state
  adminSchools: AdminSchoolSummary[];
  adminTickets: SupportTicket[];
  adminLogs: AdminAuditLog[];
  adminAccounts: AdminAccountRecord[];

  // Computed metrics
  calculatedRequirements: CalculatedRequirementRow[];
  totalReadersCount: number;
  trainingStats: {
    completedCount: number;
    remainingCount: number;
    totalCount: number;
    percent: number;
  };
  checklistStats: {
    checkedCount: number;
    totalCount: number;
    percent: number;
    statusLabelSi: string;
    statusCode: 'not_started' | 'in_progress' | 'completed';
  };
  wizardStats: {
    completedCount: number;
    inProgressCount: number;
    totalCount: number;
    percent: number;
  };

  // School Workspace Actions
  saveSchoolProfile: (patch: Partial<SchoolProfile>) => Promise<void>;
  savePunchDesign: (patch: Partial<PunchCardDesignConfig>) => Promise<void>;
  saveTrainingProgress: (record: TrainingProgressRecord) => Promise<void>;
  toggleChecklistItem: (itemId: string, phaseId: string, checked: boolean, note?: string) => Promise<void>;
  saveInventoryItem: (item: ResourceInventoryItem) => Promise<void>;
  deleteInventoryItem: (resourceId: string) => Promise<void>;
  saveWizardStep: (step: WizardStepRecord) => Promise<void>;
  createPrintOrder: (order: Omit<PrintOrderRecord, 'orderId'>) => Promise<void>;
  updatePrintOrderStatus: (orderId: string, status: PrintOrderRecord['status']) => Promise<void>;
  deletePrintOrder: (orderId: string) => Promise<void>;
  saveCostConfig: (patch: Partial<CostEstimateConfig>) => Promise<void>;
  addBook: (book: Omit<LibraryBook, 'id'>) => Promise<void>;
  bulkAddBooks: (items: Omit<LibraryBook, 'id'>[]) => Promise<number>;
  deleteBook: (bookId: string) => Promise<void>;
  addReader: (reader: Omit<LibraryReader, 'id'>) => Promise<void>;
  bulkAddReaders: (items: Omit<LibraryReader, 'id'>[]) => Promise<number>;
  deleteReader: (readerId: string) => Promise<void>;
  submitSupportTicket: (
    category: SupportTicket['category'],
    subject: string,
    message: string
  ) => Promise<boolean>;

  // Admin Maintenance Actions
  adminSendPasswordReset: (targetEmail: string, targetSchoolName: string) => Promise<AuthActionResult>;
  adminUpdateSystemSettings: (patch: Partial<SystemSettings>) => Promise<void>;
  adminUpdateSchoolStatus: (
    ownerId: string,
    accountStatus: 'active' | 'maintenance_hold',
    schoolName: string,
    schoolEmail: string
  ) => Promise<void>;
  adminUpdateTicket: (
    ticketId: string,
    status: SupportTicket['status'],
    adminNote: string,
    schoolName: string,
    contactEmail: string
  ) => Promise<void>;
  adminAddAdminAccount: (uid: string, email: string, displayName: string) => Promise<void>;
  adminRemoveAdminAccount: (uid: string, email: string) => Promise<void>;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadLocalFallback(), []);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [isDbAdmin, setIsDbAdmin] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [systemSettings, setSystemSettings] = useState<SystemSettings>(DEFAULT_SYSTEM_SETTINGS);
  const [mySupportTickets, setMySupportTickets] = useState<SupportTicket[]>([]);
  const [adminSchools, setAdminSchools] = useState<AdminSchoolSummary[]>([]);
  const [adminTickets, setAdminTickets] = useState<SupportTicket[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminAuditLog[]>([]);
  const [adminAccounts, setAdminAccounts] = useState<AdminAccountRecord[]>([]);

  const isBootstrapAdmin = Boolean(
    user && emailVerified && BOOTSTRAP_ADMIN_EMAILS.includes((user.email || '').toLowerCase())
  );
  const isAdmin = isBootstrapAdmin || (Boolean(user && emailVerified) && isDbAdmin);

  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(initial.schoolProfile);
  const [trainingMap, setTrainingMap] = useState<Record<string, TrainingProgressRecord>>(initial.trainingMap);
  const [checklistMap, setChecklistMap] = useState<Record<string, ChecklistRecord>>(initial.checklistMap);
  const [inventoryMap, setInventoryMap] = useState<Record<string, ResourceInventoryItem>>(initial.inventoryMap);
  const [wizardMap, setWizardMap] = useState<Record<string, WizardStepRecord>>(initial.wizardMap);
  const [printOrders, setPrintOrders] = useState<PrintOrderRecord[]>(initial.printOrders);
  const [costConfig, setCostConfig] = useState<CostEstimateConfig>(initial.costConfig);
  const [books, setBooks] = useState<LibraryBook[]>(initial.books);
  const [readers, setReaders] = useState<LibraryReader[]>(initial.readers);

  const hasRemoteDesignDocRef = useRef(false);

  // Track which doc IDs already exist in Firestore so we use updateDoc vs setDoc safely
  const [remoteDocIds, setRemoteDocIds] = useState<{
    profileExists: boolean;
    costExists: boolean;
    designExists: boolean;
    training: Set<string>;
    checklist: Set<string>;
    inventory: Set<string>;
    wizard: Set<string>;
  }>({
    profileExists: false,
    costExists: false,
    designExists: false,
    training: new Set(),
    checklist: new Set(),
    inventory: new Set(),
    wizard: new Set(),
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Persist local mirror whenever state changes
  useEffect(() => {
    try {
      const payload: LocalSnapshot = {
        schoolProfile,
        trainingMap,
        checklistMap,
        inventoryMap,
        wizardMap,
        printOrders,
        costConfig,
        books,
        readers,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    schoolProfile,
    trainingMap,
    checklistMap,
    inventoryMap,
    wizardMap,
    printOrders,
    costConfig,
    books,
    readers,
  ]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setEmailVerified(Boolean(currentUser?.emailVerified));
      setAuthReady(true);
      if (!currentUser) {
        setCloudSynced(false);
        setIsDbAdmin(false);
        setAdminSchools([]);
        setAdminTickets([]);
        setAdminLogs([]);
        setAdminAccounts([]);
        setMySupportTickets([]);
      }
    });
    return () => unsub();
  }, []);

  // Check if signed-in verified user is in /admins/{uid}
  useEffect(() => {
    if (!authReady || !user || !emailVerified) {
      setIsDbAdmin(false);
      return;
    }
    const adminRef = doc(db, 'admins', user.uid);
    const unsub = onSnapshot(
      adminRef,
      (snap) => {
        setIsDbAdmin(snap.exists());
      },
      () => {
        setIsDbAdmin(false);
      }
    );
    return () => unsub();
  }, [authReady, user, emailVerified]);

  // Listen to global system maintenance settings & own support tickets when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    const unsubSettings = onSnapshot(
      doc(db, 'systemSettings', 'global'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setSystemSettings({
            maintenanceMode: Boolean(d.maintenanceMode),
            announcementSi: String(d.announcementSi ?? ''),
            announcementEn: String(d.announcementEn ?? ''),
            supportEmail: String(d.supportEmail ?? DEFAULT_SUPPORT_EMAIL),
            supportPhone: String(d.supportPhone ?? ''),
            updatedBy: String(d.updatedBy ?? ''),
          });
        }
      },
      () => {
        // default settings remain active if doc doesn't exist yet
      }
    );

    const unsubOwnTickets = onSnapshot(
      query(collection(db, 'supportTickets'), where('ownerId', '==', user.uid)),
      (snap) => {
        const list: SupportTicket[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            ticketId: docSnap.id,
            ownerId: String(d.ownerId ?? ''),
            schoolName: String(d.schoolName ?? ''),
            contactEmail: String(d.contactEmail ?? ''),
            category: (d.category as SupportTicket['category']) || 'technical',
            subject: String(d.subject ?? ''),
            message: String(d.message ?? ''),
            status: (d.status as SupportTicket['status']) || 'open',
            adminNote: String(d.adminNote ?? ''),
            createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : '',
            updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : '',
          });
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setMySupportTickets(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'supportTickets')
    );

    return () => {
      unsubSettings();
      unsubOwnTickets();
    };
  }, [authReady, user]);

  // Admin real-time listeners (only active for verified bootstrap admin)
  useEffect(() => {
    if (!authReady || !user || !isBootstrapAdmin) return;
    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'libraries'),
        (snap) => {
          const list: AdminSchoolSummary[] = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            list.push({
              ownerId: docSnap.id,
              schoolName: String(d.schoolName ?? ''),
              schoolNameEn: String(d.schoolNameEn ?? ''),
              schoolCode: String(d.schoolCode ?? ''),
              district: String(d.district ?? ''),
              schoolEmail: String(d.schoolEmail ?? ''),
              schoolPhone: String(d.schoolPhone ?? ''),
              librarianName: String(d.librarianName ?? ''),
              totalBooks: Number(d.totalBooks ?? 0),
              totalStudents: Number(d.totalStudents ?? 0),
              totalTeachers: Number(d.totalTeachers ?? 0),
              accountStatus: d.accountStatus === 'maintenance_hold' ? 'maintenance_hold' : 'active',
              updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : '',
            });
          });
          setAdminSchools(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'libraries')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'supportTickets'),
        (snap) => {
          const list: SupportTicket[] = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            list.push({
              ticketId: docSnap.id,
              ownerId: String(d.ownerId ?? ''),
              schoolName: String(d.schoolName ?? ''),
              contactEmail: String(d.contactEmail ?? ''),
              category: (d.category as SupportTicket['category']) || 'technical',
              subject: String(d.subject ?? ''),
              message: String(d.message ?? ''),
              status: (d.status as SupportTicket['status']) || 'open',
              adminNote: String(d.adminNote ?? ''),
              createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : '',
              updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : '',
            });
          });
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setAdminTickets(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'supportTickets')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'adminLogs'),
        (snap) => {
          const list: AdminAuditLog[] = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            list.push({
              logId: docSnap.id,
              action: (d.action as AdminAuditLog['action']) || 'maintenance_updated',
              targetEmail: String(d.targetEmail ?? ''),
              targetSchoolName: String(d.targetSchoolName ?? ''),
              details: String(d.details ?? ''),
              performedByUid: String(d.performedByUid ?? ''),
              performedByEmail: String(d.performedByEmail ?? ''),
              createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : '',
            });
          });
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setAdminLogs(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'adminLogs')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'admins'),
        (snap) => {
          const list: AdminAccountRecord[] = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            list.push({
              uid: docSnap.id,
              email: String(d.email ?? ''),
              displayName: String(d.displayName ?? ''),
              role: d.role === 'super_admin' ? 'super_admin' : 'admin',
              addedBy: String(d.addedBy ?? ''),
            });
          });
          setAdminAccounts(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
      )
    );

    return () => unsubs.forEach((fn) => fn());
  }, [authReady, user, isBootstrapAdmin]);

  // Build sanitized owner-editable school profile fields matching firestore.rules
  const buildSanitizedProfileFields = useCallback((profileData: SchoolProfile) => ({
    schoolName: clampStr(profileData.schoolName, 160),
    schoolNameEn: clampStr(profileData.schoolNameEn, 160),
    schoolCode: clampStr(profileData.schoolCode || '', 40),
    district: clampStr(profileData.district || '', 80),
    schoolAddress: clampStr(profileData.schoolAddress, 300),
    schoolPhone: clampStr(profileData.schoolPhone, 40),
    schoolEmail: clampStr(profileData.schoolEmail, 120),
    librarianName: clampStr(profileData.librarianName, 120),
    totalBooks: clampNum(profileData.totalBooks, 0, 1000000),
    accessionedBooks: clampNum(profileData.accessionedBooks, 0, 1000000),
    newBooks: clampNum(profileData.newBooks, 0, 1000000),
    classifiedBooks: clampNum(profileData.classifiedBooks, 0, 1000000),
    totalStudents: clampNum(profileData.totalStudents, 0, 100000),
    totalTeachers: clampNum(profileData.totalTeachers, 0, 10000),
    otherReaders: clampNum(profileData.otherReaders, 0, 10000),
    gradeCount: clampNum(profileData.gradeCount, 1, 20),
    classCount: clampNum(profileData.classCount, 1, 200),
    shelfCount: clampNum(profileData.shelfCount, 0, 5000),
    bufferPercent: clampNum(profileData.bufferPercent, 0, 100),
  }), []);

  // Ensure root library workspace exists in Firestore before attaching subcollection writes
  const ensureRootLibraryDoc = useCallback(
    async (
      uid: string,
      profileData: SchoolProfile,
      verified: boolean
    ): Promise<'created' | 'exists' | 'skipped'> => {
      if (!verified) return 'skipped';
      const rootPath = `libraries/${uid}`;
      const rootRef = doc(db, 'libraries', uid);
      try {
        const snap = await getDoc(rootRef);
        if (!snap.exists()) {
          await setDoc(rootRef, {
            ownerId: uid,
            accountStatus: 'active',
            ...buildSanitizedProfileFields(profileData),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setRemoteDocIds((prev) => ({ ...prev, profileExists: true }));
          return 'created';
        }
        setRemoteDocIds((prev) => ({ ...prev, profileExists: true }));
        return 'exists';
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, rootPath);
      }
    },
    [buildSanitizedProfileFields]
  );

  // Attach real-time Firestore listeners when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    let active = true;
    const unsubs: (() => void)[] = [];

    const setup = async () => {
      if (emailVerified) {
        await ensureRootLibraryDoc(uid, schoolProfile, true);
      }
      if (!active) return;

      // 1. Root school profile
      unsubs.push(
        onSnapshot(
          doc(db, 'libraries', uid),
          (snap) => {
            if (snap.exists()) {
              const d = snap.data();
              setRemoteDocIds((prev) => ({ ...prev, profileExists: true }));
              setSchoolProfile((prev) => ({
                schoolName: String(d.schoolName ?? DEFAULT_SCHOOL_PROFILE.schoolName),
                schoolNameEn: String(d.schoolNameEn ?? DEFAULT_SCHOOL_PROFILE.schoolNameEn),
                schoolCode: String(d.schoolCode ?? ''),
                district: String(d.district ?? ''),
                accountStatus: d.accountStatus === 'maintenance_hold' ? 'maintenance_hold' : 'active',
                schoolAddress: String(d.schoolAddress ?? ''),
                schoolPhone: String(d.schoolPhone ?? ''),
                schoolEmail: String(d.schoolEmail ?? ''),
                librarianName: String(d.librarianName ?? ''),
                totalBooks: Number(d.totalBooks ?? 0),
                accessionedBooks: Number(d.accessionedBooks ?? 0),
                newBooks: Number(d.newBooks ?? 0),
                classifiedBooks: Number(d.classifiedBooks ?? 0),
                totalStudents: Number(d.totalStudents ?? 0),
                totalTeachers: Number(d.totalTeachers ?? 0),
                otherReaders: Number(d.otherReaders ?? 0),
                gradeCount: Number(d.gradeCount ?? 1),
                classCount: Number(d.classCount ?? 1),
                shelfCount: Number(d.shelfCount ?? 0),
                bufferPercent: Number(d.bufferPercent ?? 10),
                punchDesign: hasRemoteDesignDocRef.current
                  ? sanitizePunchDesign(prev.punchDesign)
                  : d.punchDesign
                    ? sanitizePunchDesign(d.punchDesign as Partial<PunchCardDesignConfig>)
                    : sanitizePunchDesign(prev.punchDesign),
              }));
            }
          },
          (err) => handleFirestoreError(err, OperationType.GET, `libraries/${uid}`)
        )
      );

      // 2. Training subcollection
      const trainPath = `libraries/${uid}/training`;
      unsubs.push(
        onSnapshot(
          query(collection(db, trainPath), where('ownerId', '==', uid)),
          (snap) => {
            const next: Record<string, TrainingProgressRecord> = {};
            const ids = new Set<string>();
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              ids.add(docSnap.id);
              next[docSnap.id] = {
                lessonId: docSnap.id,
                completed: Boolean(d.completed),
                quizScore: Number(d.quizScore ?? 0),
                quizTotal: Number(d.quizTotal ?? 0),
                practicalDone: Boolean(d.practicalDone),
                notes: String(d.notes ?? ''),
              };
            });
            setRemoteDocIds((prev) => ({ ...prev, training: ids }));
            setTrainingMap(next);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, trainPath)
        )
      );

      // 3. Checklist subcollection
      const checkPath = `libraries/${uid}/checklist`;
      unsubs.push(
        onSnapshot(
          query(collection(db, checkPath), where('ownerId', '==', uid)),
          (snap) => {
            const next: Record<string, ChecklistRecord> = {};
            const ids = new Set<string>();
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              ids.add(docSnap.id);
              next[docSnap.id] = {
                itemId: docSnap.id,
                phaseId: String(d.phaseId ?? ''),
                checked: Boolean(d.checked),
                note: String(d.note ?? ''),
              };
            });
            setRemoteDocIds((prev) => ({ ...prev, checklist: ids }));
            setChecklistMap(next);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, checkPath)
        )
      );

      // 4. Inventory subcollection
      const invPath = `libraries/${uid}/inventory`;
      unsubs.push(
        onSnapshot(
          query(collection(db, invPath), where('ownerId', '==', uid)),
          (snap) => {
            const ids = new Set<string>();
            const merged = buildInitialInventoryMap();
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              ids.add(docSnap.id);
              merged[docSnap.id] = {
                resourceId: docSnap.id,
                nameSi: String(d.nameSi ?? ''),
                nameEn: String(d.nameEn ?? ''),
                category: (d.category as ResourceInventoryItem['category']) || 'printed',
                unit: String(d.unit ?? 'ඒකක'),
                requiredQty: Number(d.requiredQty ?? 0),
                availableQty: Number(d.availableQty ?? 0),
                purchasedQty: Number(d.purchasedQty ?? 0),
                usedQty: Number(d.usedQty ?? 0),
                printedQty: Number(d.printedQty ?? 0),
                unitPrice: Number(d.unitPrice ?? 0),
                purchaseDate: String(d.purchaseDate ?? ''),
                supplier: String(d.supplier ?? ''),
                notes: String(d.notes ?? ''),
              };
            });
            setRemoteDocIds((prev) => ({ ...prev, inventory: ids }));
            setInventoryMap(merged);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, invPath)
        )
      );

      // 5. Wizard steps subcollection
      const wizPath = `libraries/${uid}/wizard`;
      unsubs.push(
        onSnapshot(
          query(collection(db, wizPath), where('ownerId', '==', uid)),
          (snap) => {
            const merged = buildInitialWizardMap();
            const ids = new Set<string>();
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              ids.add(docSnap.id);
              merged[docSnap.id] = {
                stepId: docSnap.id,
                status: (d.status as WizardStepRecord['status']) || 'not_started',
                summaryNote: String(d.summaryNote ?? ''),
                targetDate: String(d.targetDate ?? ''),
              };
            });
            setRemoteDocIds((prev) => ({ ...prev, wizard: ids }));
            setWizardMap(merged);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, wizPath)
        )
      );

      // 6. Print Orders subcollection
      const orderPath = `libraries/${uid}/printOrders`;
      unsubs.push(
        onSnapshot(
          query(collection(db, orderPath), where('ownerId', '==', uid)),
          (snap) => {
            const list: PrintOrderRecord[] = [];
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              list.push({
                orderId: docSnap.id,
                templateId: String(d.templateId ?? ''),
                templateName: String(d.templateName ?? ''),
                quantity: Number(d.quantity ?? 1),
                sheetsNeeded: Number(d.sheetsNeeded ?? 1),
                paperType: String(d.paperType ?? 'A4'),
                gsm: Number(d.gsm ?? 80),
                colorMode: d.colorMode === 'color' ? 'color' : 'bw',
                status: (d.status as PrintOrderRecord['status']) || 'planned',
              });
            });
            setPrintOrders(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, orderPath)
        )
      );

      // 7. Cost Config
      const costPath = `libraries/${uid}/costConfig/default`;
      unsubs.push(
        onSnapshot(
          doc(db, 'libraries', uid, 'costConfig', 'default'),
          (snap) => {
            if (snap.exists()) {
              const d = snap.data();
              setRemoteDocIds((prev) => ({ ...prev, costExists: true }));
              setCostConfig({
                a4SheetPrice: Number(d.a4SheetPrice ?? 6),
                cardboardPrice: Number(d.cardboardPrice ?? 28),
                printingPrice: Number(d.printingPrice ?? 12),
                laminationPrice: Number(d.laminationPrice ?? 90),
                cuttingPrice: Number(d.cuttingPrice ?? 1500),
                gluePrice: Number(d.gluePrice ?? 1800),
                otherCosts: Number(d.otherCosts ?? 0),
                currency: String(d.currency ?? 'Rs.'),
              });
            }
          },
          (err) => handleFirestoreError(err, OperationType.GET, costPath)
        )
      );

      // 7b. Punch Card Design & School Logo Config
      const designPath = `libraries/${uid}/designConfig/default`;
      unsubs.push(
        onSnapshot(
          doc(db, 'libraries', uid, 'designConfig', 'default'),
          (snap) => {
            if (snap.exists()) {
              hasRemoteDesignDocRef.current = true;
              const d = snap.data() as Partial<PunchCardDesignConfig>;
              setRemoteDocIds((prev) => ({ ...prev, designExists: true }));
              setSchoolProfile((prev) => ({
                ...prev,
                punchDesign: sanitizePunchDesign(d),
              }));
            }
          },
          (err) => handleFirestoreError(err, OperationType.GET, designPath)
        )
      );

      // 8. Integrated Books subcollection
      const booksPath = `libraries/${uid}/books`;
      unsubs.push(
        onSnapshot(
          query(collection(db, booksPath), where('ownerId', '==', uid)),
          (snap) => {
            if (snap.empty) return;
            const list: LibraryBook[] = [];
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              list.push({
                id: docSnap.id,
                accessionNo: String(d.accessionNo ?? ''),
                classificationNo: String(d.classificationNo ?? ''),
                title: String(d.title ?? ''),
                author: String(d.author ?? ''),
                category: String(d.category ?? ''),
                shelfNo: String(d.shelfNo ?? ''),
              });
            });
            setBooks(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, booksPath)
        )
      );

      // 9. Integrated Readers subcollection
      const readersPath = `libraries/${uid}/readers`;
      unsubs.push(
        onSnapshot(
          query(collection(db, readersPath), where('ownerId', '==', uid)),
          (snap) => {
            if (snap.empty) return;
            const list: LibraryReader[] = [];
            snap.forEach((docSnap) => {
              const d = docSnap.data();
              list.push({
                id: docSnap.id,
                readerIdCode: String(d.readerIdCode ?? ''),
                fullName: String(d.fullName ?? ''),
                roleType: (d.roleType as LibraryReader['roleType']) || 'student',
                grade: String(d.grade ?? ''),
                className: String(d.className ?? ''),
                validUntil: String(d.validUntil ?? ''),
              });
            });
            setReaders(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, readersPath)
        )
      );

      setCloudSynced(emailVerified);
    };

    void setup();

    return () => {
      active = false;
      unsubs.forEach((fn) => fn());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user, emailVerified]);

  // --- Auth Actions ---
  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Google ගිණුම සාර්ථකව සම්බන්ධ විය — සියලු දත්ත Cloud Database හි සුරැකේ.');
      return { ok: true };
    } catch (err) {
      const mapped = mapFirebaseAuthErrorSi(err);
      showToast(mapped.messageSi);
      return { ok: false, errorCode: mapped.code, errorMessageSi: mapped.messageSi };
    }
  }, [showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        setEmailVerified(Boolean(cred.user.emailVerified));
        if (!cred.user.emailVerified) {
          showToast('පිවිසීම සාර්ථකයි. Cloud Sync සඳහා විද්‍යුත් තැපෑල තහවුරු කරන්න.');
          return { ok: true, needsVerification: true };
        }
        showToast('පාසල් ගිණුමට සාර්ථකව පිවිසියා.');
        return { ok: true };
      } catch (err) {
        const mapped = mapFirebaseAuthErrorSi(err);
        return { ok: false, errorCode: mapped.code, errorMessageSi: mapped.messageSi };
      }
    },
    [showToast]
  );

  const registerSchoolWithEmail = useCallback(
    async (input: SchoolRegistrationInput): Promise<AuthActionResult> => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
        if (input.librarianName.trim()) {
          await updateProfile(cred.user, { displayName: clampStr(input.librarianName.trim(), 120) });
        }
        const nextProfile: SchoolProfile = {
          ...schoolProfile,
          schoolName: clampStr(input.schoolName.trim() || schoolProfile.schoolName, 160),
          schoolNameEn: clampStr(input.schoolNameEn.trim() || input.schoolName.trim(), 160),
          schoolCode: clampStr(input.schoolCode.trim(), 40),
          district: clampStr(input.district.trim(), 80),
          schoolEmail: clampStr(input.email.trim(), 120),
          schoolPhone: clampStr(input.schoolPhone.trim(), 40),
          librarianName: clampStr(input.librarianName.trim(), 120),
          totalBooks: clampNum(input.totalBooks, 0, 1000000),
          accessionedBooks: clampNum(input.totalBooks, 0, 1000000),
          totalStudents: clampNum(input.totalStudents, 0, 100000),
          accountStatus: 'active',
        };
        setSchoolProfile(nextProfile);
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // ignore if rate-limited
        }
        showToast('පාසල සාර්ථකව ලියාපදිංචි විය! Cloud Sync සඳහා ඊමේල් ලිපිනය තහවුරු කරන්න.');
        return { ok: true, needsVerification: !cred.user.emailVerified };
      } catch (err) {
        const mapped = mapFirebaseAuthErrorSi(err);
        return { ok: false, errorCode: mapped.code, errorMessageSi: mapped.messageSi };
      }
    },
    [schoolProfile, showToast]
  );

  const setupAdminAccountWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const normalized = email.trim().toLowerCase();
      if (!BOOTSTRAP_ADMIN_EMAILS.includes(normalized)) {
        return {
          ok: false,
          errorMessageSi:
            'මෙම විද්‍යුත් තැපැල් ලිපිනය බලයලත් පරිපාලක ගිණුමක් ලෙස ලියාපදිංචි කර නොමැත.',
        };
      }
      try {
        const cred = await createUserWithEmailAndPassword(auth, normalized, password);
        await updateProfile(cred.user, { displayName: 'System Administrator' });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // ignore if rate-limited
        }
        showToast(
          'පරිපාලක ගිණුම සාදන ලදී! Admin පුවරුව විවෘත කිරීමට ඔබගේ විද්‍යුත් තැපෑලට ලැබුණු සබැඳිය තහවුරු කරන්න.'
        );
        return { ok: true, needsVerification: !cred.user.emailVerified };
      } catch (err) {
        const mapped = mapFirebaseAuthErrorSi(err);
        return { ok: false, errorCode: mapped.code, errorMessageSi: mapped.messageSi };
      }
    },
    [showToast]
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      const mapped = mapFirebaseAuthErrorSi(err);
      return { ok: false, errorCode: mapped.code, errorMessageSi: mapped.messageSi };
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('තහවුරු කිරීමේ විද්‍යුත් තැපෑල නැවත යවන ලදී. ඔබගේ Inbox / Spam පරීක්ෂා කරන්න.');
    } catch {
      showToast('ඊමේල් යැවීම මොහොතකට සීමා වී ඇත. මිනිත්තුවකින් නැවත උත්සාහ කරන්න.');
    }
  }, [showToast]);

  const refreshEmailVerification = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await auth.currentUser.reload();
      // Force fresh JWT token so Firestore Security Rules immediately see email_verified == true
      await auth.currentUser.getIdToken(true);
      const verified = Boolean(auth.currentUser.emailVerified);
      setEmailVerified(verified);
      if (verified) {
        showToast('විද්‍යුත් තැපෑල තහවුරු විය! Cloud Database ස්වයංක්‍රීයව සම්බන්ධ වෙමින් පවතී.');
      } else {
        showToast('තවමත් තහවුරු වී නැත. ඔබගේ Inbox හි ඇති සබැඳිය ක්ලික් කර නැවත පරීක්ෂා කරන්න.');
      }
      return verified;
    } catch {
      return false;
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setCloudSynced(false);
    setSchoolProfile(DEFAULT_SCHOOL_PROFILE);
    setTrainingMap({});
    setChecklistMap({});
    setInventoryMap(buildInitialInventoryMap());
    setWizardMap(buildInitialWizardMap());
    setPrintOrders([]);
    setCostConfig(DEFAULT_COST_CONFIG);
    setBooks(INITIAL_SAMPLE_BOOKS);
    setReaders(INITIAL_SAMPLE_READERS);
    hasRemoteDesignDocRef.current = false;
    setRemoteDocIds({
      profileExists: false,
      costExists: false,
      designExists: false,
      training: new Set(),
      checklist: new Set(),
      inventory: new Set(),
      wizard: new Set(),
    });
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    showToast('ගිණුමෙන් සාර්ථකව ඉවත් විය.');
  }, [showToast]);

  // --- Mutations (optimistic local + verified Firestore write when signed in & verified) ---
  const saveSchoolProfile = useCallback(
    async (patch: Partial<SchoolProfile>) => {
      const merged: SchoolProfile = { ...schoolProfile, ...patch };
      setSchoolProfile(merged);
      if (!user || !emailVerified) {
        showToast(
          user
            ? 'පාසල් දත්ත දේශීයව සුරැකුණි (Cloud Sync සඳහා ඊමේල් තහවුරු කරන්න).'
            : 'පාසල් දත්ත සුරකින ලදී (Cloud Sync සඳහා පාසල් ගිණුමෙන් පිවිසෙන්න).'
        );
        return;
      }
      setIsSaving(true);
      const path = `libraries/${user.uid}`;
      const writeProfile = async () => {
        const state = await ensureRootLibraryDoc(user.uid, merged, true);
        if (state === 'created') return;
        await updateDoc(doc(db, 'libraries', user.uid), {
          ...buildSanitizedProfileFields(merged),
          updatedAt: serverTimestamp(),
        });
      };
      try {
        await writeProfile();
        showToast('පාසල් සහ පුස්තකාල දත්ත Database හි සුරකින ලදී.');
      } catch (err) {
        const isPermErr =
          typeof err === 'object' &&
          err !== null &&
          (('code' in err && String((err as { code: unknown }).code).includes('permission-denied')) ||
            (err instanceof Error && err.message.toLowerCase().includes('permission')));
        if (isPermErr && auth.currentUser) {
          try {
            await auth.currentUser.reload();
            await auth.currentUser.getIdToken(true);
            if (!auth.currentUser.emailVerified) {
              setEmailVerified(false);
              showToast('පාසල් දත්ත දේශීයව සුරැකුණි (Cloud Sync සඳහා ඊමේල් තහවුරු කරන්න).');
              return;
            }
            await writeProfile();
            showToast('පාසල් සහ පුස්තකාල දත්ත Database හි සුරකින ලදී.');
            return;
          } catch (retryErr) {
            handleFirestoreError(retryErr, OperationType.UPDATE, path);
          }
        }
        handleFirestoreError(err, OperationType.UPDATE, path);
      } finally {
        setIsSaving(false);
      }
    },
    [schoolProfile, user, emailVerified, ensureRootLibraryDoc, buildSanitizedProfileFields, showToast]
  );

  const savePunchDesign = useCallback(
    async (patch: Partial<PunchCardDesignConfig>) => {
      const nextDesign = sanitizePunchDesign({
        ...(schoolProfile.punchDesign || DEFAULT_PUNCH_CARD_DESIGN),
        ...patch,
      });
      const mergedProfile: SchoolProfile = { ...schoolProfile, punchDesign: nextDesign };
      setSchoolProfile(mergedProfile);
      if (!user || !emailVerified) {
        showToast(
          user
            ? 'පාසලට අනන්‍ය පන්ච් කාඩ් සැලසුම දේශීයව සුරැකුණි (Cloud Sync සඳහා ඊමේල් තහවුරු කරන්න).'
            : 'පාසලට අනන්‍ය පන්ච් කාඩ් සැලසුම යොදන ලදී (Cloud Sync සඳහා පාසල් ගිණුමෙන් පිවිසෙන්න).'
        );
        return;
      }
      setIsSaving(true);
      const designPath = `libraries/${user.uid}/designConfig/default`;
      const designRef = doc(db, 'libraries', user.uid, 'designConfig', 'default');
      let lastOp: 'ensureRoot' | 'getDesign' | 'createDesign' | 'updateDesign' = 'ensureRoot';
      const writeDesign = async () => {
        lastOp = 'ensureRoot';
        await ensureRootLibraryDoc(user.uid, mergedProfile, true);
        lastOp = 'getDesign';
        const existingDesignSnap = await getDoc(designRef);
        if (existingDesignSnap.exists()) {
          lastOp = 'updateDesign';
          await updateDoc(designRef, {
            ...nextDesign,
            updatedAt: serverTimestamp(),
          });
        } else {
          lastOp = 'createDesign';
          await setDoc(designRef, {
            ownerId: user.uid,
            ...nextDesign,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        hasRemoteDesignDocRef.current = true;
        setRemoteDocIds((prev) => ({ ...prev, designExists: true }));
      };
      try {
        await writeDesign();
        showToast('පාසලට අනන්‍ය පන්ච් කාඩ් සැලසුම Database හි සුරකින ලදී.');
      } catch (err) {
        const isPermErr =
          typeof err === 'object' &&
          err !== null &&
          (('code' in err && String((err as { code: unknown }).code).includes('permission-denied')) ||
            (err instanceof Error && err.message.toLowerCase().includes('permission')));
        if (isPermErr && auth.currentUser) {
          try {
            await auth.currentUser.reload();
            const tokenRes = await auth.currentUser.getIdTokenResult(true);
            if (!auth.currentUser.emailVerified || tokenRes.claims.email_verified !== true) {
              setEmailVerified(false);
              showToast('පාසලට අනන්‍ය පන්ච් කාඩ් සැලසුම දේශීයව සුරැකුණි (Cloud Sync සඳහා ඊමේල් තහවුරු කරන්න).');
              return;
            }
            await writeDesign();
            showToast('පාසලට අනන්‍ය පන්ච් කාඩ් සැලසුම Database හි සුරකින ලදී.');
            return;
          } catch (retryErr) {
            console.error(
              'Failed to sync punchDesign to Firestore:',
              JSON.stringify({
                path: designPath,
                op: lastOp,
                uid: auth.currentUser.uid,
                emailVerified: auth.currentUser.emailVerified,
                logoLen: nextDesign.customLogoDataUrl.length,
                logoPrefix: nextDesign.customLogoDataUrl.slice(0, 26),
                themeId: nextDesign.themeId,
                headerStyle: nextDesign.headerStyle,
                accentColor: nextDesign.accentColor,
                error: retryErr instanceof Error ? retryErr.message : String(retryErr),
              })
            );
            showToast('සැලසුම/ලාංඡනය මෙම උපාංගයේ යොදන ලදී (Cloud Sync අසාර්ථක විය — අන්තර්ජාල සම්බන්ධතාව පරීක්ෂා කර නැවත සුරකින්න).');
            return;
          }
        }
        console.error(
          'Failed to sync punchDesign to Firestore:',
          JSON.stringify({
            path: designPath,
            op: lastOp,
            logoLen: nextDesign.customLogoDataUrl.length,
            error: err instanceof Error ? err.message : String(err),
          })
        );
        showToast('සැලසුම/ලාංඡනය මෙම උපාංගයේ යොදන ලදී (Cloud Sync අසාර්ථක විය — අන්තර්ජාල සම්බන්ධතාව පරීක්ෂා කර නැවත සුරකින්න).');
      } finally {
        setIsSaving(false);
      }
    },
    [schoolProfile, user, emailVerified, ensureRootLibraryDoc, showToast]
  );

  const saveTrainingProgress = useCallback(
    async (record: TrainingProgressRecord) => {
      const lessonId = sanitizeId(record.lessonId, 32);
      setTrainingMap((prev) => ({ ...prev, [lessonId]: { ...record, lessonId } }));
      if (!user || !emailVerified) {
        showToast('පුහුණු ප්‍රගතිය සුරකින ලදී.');
        return;
      }
      setIsSaving(true);
      const path = `libraries/${user.uid}/training/${lessonId}`;
      const ref = doc(db, 'libraries', user.uid, 'training', lessonId);
      try {
        if (remoteDocIds.training.has(lessonId)) {
          await updateDoc(ref, {
            completed: Boolean(record.completed),
            quizScore: clampNum(record.quizScore, 0, 100),
            quizTotal: clampNum(record.quizTotal, 0, 100),
            practicalDone: Boolean(record.practicalDone),
            notes: clampStr(record.notes, 1000),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ownerId: user.uid,
            lessonId,
            completed: Boolean(record.completed),
            quizScore: clampNum(record.quizScore, 0, 100),
            quizTotal: clampNum(record.quizTotal, 0, 100),
            practicalDone: Boolean(record.practicalDone),
            notes: clampStr(record.notes, 1000),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('පාඩමේ ප්‍රගතිය Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      } finally {
        setIsSaving(false);
      }
    },
    [user, emailVerified, remoteDocIds.training, showToast]
  );

  const toggleChecklistItem = useCallback(
    async (itemId: string, phaseId: string, checked: boolean, note?: string) => {
      const cleanId = sanitizeId(itemId, 64);
      const cleanPhase = sanitizeId(phaseId, 32);
      const finalNote = clampStr(note ?? checklistMap[cleanId]?.note ?? '', 400);
      setChecklistMap((prev) => ({
        ...prev,
        [cleanId]: { itemId: cleanId, phaseId: cleanPhase, checked, note: finalNote },
      }));
      if (!user || !emailVerified) return;
      const path = `libraries/${user.uid}/checklist/${cleanId}`;
      const ref = doc(db, 'libraries', user.uid, 'checklist', cleanId);
      try {
        if (remoteDocIds.checklist.has(cleanId)) {
          await updateDoc(ref, {
            checked: Boolean(checked),
            note: finalNote,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ownerId: user.uid,
            itemId: cleanId,
            phaseId: cleanPhase,
            checked: Boolean(checked),
            note: finalNote,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [checklistMap, user, emailVerified, remoteDocIds.checklist]
  );

  const saveInventoryItem = useCallback(
    async (item: ResourceInventoryItem) => {
      const resourceId = sanitizeId(item.resourceId, 64);
      const cleanItem: ResourceInventoryItem = {
        ...item,
        resourceId,
        nameSi: clampStr(item.nameSi, 120),
        nameEn: clampStr(item.nameEn, 120),
        unit: clampStr(item.unit, 40),
        requiredQty: clampNum(item.requiredQty, 0, 1000000),
        availableQty: clampNum(item.availableQty, 0, 1000000),
        purchasedQty: clampNum(item.purchasedQty, 0, 1000000),
        usedQty: clampNum(item.usedQty, 0, 1000000),
        printedQty: clampNum(item.printedQty, 0, 1000000),
        unitPrice: clampNum(item.unitPrice, 0, 10000000),
        purchaseDate: clampStr(item.purchaseDate, 30),
        supplier: clampStr(item.supplier, 160),
        notes: clampStr(item.notes, 500),
      };
      setInventoryMap((prev) => ({ ...prev, [resourceId]: cleanItem }));
      if (!user || !emailVerified) {
        showToast('සම්පත් දත්ත යාවත්කාලීන කරන ලදී.');
        return;
      }
      setIsSaving(true);
      const path = `libraries/${user.uid}/inventory/${resourceId}`;
      const ref = doc(db, 'libraries', user.uid, 'inventory', resourceId);
      try {
        if (remoteDocIds.inventory.has(resourceId)) {
          await updateDoc(ref, {
            nameSi: cleanItem.nameSi,
            nameEn: cleanItem.nameEn,
            category: cleanItem.category,
            unit: cleanItem.unit,
            requiredQty: cleanItem.requiredQty,
            availableQty: cleanItem.availableQty,
            purchasedQty: cleanItem.purchasedQty,
            usedQty: cleanItem.usedQty,
            printedQty: cleanItem.printedQty,
            unitPrice: cleanItem.unitPrice,
            purchaseDate: cleanItem.purchaseDate,
            supplier: cleanItem.supplier,
            notes: cleanItem.notes,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ownerId: user.uid,
            ...cleanItem,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('සම්පත් ඉන්වෙන්ටරි Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      } finally {
        setIsSaving(false);
      }
    },
    [user, emailVerified, remoteDocIds.inventory, showToast]
  );

  const deleteInventoryItem = useCallback(
    async (resourceId: string) => {
      const cleanId = sanitizeId(resourceId, 64);
      setInventoryMap((prev) => {
        const copy = { ...prev };
        delete copy[cleanId];
        return copy;
      });
      if (!user || !emailVerified || !remoteDocIds.inventory.has(cleanId)) return;
      const path = `libraries/${user.uid}/inventory/${cleanId}`;
      try {
        await deleteDoc(doc(db, 'libraries', user.uid, 'inventory', cleanId));
        showToast('සම්පත ඉවත් කරන ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, emailVerified, remoteDocIds.inventory, showToast]
  );

  const saveWizardStep = useCallback(
    async (step: WizardStepRecord) => {
      const stepId = sanitizeId(step.stepId, 32);
      const cleanStep: WizardStepRecord = {
        stepId,
        status: step.status,
        summaryNote: clampStr(step.summaryNote, 2000),
        targetDate: clampStr(step.targetDate, 30),
      };
      setWizardMap((prev) => ({ ...prev, [stepId]: cleanStep }));
      if (!user || !emailVerified) {
        showToast('ක්‍රියාත්මක කිරීමේ පියවර සුරකින ලදී.');
        return;
      }
      setIsSaving(true);
      const path = `libraries/${user.uid}/wizard/${stepId}`;
      const ref = doc(db, 'libraries', user.uid, 'wizard', stepId);
      try {
        if (remoteDocIds.wizard.has(stepId)) {
          await updateDoc(ref, {
            status: cleanStep.status,
            summaryNote: cleanStep.summaryNote,
            targetDate: cleanStep.targetDate,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ownerId: user.uid,
            ...cleanStep,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('පියවර Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      } finally {
        setIsSaving(false);
      }
    },
    [user, emailVerified, remoteDocIds.wizard, showToast]
  );

  const createPrintOrder = useCallback(
    async (order: Omit<PrintOrderRecord, 'orderId'>) => {
      const orderId = sanitizeId(`ord-${Date.now()}`, 64);
      const cleanOrder: PrintOrderRecord = {
        orderId,
        templateId: sanitizeId(order.templateId, 64),
        templateName: clampStr(order.templateName, 120),
        quantity: clampNum(order.quantity, 1, 500000),
        sheetsNeeded: clampNum(order.sheetsNeeded, 1, 100000),
        paperType: clampStr(order.paperType, 80),
        gsm: clampNum(order.gsm, 50, 500),
        colorMode: order.colorMode === 'color' ? 'color' : 'bw',
        status: order.status,
      };
      setPrintOrders((prev) => [cleanOrder, ...prev]);
      if (!user || !emailVerified) {
        showToast('මුද්‍රණ ඇණවුම සටහන් කරන ලදී.');
        return;
      }
      const path = `libraries/${user.uid}/printOrders/${orderId}`;
      try {
        await setDoc(doc(db, 'libraries', user.uid, 'printOrders', orderId), {
          ownerId: user.uid,
          ...cleanOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('මුද්‍රණ ඇණවුම Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, emailVerified, showToast]
  );

  const updatePrintOrderStatus = useCallback(
    async (orderId: string, status: PrintOrderRecord['status']) => {
      setPrintOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
      if (!user || !emailVerified) return;
      const cleanId = sanitizeId(orderId, 64);
      const path = `libraries/${user.uid}/printOrders/${cleanId}`;
      try {
        await updateDoc(doc(db, 'libraries', user.uid, 'printOrders', cleanId), {
          status,
          updatedAt: serverTimestamp(),
        });
        showToast('මුද්‍රණ තත්ත්වය යාවත්කාලීන කරන ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, emailVerified, showToast]
  );

  const deletePrintOrder = useCallback(
    async (orderId: string) => {
      setPrintOrders((prev) => prev.filter((o) => o.orderId !== orderId));
      if (!user || !emailVerified) return;
      const cleanId = sanitizeId(orderId, 64);
      const path = `libraries/${user.uid}/printOrders/${cleanId}`;
      try {
        await deleteDoc(doc(db, 'libraries', user.uid, 'printOrders', cleanId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, emailVerified]
  );

  const saveCostConfig = useCallback(
    async (patch: Partial<CostEstimateConfig>) => {
      const merged: CostEstimateConfig = { ...costConfig, ...patch };
      setCostConfig(merged);
      if (!user || !emailVerified) {
        showToast('වියදම් සැකසුම් සුරකින ලදී.');
        return;
      }
      const path = `libraries/${user.uid}/costConfig/default`;
      const ref = doc(db, 'libraries', user.uid, 'costConfig', 'default');
      try {
        const payload = {
          a4SheetPrice: clampNum(merged.a4SheetPrice, 0, 10000),
          cardboardPrice: clampNum(merged.cardboardPrice, 0, 10000),
          printingPrice: clampNum(merged.printingPrice, 0, 10000),
          laminationPrice: clampNum(merged.laminationPrice, 0, 10000),
          cuttingPrice: clampNum(merged.cuttingPrice, 0, 100000),
          gluePrice: clampNum(merged.gluePrice, 0, 100000),
          otherCosts: clampNum(merged.otherCosts, 0, 10000000),
          currency: clampStr(merged.currency || 'Rs.', 10),
        };
        if (remoteDocIds.costExists) {
          await updateDoc(ref, { ...payload, updatedAt: serverTimestamp() });
        } else {
          await setDoc(ref, {
            ownerId: user.uid,
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setRemoteDocIds((prev) => ({ ...prev, costExists: true }));
        }
        showToast('වියදම් ඇස්තමේන්තු සැකසුම් Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [costConfig, user, emailVerified, remoteDocIds.costExists, showToast]
  );

  const addBook = useCallback(
    async (book: Omit<LibraryBook, 'id'>) => {
      const id = sanitizeId(`bk-${Date.now()}`, 64);
      const cleanBook: LibraryBook = {
        id,
        accessionNo: clampStr(book.accessionNo, 40),
        classificationNo: clampStr(book.classificationNo, 40),
        title: clampStr(book.title, 200),
        author: clampStr(book.author, 140),
        category: clampStr(book.category, 80),
        shelfNo: clampStr(book.shelfNo, 40),
      };
      setBooks((prev) => [cleanBook, ...prev]);
      if (!user || !emailVerified) {
        showToast('පොත එක් කරන ලදී.');
        return;
      }
      const path = `libraries/${user.uid}/books/${id}`;
      try {
        await setDoc(doc(db, 'libraries', user.uid, 'books', id), {
          ownerId: user.uid,
          accessionNo: cleanBook.accessionNo,
          classificationNo: cleanBook.classificationNo,
          title: cleanBook.title,
          author: cleanBook.author,
          category: cleanBook.category,
          shelfNo: cleanBook.shelfNo,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('පොත Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, emailVerified, showToast]
  );

  const bulkAddBooks = useCallback(
    async (items: Omit<LibraryBook, 'id'>[]): Promise<number> => {
      const capped = items.slice(0, 1000);
      if (capped.length === 0) return 0;

      const stamp = Date.now();
      const prepared: LibraryBook[] = capped.map((book, idx) => ({
        id: sanitizeId(`bk-${stamp}-${idx}`, 64),
        accessionNo: clampStr(book.accessionNo, 40),
        classificationNo: clampStr(book.classificationNo || '000', 40),
        title: clampStr(book.title, 200),
        author: clampStr(book.author || '-', 140),
        category: clampStr(book.category || 'සාමාන්‍ය', 80),
        shelfNo: clampStr(book.shelfNo || 'S-01', 40),
      }));

      if (!user || !emailVerified) {
        setBooks((prev) => [...prepared, ...prev]);
        showToast(`පොත් ${prepared.length}ක් සාර්ථකව එක් කරන ලදී.`);
        return prepared.length;
      }

      setIsSaving(true);
      try {
        const CHUNK_SIZE = 350;
        for (let i = 0; i < prepared.length; i += CHUNK_SIZE) {
          const chunk = prepared.slice(i, i + CHUNK_SIZE);
          const batch = writeBatch(db);
          for (const b of chunk) {
            batch.set(doc(db, 'libraries', user.uid, 'books', b.id), {
              ownerId: user.uid,
              accessionNo: b.accessionNo,
              classificationNo: b.classificationNo,
              title: b.title,
              author: b.author,
              category: b.category,
              shelfNo: b.shelfNo,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
        showToast(`පොත් ${prepared.length}ක් Cloud Database වෙත සාර්ථකව උඩුගත විය.`);
        return prepared.length;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `libraries/${user.uid}/books`);
        return 0;
      } finally {
        setIsSaving(false);
      }
    },
    [user, emailVerified, showToast]
  );

  const deleteBook = useCallback(
    async (bookId: string) => {
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      if (!user || !emailVerified) return;
      const cleanId = sanitizeId(bookId, 64);
      try {
        await deleteDoc(doc(db, 'libraries', user.uid, 'books', cleanId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `libraries/${user.uid}/books/${cleanId}`);
      }
    },
    [user, emailVerified]
  );

  const addReader = useCallback(
    async (reader: Omit<LibraryReader, 'id'>) => {
      const id = sanitizeId(`rd-${Date.now()}`, 64);
      const cleanReader: LibraryReader = {
        id,
        readerIdCode: clampStr(reader.readerIdCode, 40),
        fullName: clampStr(reader.fullName, 160),
        roleType: reader.roleType,
        grade: clampStr(reader.grade, 30),
        className: clampStr(reader.className, 30),
        validUntil: clampStr(reader.validUntil, 30),
      };
      setReaders((prev) => [cleanReader, ...prev]);
      if (!user || !emailVerified) {
        showToast('පාඨකයා එක් කරන ලදී.');
        return;
      }
      const path = `libraries/${user.uid}/readers/${id}`;
      try {
        await setDoc(doc(db, 'libraries', user.uid, 'readers', id), {
          ownerId: user.uid,
          readerIdCode: cleanReader.readerIdCode,
          fullName: cleanReader.fullName,
          roleType: cleanReader.roleType,
          grade: cleanReader.grade,
          className: cleanReader.className,
          validUntil: cleanReader.validUntil,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('පාඨකයා Database හි සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, emailVerified, showToast]
  );

  const bulkAddReaders = useCallback(
    async (items: Omit<LibraryReader, 'id'>[]): Promise<number> => {
      const capped = items.slice(0, 1000);
      if (capped.length === 0) return 0;

      const stamp = Date.now();
      const defaultValid = `${new Date().getFullYear()}-12-31`;
      const prepared: LibraryReader[] = capped.map((reader, idx) => ({
        id: sanitizeId(`rd-${stamp}-${idx}`, 64),
        readerIdCode: clampStr(reader.readerIdCode, 40),
        fullName: clampStr(reader.fullName, 160),
        roleType:
          reader.roleType === 'teacher' || reader.roleType === 'other' ? reader.roleType : 'student',
        grade: clampStr(reader.grade || '-', 30),
        className: clampStr(reader.className || '-', 30),
        validUntil: clampStr(reader.validUntil || defaultValid, 30),
      }));

      if (!user || !emailVerified) {
        setReaders((prev) => [...prepared, ...prev]);
        showToast(`පාඨකයන් ${prepared.length}ක් සාර්ථකව එක් කරන ලදී.`);
        return prepared.length;
      }

      setIsSaving(true);
      try {
        const CHUNK_SIZE = 350;
        for (let i = 0; i < prepared.length; i += CHUNK_SIZE) {
          const chunk = prepared.slice(i, i + CHUNK_SIZE);
          const batch = writeBatch(db);
          for (const r of chunk) {
            batch.set(doc(db, 'libraries', user.uid, 'readers', r.id), {
              ownerId: user.uid,
              readerIdCode: r.readerIdCode,
              fullName: r.fullName,
              roleType: r.roleType,
              grade: r.grade,
              className: r.className,
              validUntil: r.validUntil,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
        showToast(`පාඨකයන් ${prepared.length}ක් Cloud Database වෙත සාර්ථකව උඩුගත විය.`);
        return prepared.length;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `libraries/${user.uid}/readers`);
        return 0;
      } finally {
        setIsSaving(false);
      }
    },
    [user, emailVerified, showToast]
  );

  const deleteReader = useCallback(
    async (readerId: string) => {
      setReaders((prev) => prev.filter((r) => r.id !== readerId));
      if (!user || !emailVerified) return;
      const cleanId = sanitizeId(readerId, 64);
      try {
        await deleteDoc(doc(db, 'libraries', user.uid, 'readers', cleanId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `libraries/${user.uid}/readers/${cleanId}`);
      }
    },
    [user, emailVerified]
  );

  // --- Support Ticket Submission (School -> Admin) ---
  const submitSupportTicket = useCallback(
    async (
      category: SupportTicket['category'],
      subject: string,
      message: string
    ): Promise<boolean> => {
      if (!user || !emailVerified) {
        showToast('සහාය ඉල්ලීමක් යැවීමට තහවුරු කළ පාසල් ගිණුමකින් පිවිස සිටිය යුතුය.');
        return false;
      }
      const ticketId = sanitizeId(`tkt-${Date.now()}`, 64);
      const path = `supportTickets/${ticketId}`;
      try {
        await setDoc(doc(db, 'supportTickets', ticketId), {
          ticketId,
          ownerId: user.uid,
          schoolName: clampStr(schoolProfile.schoolName, 160),
          contactEmail: clampStr(user.email || schoolProfile.schoolEmail, 120),
          category,
          subject: clampStr(subject.trim(), 160),
          message: clampStr(message.trim(), 1500),
          status: 'open',
          adminNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('ඔබගේ සහාය / නඩත්තු ඉල්ලීම පරිපාලක වෙත යවන ලදී.');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, emailVerified, schoolProfile.schoolName, schoolProfile.schoolEmail, showToast]
  );

  // --- Admin Maintenance Actions ---
  const writeAdminAuditLog = useCallback(
    async (
      action: AdminAuditLog['action'],
      targetEmail: string,
      targetSchoolName: string,
      details: string
    ) => {
      if (!user || !isAdmin) return;
      const logId = sanitizeId(`log-${Date.now()}`, 64);
      try {
        await setDoc(doc(db, 'adminLogs', logId), {
          logId,
          action,
          targetEmail: clampStr(targetEmail, 120),
          targetSchoolName: clampStr(targetSchoolName, 160),
          details: clampStr(details, 600),
          performedByUid: user.uid,
          performedByEmail: clampStr(user.email || '', 120),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `adminLogs/${logId}`);
      }
    },
    [user, isAdmin]
  );

  const adminSendPasswordReset = useCallback(
    async (targetEmail: string, targetSchoolName: string): Promise<AuthActionResult> => {
      if (!user || !isAdmin) {
        return { ok: false, errorMessageSi: 'පරිපාලක අවසරය අවශ්‍යයි.' };
      }
      const cleanEmail = targetEmail.trim();
      if (!cleanEmail) {
        return { ok: false, errorMessageSi: 'වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.' };
      }
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        await writeAdminAuditLog(
          'password_reset_sent',
          cleanEmail,
          targetSchoolName || 'School Account',
          `Password reset email dispatched to ${cleanEmail}`
        );
        showToast(`${cleanEmail} වෙත මුරපද Reset සබැඳිය සාර්ථකව යවන ලදී.`);
        return { ok: true };
      } catch (err) {
        const mapped = mapFirebaseAuthErrorSi(err);
        showToast(mapped.messageSi);
        return { ok: false, errorCode: mapped.code, errorMessageSi: mapped.messageSi };
      }
    },
    [user, isAdmin, writeAdminAuditLog, showToast]
  );

  const adminUpdateSystemSettings = useCallback(
    async (patch: Partial<SystemSettings>) => {
      if (!user || !isAdmin) return;
      const merged: SystemSettings = { ...systemSettings, ...patch };
      setSystemSettings(merged);
      const ref = doc(db, 'systemSettings', 'global');
      try {
        await setDoc(ref, {
          maintenanceMode: Boolean(merged.maintenanceMode),
          announcementSi: clampStr(merged.announcementSi, 500),
          announcementEn: clampStr(merged.announcementEn, 500),
          supportEmail: clampStr(merged.supportEmail, 120),
          supportPhone: clampStr(merged.supportPhone, 40),
          updatedBy: clampStr(user.email || user.uid, 120),
          updatedAt: serverTimestamp(),
        });
        await writeAdminAuditLog(
          'maintenance_updated',
          user.email || '',
          'Global System',
          `Maintenance mode: ${merged.maintenanceMode ? 'ON' : 'OFF'}`
        );
        showToast('පද්ධති නඩත්තු සැකසුම් සුරකින ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'systemSettings/global');
      }
    },
    [user, isAdmin, systemSettings, writeAdminAuditLog, showToast]
  );

  const adminUpdateSchoolStatus = useCallback(
    async (
      ownerId: string,
      accountStatus: 'active' | 'maintenance_hold',
      schoolName: string,
      schoolEmail: string
    ) => {
      if (!user || !isAdmin) return;
      const cleanOwnerId = sanitizeId(ownerId, 128);
      try {
        await updateDoc(doc(db, 'libraries', cleanOwnerId), {
          accountStatus,
          updatedAt: serverTimestamp(),
        });
        await writeAdminAuditLog(
          'school_status_changed',
          schoolEmail,
          schoolName,
          `Account status changed to ${accountStatus}`
        );
        showToast(`${schoolName} තත්ත්වය යාවත්කාලීන කරන ලදී.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `libraries/${cleanOwnerId}`);
      }
    },
    [user, isAdmin, writeAdminAuditLog, showToast]
  );

  const adminUpdateTicket = useCallback(
    async (
      ticketId: string,
      status: SupportTicket['status'],
      adminNote: string,
      schoolName: string,
      contactEmail: string
    ) => {
      if (!user || !isAdmin) return;
      const cleanId = sanitizeId(ticketId, 64);
      try {
        await updateDoc(doc(db, 'supportTickets', cleanId), {
          status,
          adminNote: clampStr(adminNote, 800),
          updatedAt: serverTimestamp(),
        });
        await writeAdminAuditLog(
          'ticket_resolved',
          contactEmail,
          schoolName,
          `Ticket ${cleanId} updated to ${status}`
        );
        showToast('සහාය ඉල්ලීම යාවත්කාලීන කරන ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `supportTickets/${cleanId}`);
      }
    },
    [user, isAdmin, writeAdminAuditLog, showToast]
  );

  const adminAddAdminAccount = useCallback(
    async (uid: string, email: string, displayName: string) => {
      if (!user || !isAdmin) return;
      const cleanUid = sanitizeId(uid.trim(), 128);
      try {
        await setDoc(doc(db, 'admins', cleanUid), {
          uid: cleanUid,
          email: clampStr(email.trim(), 120),
          displayName: clampStr(displayName.trim() || email.trim(), 120),
          role: 'admin',
          addedBy: user.uid,
          createdAt: serverTimestamp(),
        });
        await writeAdminAuditLog(
          'admin_added',
          email.trim(),
          displayName.trim() || email.trim(),
          `Added admin UID ${cleanUid}`
        );
        showToast('නව පරිපාලක ගිණුම එක් කරන ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
      }
    },
    [user, isAdmin, writeAdminAuditLog, showToast]
  );

  const adminRemoveAdminAccount = useCallback(
    async (uid: string, email: string) => {
      if (!user || !isAdmin || uid === user.uid) return;
      const cleanUid = sanitizeId(uid, 128);
      try {
        await deleteDoc(doc(db, 'admins', cleanUid));
        await writeAdminAuditLog('admin_removed', email, 'Admin Role', `Removed admin UID ${cleanUid}`);
        showToast('පරිපාලක අවසරය ඉවත් කරන ලදී.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `admins/${cleanUid}`);
      }
    },
    [user, isAdmin, writeAdminAuditLog, showToast]
  );

  // --- Computed Resource Calculations (Sections 7 & 8) ---
  const totalReadersCount =
    schoolProfile.totalStudents + schoolProfile.totalTeachers + schoolProfile.otherReaders;

  const calculatedRequirements = useMemo<CalculatedRequirementRow[]>(() => {
    const booksBase = Math.max(0, schoolProfile.totalBooks);
    const readersBase = Math.max(0, totalReadersCount);
    const pct = Math.max(0, schoolProfile.bufferPercent) / 100;

    const withBuffer = (base: number) => {
      const extra = Math.ceil(base * pct);
      return { base, extra, req: base + extra };
    };

    const getAvail = (key: string) => inventoryMap[key]?.availableQty ?? 0;
    const getPrinted = (key: string, tplId?: string) => {
      const invPrinted = inventoryMap[key]?.printedQty ?? 0;
      const orderPrinted = tplId
        ? printOrders
            .filter((o) => o.templateId === tplId && o.status !== 'planned')
            .reduce((acc, o) => acc + o.quantity, 0)
        : 0;
      return Math.max(invPrinted, orderPrinted);
    };

    const makeRow = (
      key: string,
      nameSi: string,
      nameEn: string,
      base: number,
      cardsPerA4: number,
      paperType: string,
      gsm: number,
      templateId?: CalculatedRequirementRow['templateId']
    ): CalculatedRequirementRow => {
      const { extra, req } = withBuffer(base);
      const avail = getAvail(key);
      const printed = getPrinted(key, templateId);
      const deficit = Math.max(0, req - avail);
      const toPrint = deficit;
      const sheetsNeeded = toPrint > 0 ? Math.ceil(toPrint / cardsPerA4) : 0;
      return {
        key,
        nameSi,
        nameEn,
        templateId,
        baseQty: base,
        extraQty: extra,
        requiredQty: req,
        availableQty: avail,
        printedQty: printed,
        deficitQty: deficit,
        toPrintQty: toPrint,
        cardsPerA4,
        sheetsNeeded,
        paperType,
        gsm,
      };
    };

    // Derived Punch-Card System operational quantities (strictly the 10 Punch-Card templates + Trays)
    const accessionSheetsBase = Math.max(25, Math.ceil(booksBase / 20));
    const issueRegisterSheets = Math.max(40, Math.ceil(readersBase * 0.25));
    const returnRegisterSheets = Math.max(40, Math.ceil(readersBase * 0.25));
    const overdueFormsBase = Math.max(30, Math.ceil(readersBase * 0.2));
    const punchGuidesBase = 31; // Days 01–31 tray date dividers
    const boxesBase = Math.max(2, Math.ceil(booksBase / 500) + Math.ceil(schoolProfile.classCount / 10));

    return [
      makeRow('book-cards', 'පොත් පන්ච් කාඩ්පත්', 'Book Punch Cards (75×125mm)', booksBase, 4, 'Ivory / Bristol Cardstock', 220, 'book-card'),
      makeRow('book-pockets', 'පොත් සාක්කු', 'Book Pockets (88×112mm)', booksBase, 2, 'Manila / Kraft Paper', 180, 'book-pocket'),
      makeRow('reader-cards', 'පාඨක පන්ච් කාඩ්පත්', 'Reader Punch Cards (90×125mm)', readersBase, 4, 'Heavy Bristol Cardstock', 250, 'reader-card'),
      makeRow('date-due-slips', 'භාරදිය යුතු දින පත්‍රිකා', 'Date Due Slips (75×125mm)', booksBase, 4, 'A4 Bond Paper', 80, 'date-due-slip'),
      makeRow('punch-guide-cards', 'පන්ච් පෙට්ටි දින බෙදුම් (01–31)', 'Date Guide Dividers (75×135mm)', punchGuidesBase, 4, 'Colored Bristol Board', 250, 'punch-guide-cards'),
      makeRow('book-labels', 'පොත් කොඳු DDC ලේබල්', 'DDC Spine Labels (38×25mm)', booksBase, 45, 'A4 Sticker / Bond', 90, 'book-label'),
      makeRow('accession-registers', 'පරිග්‍රහණ / පොත් තොග පිටු', 'Accession Stock Register (A4)', accessionSheetsBase, 1, 'A4 Ledger Paper', 100, 'accession-register'),
      makeRow('issue-registers', 'පොත් බැහැර දීමේ ලේඛන පිටු', 'Book Issue Register (A4)', issueRegisterSheets, 1, 'A4 Ledger Paper', 100, 'issue-register'),
      makeRow('return-registers', 'පොත් භාරගැනීමේ ලේඛන පිටු', 'Book Return Register (A4)', returnRegisterSheets, 1, 'A4 Ledger Paper', 100, 'return-register'),
      makeRow('overdue-forms', 'ප්‍රමාද පොත් දැනුම්දීම්', 'Overdue Notices (2/A4)', overdueFormsBase, 2, 'A4 Bond Paper', 80, 'overdue-notice'),
      makeRow('card-boxes', 'පන්ච් කාඩ් ගොනු පෙට්ටි', 'Punch-Card Trays / Boxes', boxesBase, 1, 'Storage', 0),
    ];
  }, [schoolProfile, totalReadersCount, inventoryMap, printOrders]);

  const trainingStats = useMemo(() => {
    const totalCount = TRAINING_LESSONS.length;
    const completedCount = TRAINING_LESSONS.filter((l) => trainingMap[l.id]?.completed).length;
    const remainingCount = totalCount - completedCount;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    return { completedCount, remainingCount, totalCount, percent };
  }, [trainingMap]);

  const checklistStats = useMemo(() => {
    const allItems = CHECKLIST_PHASES.flatMap((p) => p.items);
    const totalCount = allItems.length;
    const checkedCount = allItems.filter((it) => checklistMap[it.id]?.checked).length;
    const percent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
    let statusCode: 'not_started' | 'in_progress' | 'completed' = 'not_started';
    let statusLabelSi = 'ආරම්භ කර නොමැත';
    if (percent === 100) {
      statusCode = 'completed';
      statusLabelSi = 'සම්පූර්ණ කර ඇත';
    } else if (checkedCount > 0) {
      statusCode = 'in_progress';
      statusLabelSi = 'ක්‍රියාත්මක වෙමින් පවතී';
    }
    return { checkedCount, totalCount, percent, statusLabelSi, statusCode };
  }, [checklistMap]);

  const wizardStats = useMemo(() => {
    const totalCount = WIZARD_STEPS.length;
    const completedCount = WIZARD_STEPS.filter((s) => wizardMap[s.id]?.status === 'completed').length;
    const inProgressCount = WIZARD_STEPS.filter((s) => wizardMap[s.id]?.status === 'in_progress').length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    return { completedCount, inProgressCount, totalCount, percent };
  }, [wizardMap]);

  const inventoryItems = useMemo(() => Object.values(inventoryMap), [inventoryMap]);

  const punchDesign = useMemo(
    () => sanitizePunchDesign(schoolProfile.punchDesign),
    [schoolProfile.punchDesign]
  );

  const value: LibraryContextValue = {
    user,
    authReady,
    isAdmin,
    isBootstrapAdmin,
    emailVerified,
    cloudSynced,
    isSaving,
    toastMessage,
    showToast,
    signInWithGoogle,
    signInWithEmail,
    registerSchoolWithEmail,
    setupAdminAccountWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshEmailVerification,
    signOutUser,
    schoolProfile,
    punchDesign,
    trainingMap,
    checklistMap,
    inventoryItems,
    wizardMap,
    printOrders,
    costConfig,
    books,
    readers,
    systemSettings,
    mySupportTickets,
    adminSchools,
    adminTickets,
    adminLogs,
    adminAccounts,
    calculatedRequirements,
    totalReadersCount,
    trainingStats,
    checklistStats,
    wizardStats,
    saveSchoolProfile,
    savePunchDesign,
    saveTrainingProgress,
    toggleChecklistItem,
    saveInventoryItem,
    deleteInventoryItem,
    saveWizardStep,
    createPrintOrder,
    updatePrintOrderStatus,
    deletePrintOrder,
    saveCostConfig,
    addBook,
    bulkAddBooks,
    deleteBook,
    addReader,
    bulkAddReaders,
    deleteReader,
    submitSupportTicket,
    adminSendPasswordReset,
    adminUpdateSystemSettings,
    adminUpdateSchoolStatus,
    adminUpdateTicket,
    adminAddAdminAccount,
    adminRemoveAdminAccount,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
