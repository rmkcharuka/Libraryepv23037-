export type PrimaryNavId =
  | 'workspace-setup'
  | 'punch-card-studio'
  | 'moe-documents'
  | 'study-hub'
  | 'admin';

export type NavSectionId =
  | PrimaryNavId
  | 'quick-start'
  | 'dashboard'
  | 'introduction'
  | 'training'
  | 'wizard'
  | 'school-data'
  | 'calculator'
  | 'planner'
  | 'print-center'
  | 'inventory'
  | 'checklist'
  | 'guides'
  | 'rules-posters'
  | 'reports'
  | 'maintenance';

export type PunchEmblemStyle = 'none' | 'crest' | 'book' | 'lamp' | 'lotus' | 'monogram' | 'custom';
export type PunchLogoPlacement = 'all' | 'pocket-and-cards' | 'pocket-only';
export type PunchAccentColor = '#0F5132' | '#1E3A8A' | '#7F1D1D' | '#111827' | '#115E59' | '#78350F';
export type PunchHolePosition = 'bottom-center' | 'top-left' | 'top-center' | 'side-edge' | 'none';
export type PunchBorderStyle = 'solid' | 'double' | 'rounded';
export type PunchHeaderStyle = 'tinted-band' | 'solid-banner' | 'framed-classic' | 'minimal-line';
export type PunchThemeId =
  | 'classic-emerald'
  | 'royal-blue'
  | 'heritage-maroon'
  | 'modern-teal'
  | 'warm-amber'
  | 'ink-saver-minimal';
export type PunchCardLanguage = 'si-en' | 'si-only';

export interface PunchLibraryTheme {
  id: PunchThemeId;
  nameSi: string;
  nameEn: string;
  descriptionSi: string;
  accentColor: PunchAccentColor;
  tintColor: string;
  borderStyle: PunchBorderStyle;
  headerStyle: PunchHeaderStyle;
  recommendedColorMode: 'color' | 'bw';
}

export interface PunchCardDesignConfig {
  themeId: PunchThemeId;
  headerStyle: PunchHeaderStyle;
  schoolMotto: string;
  libraryTitleSi: string;
  emblemStyle: PunchEmblemStyle;
  customLogoDataUrl: string;
  logoPlacement: PunchLogoPlacement;
  monogramText: string;
  accentColor: PunchAccentColor;
  punchPosition: PunchHolePosition;
  punchHoleDiameterMm: number;
  borderStyle: PunchBorderStyle;
  loanDays: number;
  maxBooksPerReader: number;
  accPrefix: string;
  readerPrefix: string;
  customCardRuleSi: string;
  cardFooterNoteSi: string;
  showPhotoBox: boolean;
  cardLanguage: PunchCardLanguage;
}

export interface SchoolProfile {
  schoolName: string;
  schoolNameEn: string;
  schoolCode?: string;
  district?: string;
  accountStatus?: 'active' | 'maintenance_hold';
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;
  librarianName: string;
  totalBooks: number;
  accessionedBooks: number;
  newBooks: number;
  classifiedBooks: number;
  totalStudents: number;
  totalTeachers: number;
  otherReaders: number;
  gradeCount: number;
  classCount: number;
  shelfCount: number;
  bufferPercent: number;
  punchDesign?: PunchCardDesignConfig;
}

export interface SchoolRegistrationInput {
  email: string;
  password: string;
  schoolName: string;
  schoolNameEn: string;
  schoolCode: string;
  district: string;
  librarianName: string;
  schoolPhone: string;
  totalBooks: number;
  totalStudents: number;
}

export interface SystemSettings {
  maintenanceMode: boolean;
  announcementSi: string;
  announcementEn: string;
  supportEmail: string;
  supportPhone: string;
  updatedBy: string;
  updatedAt?: string;
}

export interface SupportTicket {
  ticketId: string;
  ownerId: string;
  schoolName: string;
  contactEmail: string;
  category: 'password_reset' | 'technical' | 'training' | 'maintenance';
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminNote: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminAuditLog {
  logId: string;
  action:
    | 'password_reset_sent'
    | 'maintenance_updated'
    | 'school_status_changed'
    | 'ticket_resolved'
    | 'admin_added'
    | 'admin_removed';
  targetEmail: string;
  targetSchoolName: string;
  details: string;
  performedByUid: string;
  performedByEmail: string;
  createdAt?: string;
}

export interface AdminSchoolSummary {
  ownerId: string;
  schoolName: string;
  schoolNameEn: string;
  schoolCode: string;
  district: string;
  schoolEmail: string;
  schoolPhone: string;
  librarianName: string;
  totalBooks: number;
  totalStudents: number;
  totalTeachers: number;
  accountStatus: 'active' | 'maintenance_hold';
  updatedAt?: string;
}

export interface AdminAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'admin';
  addedBy: string;
}

export interface TrainingProgressRecord {
  lessonId: string;
  completed: boolean;
  quizScore: number;
  quizTotal: number;
  practicalDone: boolean;
  notes: string;
}

export interface ChecklistRecord {
  itemId: string;
  phaseId: string;
  checked: boolean;
  note: string;
}

export type InventoryCategory = 'printed' | 'stationery' | 'storage';

export interface ResourceInventoryItem {
  resourceId: string;
  nameSi: string;
  nameEn: string;
  category: InventoryCategory;
  unit: string;
  requiredQty: number;
  availableQty: number;
  purchasedQty: number;
  usedQty: number;
  printedQty: number;
  unitPrice: number;
  purchaseDate: string;
  supplier: string;
  notes: string;
}

export type WizardStatus = 'not_started' | 'in_progress' | 'completed';

export interface WizardStepRecord {
  stepId: string;
  status: WizardStatus;
  summaryNote: string;
  targetDate: string;
}

export type PrintOrderStatus = 'planned' | 'printed' | 'cut_ready';

export interface PrintOrderRecord {
  orderId: string;
  templateId: string;
  templateName: string;
  quantity: number;
  sheetsNeeded: number;
  paperType: string;
  gsm: number;
  colorMode: 'bw' | 'color';
  status: PrintOrderStatus;
}

export interface CostEstimateConfig {
  a4SheetPrice: number;
  cardboardPrice: number;
  printingPrice: number;
  laminationPrice: number;
  cuttingPrice: number;
  gluePrice: number;
  otherCosts: number;
  currency: string;
}

export interface LibraryBook {
  id: string;
  accessionNo: string;
  classificationNo: string;
  title: string;
  author: string;
  category: string;
  shelfNo: string;
}

export interface LibraryReader {
  id: string;
  readerIdCode: string;
  fullName: string;
  roleType: 'student' | 'teacher' | 'other';
  grade: string;
  className: string;
  validUntil: string;
}

export type TemplateId =
  | 'book-card'
  | 'book-pocket'
  | 'reader-card'
  | 'date-due-slip'
  | 'book-label'
  | 'punch-guide-cards'
  | 'reader-reg-form'
  | 'book-reg-form'
  | 'accession-register'
  | 'issue-register'
  | 'return-register'
  | 'overdue-notice'
  | 'lost-book-report'
  | 'damaged-book-report'
  | 'inventory-sheet'
  | 'write-off-register'
  | 'periodicals-register'
  | 'donation-register'
  | 'daily-activity-sheet'
  | 'library-rules-poster'
  | 'shelf-labels';

export type TemplateGroup = 'punch-card' | 'moe-circular';

export type MoeSubCategory = 'stock' | 'circulation' | 'verification' | 'daily';

export type PunchSystemRole = 'card' | 'register';

export interface TemplateSpec {
  id: TemplateId;
  code: string;
  group: TemplateGroup;
  punchSystemCore?: boolean;
  punchSystemRole?: PunchSystemRole;
  moeSubCategory?: MoeSubCategory;
  moeCircularRefSi?: string;
  supportsPunchHole?: boolean;
  nameSi: string;
  nameEn: string;
  category: 'card' | 'form' | 'register' | 'notice' | 'poster';
  widthMm: number;
  heightMm: number;
  standardNote: string;
  isInternationalStandard: boolean;
  marginsMm: number;
  cuttingGapMm: number;
  orientation: 'portrait' | 'landscape';
  cardsPerA4: number;
  colsPerA4: number;
  rowsPerA4: number;
  fontFamily: string;
  fontSizePt: string;
  paperType: string;
  paperTypeSi: string;
  gsm: number;
  printingMethod: string;
  sided: 'Single-sided' | 'Double-sided';
  lamination: string;
  usageSi: string;
  cuttingInstructionsSi: string;
  foldingInstructionsSi: string;
  glueInstructionsSi: string;
  inventoryKey?: string;
}

export interface CalculatedRequirementRow {
  key: string;
  nameSi: string;
  nameEn: string;
  templateId?: TemplateId;
  baseQty: number;
  extraQty: number;
  requiredQty: number;
  availableQty: number;
  printedQty: number;
  deficitQty: number;
  toPrintQty: number;
  cardsPerA4: number;
  sheetsNeeded: number;
  paperType: string;
  gsm: number;
}
