import type { NavSectionId } from '../types/library';

export interface ChecklistPhase {
  id: string;
  phaseNumber: string;
  titleSi: string;
  titleEn: string;
  items: {
    id: string;
    labelSi: string;
    labelEn: string;
  }[];
}

export const CHECKLIST_PHASES: ChecklistPhase[] = [
  {
    id: 'phase-01',
    phaseNumber: '01',
    titleSi: 'පුස්තකාලය තක්සේරු කිරීම',
    titleEn: 'Library Assessment',
    items: [
      { id: 'p1-1', labelSi: 'පොත් සංඛ්‍යාව තහවුරු කර ඇත.', labelEn: 'Book count verified' },
      { id: 'p1-2', labelSi: 'පොත් ලියාපදිංචි කර ඇත.', labelEn: 'Books registered' },
      { id: 'p1-3', labelSi: 'Accession Numbers තහවුරු කර ඇත.', labelEn: 'Accession numbers verified' },
      { id: 'p1-4', labelSi: 'Classification Numbers තහවුරු කර ඇත.', labelEn: 'Classification numbers verified' },
      { id: 'p1-5', labelSi: 'රාක්ක සකස් කර ඇත.', labelEn: 'Shelves arranged and labeled' },
      { id: 'p1-6', labelSi: 'පාඨක සංඛ්‍යාව තහවුරු කර ඇත.', labelEn: 'Reader count verified' },
      { id: 'p1-7', labelSi: 'දැනට පවතින මුද්‍රිත ද්‍රව්‍ය පරීක්ෂා කර ඇත.', labelEn: 'Existing printed materials audited' },
    ],
  },
  {
    id: 'phase-02',
    phaseNumber: '02',
    titleSi: 'සම්පත් සැලසුම් කිරීම',
    titleEn: 'Resource Planning',
    items: [
      { id: 'p2-1', labelSi: 'Book Cards ප්‍රමාණය සැලසුම් කර ඇත.', labelEn: 'Book Cards planned' },
      { id: 'p2-2', labelSi: 'Book Pockets ප්‍රමාණය සැලසුම් කර ඇත.', labelEn: 'Book Pockets planned' },
      { id: 'p2-3', labelSi: 'Reader Cards ප්‍රමාණය සැලසුම් කර ඇත.', labelEn: 'Reader Cards planned' },
      { id: 'p2-4', labelSi: 'Date Due Slips ප්‍රමාණය සැලසුම් කර ඇත.', labelEn: 'Date Due Slips planned' },
      { id: 'p2-5', labelSi: 'Book Labels ප්‍රමාණය සැලසුම් කර ඇත.', labelEn: 'Book Labels planned' },
      { id: 'p2-6', labelSi: 'Registers (ලේඛන පොත්) සූදානම් කර ඇත.', labelEn: 'Registers planned' },
      { id: 'p2-7', labelSi: 'Files (ගොනු) සූදානම් කර ඇත.', labelEn: 'Files planned' },
      { id: 'p2-8', labelSi: 'Card Boxes (කාඩ්පත් පෙට්ටි) සූදානම් කර ඇත.', labelEn: 'Card Boxes planned' },
      { id: 'p2-9', labelSi: 'Paper (A4 කඩදාසි) සූදානම් කර ඇත.', labelEn: 'A4 Paper planned' },
      { id: 'p2-10', labelSi: 'Cardboard (220–250 GSM කාඩ්බෝඩ්) සූදානම් කර ඇත.', labelEn: 'Cardboard stock planned' },
      { id: 'p2-11', labelSi: 'Glue (මැලියම්) සූදානම් කර ඇත.', labelEn: 'Glue prepared' },
      { id: 'p2-12', labelSi: 'Scissors (කතුරු) සූදානම් කර ඇත.', labelEn: 'Scissors prepared' },
      { id: 'p2-13', labelSi: 'Rulers (අඩිරූල්) සූදානම් කර ඇත.', labelEn: 'Rulers prepared' },
      { id: 'p2-14', labelSi: 'Cutting Tools (කටර්/පේපර් කටර්) සූදානම් කර ඇත.', labelEn: 'Cutting tools prepared' },
    ],
  },
  {
    id: 'phase-03',
    phaseNumber: '03',
    titleSi: 'මුද්‍රණ කටයුතු',
    titleEn: 'Printing & Finishing',
    items: [
      { id: 'p3-1', labelSi: 'Templates තෝරා ඇත.', labelEn: 'Templates selected' },
      { id: 'p3-2', labelSi: 'ප්‍රමාණ (Sizes & 100% Scale) තහවුරු කර ඇත.', labelEn: 'Dimensions verified' },
      { id: 'p3-3', labelSi: 'Sample Print ලබාගෙන ඇත.', labelEn: 'Sample print obtained' },
      { id: 'p3-4', labelSi: 'Sample Print පරීක්ෂා කර ඇත.', labelEn: 'Sample print inspected' },
      { id: 'p3-5', labelSi: 'මුද්‍රණය සම්පූර්ණ කර ඇත.', labelEn: 'Full printing completed' },
      { id: 'p3-6', labelSi: 'කැපීම (Cutting) සම්පූර්ණ කර ඇත.', labelEn: 'Cutting completed' },
      { id: 'p3-7', labelSi: 'Folding (නැමීම) සම්පූර්ණ කර ඇත.', labelEn: 'Folding completed' },
      { id: 'p3-8', labelSi: 'Book Pockets අලවා සකස් කර ඇත.', labelEn: 'Pockets assembled' },
    ],
  },
  {
    id: 'phase-04',
    phaseNumber: '04',
    titleSi: 'පොත් සකස් කිරීම',
    titleEn: 'Book Preparation',
    items: [
      { id: 'p4-1', labelSi: 'Book Cards සකස් කර ඇත.', labelEn: 'Book Cards filled' },
      { id: 'p4-2', labelSi: 'Book Pockets පොත්වල සවි කර ඇත.', labelEn: 'Book Pockets pasted' },
      { id: 'p4-3', labelSi: 'Date Due Slips සවි කර ඇත.', labelEn: 'Date Due Slips pasted' },
      { id: 'p4-4', labelSi: 'Book Labels කොඳු පිටේ සවි කර ඇත.', labelEn: 'Book Labels affixed' },
      { id: 'p4-5', labelSi: 'පොත් නිවැරදි රාක්කයට යොමු කර ඇත.', labelEn: 'Books shelved' },
    ],
  },
  {
    id: 'phase-05',
    phaseNumber: '05',
    titleSi: 'පාඨකයන් සකස් කිරීම',
    titleEn: 'Reader Preparation',
    items: [
      { id: 'p5-1', labelSi: 'Reader Register සකස් කර ඇත.', labelEn: 'Reader Register completed' },
      { id: 'p5-2', labelSi: 'Reader IDs ලබාදී ඇත.', labelEn: 'Reader IDs assigned' },
      { id: 'p5-3', labelSi: 'Reader Cards මුද්‍රණය කර ඇත.', labelEn: 'Reader Cards printed' },
      { id: 'p5-4', labelSi: 'Reader Cards පාඨකයන්ට බෙදාහැර ඇත.', labelEn: 'Reader Cards distributed' },
      { id: 'p5-5', labelSi: 'Library Rules සිසුන්ට හා ගුරුවරුන්ට දැනුවත් කර ඇත.', labelEn: 'Library Rules communicated' },
    ],
  },
  {
    id: 'phase-06',
    phaseNumber: '06',
    titleSi: 'පුහුණුව',
    titleEn: 'Librarian Training',
    items: [
      { id: 'p6-1', labelSi: 'පුස්තකාලයාධිපති පුහුණු පාඨමාලාව සම්පූර්ණ කර ඇත.', labelEn: 'Core training completed' },
      { id: 'p6-2', labelSi: 'Issue Process පුහුණුව සම්පූර්ණ කර ඇත.', labelEn: 'Issue workflow practiced' },
      { id: 'p6-3', labelSi: 'Return Process පුහුණුව සම්පූර්ණ කර ඇත.', labelEn: 'Return workflow practiced' },
      { id: 'p6-4', labelSi: 'Overdue Management පුහුණුව සම්පූර්ණ කර ඇත.', labelEn: 'Overdue management practiced' },
      { id: 'p6-5', labelSi: 'Card Filing පුහුණුව සම්පූර්ණ කර ඇත.', labelEn: 'Card filing practiced' },
    ],
  },
  {
    id: 'phase-07',
    phaseNumber: '07',
    titleSi: 'ක්‍රියාත්මක කිරීම (Launch)',
    titleEn: 'System Launch',
    items: [
      { id: 'p7-1', labelSi: 'ආරම්භක දිනය තීරණය කර ඇත.', labelEn: 'Launch date finalized' },
      { id: 'p7-2', labelSi: 'පුස්තකාල කාමරය සහ නිකුත් කිරීමේ මේසය සූදානම් කර ඇත.', labelEn: 'Library circulation desk ready' },
      { id: 'p7-3', labelSi: 'කාඩ්පත් ගොනු පෙට්ටි (Card Trays) සූදානම් කර ඇත.', labelEn: 'Card filing trays ready' },
      { id: 'p7-4', labelSi: 'දෛනික වාර්තා පොත් සූදානම් කර ඇත.', labelEn: 'Daily registers ready' },
      { id: 'p7-5', labelSi: 'Manual Circulation System නිල වශයෙන් ක්‍රියාත්මක කර ඇත.', labelEn: 'Manual Circulation System live' },
    ],
  },
];

export interface WizardStepDefinition {
  id: string;
  stepNumber: string;
  titleSi: string;
  titleEn: string;
  descriptionSi: string;
  checkPointsSi: string[];
  linkedSection: NavSectionId;
  linkedActionLabelSi: string;
}

export const WIZARD_STEPS: WizardStepDefinition[] = [
  {
    id: 'step-01',
    stepNumber: 'STEP 01',
    titleSi: 'පුස්තකාලය පරීක්ෂා කිරීම',
    titleEn: 'Library Audit & Assessment',
    descriptionSi: 'දැනට පුස්තකාලයේ ඇති පොත්, පාඨකයන්, රාක්ක, Accession හා Classification තත්ත්වය සහ පවතින කාඩ්පත්/ලේඛන පරීක්ෂා කර සටහන් කරන්න.',
    checkPointsSi: [
      'පොත් සංඛ්‍යාව සහ ලියාපදිංචි තත්ත්වය තහවුරු කිරීම',
      'Accession Number සහ Classification තත්ත්වය පරීක්ෂා කිරීම',
      'රාක්ක තත්ත්වය, පවතින කාඩ්පත් සහ ලේඛන පරීක්ෂා කිරීම',
    ],
    linkedSection: 'school-data',
    linkedActionLabelSi: 'පාසල් හා පුස්තකාල දත්ත විවෘත කරන්න',
  },
  {
    id: 'step-02',
    stepNumber: 'STEP 02',
    titleSi: 'දත්ත තහවුරු කිරීම',
    titleEn: 'Verify Books, Readers & School Data',
    descriptionSi: 'පද්ධතියේ ඇති පොත්, සිසුන්, ගුරුවරුන්, ශ්‍රේණි, පන්ති, Accession සහ Classification අංක නිවැරදි බව තහවුරු කරන්න.',
    checkPointsSi: [
      'පාසලේ නම (සිංහල / ඉංග්‍රීසි) සහ ලිපිනය නිවැරදිදැයි බැලීම',
      'ශ්‍රේණි සහ පන්ති සංඛ්‍යාව තහවුරු කිරීම',
      'නියැදි පොත් සහ පාඨක නාමාවලිය යාවත්කාලීන කිරීම',
    ],
    linkedSection: 'school-data',
    linkedActionLabelSi: 'පොත් සහ පාඨක දත්ත පරීක්ෂා කරන්න',
  },
  {
    id: 'step-03',
    stepNumber: 'STEP 03',
    titleSi: 'මුද්‍රණ අවශ්‍යතා ගණනය කිරීම',
    titleEn: 'Calculate Print Resource Quantities',
    descriptionSi: 'පොත් හා පාඨක සංඛ්‍යාව අනුව අමතර ප්‍රතිශතයක් (5% / 10% / 15%) සමඟ Book Cards, Pockets, Reader Cards, Slips, Labels සහ Registers ගණනය කරන්න.',
    checkPointsSi: [
      'අමතර ආරක්ෂිත ප්‍රතිශතය (Buffer %) තෝරාගැනීම',
      'දැනට ඇති කාඩ්පත් ප්‍රමාණය ඇතුළත් කර හිඟය ගණනය කිරීම',
      'අවශ්‍ය A4 කඩදාසි සහ කාඩ්බෝඩ් පිටු ගණන තහවුරු කිරීම',
    ],
    linkedSection: 'calculator',
    linkedActionLabelSi: 'Print Resource Calculator විවෘත කරන්න',
  },
  {
    id: 'step-04',
    stepNumber: 'STEP 04',
    titleSi: 'මුද්‍රණ ආකෘති තෝරාගැනීම',
    titleEn: 'Select Templates, Paper GSM & Layout',
    descriptionSi: 'සෑම ද්‍රව්‍යයකටම ගැළපෙන සම්මත ප්‍රමාණය, Paper Type, GSM අගය, B&W / Color තේරීම සහ A4 පිටු සැලැස්ම තීරණය කරන්න.',
    checkPointsSi: [
      'Book Card (220 GSM) සහ Reader Card (250 GSM) කාඩ්බෝඩ් තහවුරු කිරීම',
      'Book Pocket (160–180 GSM) සහ Date Due Slip (80 GSM) කඩදාසි තහවුරු කිරීම',
      'Print Layout Calculator හරහා පිටුවකට කාඩ්පත් ගණන පරීක්ෂා කිරීම',
    ],
    linkedSection: 'planner',
    linkedActionLabelSi: 'Planner සහ Layout Calculator බලන්න',
  },
  {
    id: 'step-05',
    stepNumber: 'STEP 05',
    titleSi: 'Print Preview පරීක්ෂා කිරීම',
    titleEn: 'Inspect All Print Previews & Sample Print',
    descriptionSi: 'මහා පරිමාණ මුද්‍රණයට පෙර සෑම Template එකකම Print Preview පරීක්ෂා කර, එක් Sample A4 පිටුවක් 100% Scale එකෙන් මුද්‍රණය කර අඩිරූලකින් මැන බලන්න.',
    checkPointsSi: [
      'සිංහල සහ ඉංග්‍රීසි අකුරු පැහැදිලිව පෙනේදැයි පරීක්ෂා කිරීම',
      'Cut Marks, Folding Lines සහ Glue Areas නිවැරදිදැයි බැලීම',
      'Sample පිටුවක් මුද්‍රණය කර Book Card එක Book Pocket එකට පහසුවෙන් බහිනවාදැයි පරීක්ෂා කිරීම',
    ],
    linkedSection: 'print-center',
    linkedActionLabelSi: 'Print Template Center විවෘත කරන්න',
  },
  {
    id: 'step-06',
    stepNumber: 'STEP 06',
    titleSi: 'මුද්‍රණය සහ PDF පැකේජය',
    titleEn: 'Generate PDFs, Print & Cut Materials',
    descriptionSi: 'සියලු PDF ගොනු හෝ සම්පූර්ණ Print Package එක ලබාගෙන මුද්‍රණය, කැපීම (Cutting), නැමීම (Folding) සහ Book Pockets සකස් කිරීම සිදු කරන්න.',
    checkPointsSi: [
      'Batch PDF හෝ සම්පූර්ණ Print Package ZIP ලබාගැනීම',
      'Print Scale 100% (Actual Size / Fit to Page OFF) ලෙස මුද්‍රණය කිරීම',
      'Cut Marks දිගේ කපා, Pockets නමා මැලියම් ගා වියළීමට තැබීම',
    ],
    linkedSection: 'print-center',
    linkedActionLabelSi: 'PDF සහ Print Package ලබාගන්න',
  },
  {
    id: 'step-07',
    stepNumber: 'STEP 07',
    titleSi: 'පොත් සකස් කිරීම',
    titleEn: 'Prepare Physical Books',
    descriptionSi: 'පාඩම 05 පියවර අනුව පොත්වල Book Pockets, Date Due Slips, Book Labels අලවා Book Cards ඇතුළත් කර රාක්කවල පෙළගස්වන්න.',
    checkPointsSi: [
      'පොත්වල රහස් පිටු මුද්‍රාව සහ Accession Number තහවුරු කිරීම',
      'Book Pockets, Slips සහ Spine Labels නිවැරදි ස්ථානවල ඇලවීම',
      'රාක්ක ලේබල් (Shelf Labels) අලවා පොත් DDC පිළිවෙළට තැබීම',
    ],
    linkedSection: 'checklist',
    linkedActionLabelSi: 'පොත් සකස් කිරීමේ Checklist බලන්න',
  },
  {
    id: 'step-08',
    stepNumber: 'STEP 08',
    titleSi: 'පාඨකයන් සකස් කිරීම',
    titleEn: 'Reader Registration & Card Distribution',
    descriptionSi: 'සියලු සිසුන් සහ ගුරුවරුන් Reader Register එකේ ලියාපදිංචි කර Reader Cards මුද්‍රණය කර බෙදාහැර පුස්තකාල නීති දැනුවත් කරන්න.',
    checkPointsSi: [
      'Reader Registration Forms එකතු කර Reader IDs ලබාදීම',
      'Reader Cards බෙදාහැරීම හෝ පන්ති ගොනු පෙට්ටිවල තැබීම',
      'පුස්තකාල නීති පෝස්ටර් (A4 / A3) ප්‍රදර්ශනය කිරීම',
    ],
    linkedSection: 'rules-posters',
    linkedActionLabelSi: 'පුස්තකාල නීති පෝස්ටර් බලන්න',
  },
  {
    id: 'step-09',
    stepNumber: 'STEP 09',
    titleSi: 'පුස්තකාලය ක්‍රියාත්මක කිරීම',
    titleEn: 'Launch Manual Circulation System',
    descriptionSi: 'පුහුණුව සම්පූර්ණ කර, කාඩ්පත් ගොනු පෙට්ටි සහ දෛනික ලේඛන මේසය මත සූදානම් කර සාම්ප්‍රදායික කාඩ්පත් ක්‍රමය නිල වශයෙන් ආරම්භ කරන්න.',
    checkPointsSi: [
      'පුස්තකාලයාධිපති පුහුණු පාඩම් 12 සම්පූර්ණ කර තිබීම',
      'Due Date 1–31 බෙදුම් කාඩ් සහිත Issued Card Tray සූදානම් කිරීම',
      'පළමු පන්තිය සඳහා නියමු (Pilot) පොත් නිකුත් කිරීම ආරම්භ කිරීම',
    ],
    linkedSection: 'training',
    linkedActionLabelSi: 'පුහුණු පාඨමාලාව පරීක්ෂා කරන්න',
  },
  {
    id: 'step-10',
    stepNumber: 'STEP 10',
    titleSi: 'පසු විපරම් කිරීම',
    titleEn: 'Weekly & Monthly Monitoring & Audit',
    descriptionSi: 'දෛනික, සතිපතා සහ මාසික මාර්ගෝපදේශ අනුව ප්‍රමාද පොත්, කාඩ්පත් තොගය සහ පුස්තකාල ප්‍රගතිය අඛණ්ඩව අධීක්ෂණය කරන්න.',
    checkPointsSi: [
      'සතිපතා ප්‍රමාද පොත් (Overdue) පරීක්ෂාව සහ දැනුම්දීම් යැවීම',
      'මාසික ප්‍රගති හා සම්පත් ඉන්වෙන්ටරි වාර්තා මුද්‍රණය කිරීම',
      'වාර්ෂික පොත් තොග සමීක්ෂණය (Stock Verification) සැලසුම් කිරීම',
    ],
    linkedSection: 'reports',
    linkedActionLabelSi: 'ප්‍රගති වාර්තා ලබාගන්න',
  },
];

export interface GuideBlock {
  periodId: 'daily' | 'weekly' | 'monthly';
  titleSi: string;
  titleEn: string;
  subtitleSi: string;
  tasks: {
    titleSi: string;
    detailSi: string;
    timeHintSi: string;
  }[];
}

export const OPERATIONAL_GUIDES: GuideBlock[] = [
  {
    periodId: 'daily',
    titleSi: 'දෛනික මාර්ගෝපදේශය',
    titleEn: 'Daily Library Operations Guide',
    subtitleSi: 'සෑම පාසල් දිනකම පුස්තකාලය විවෘත කිරීමේ සිට වැසීම දක්වා සිදු කළ යුතු කාර්යයන්.',
    tasks: [
      {
        titleSi: 'පොත් නිකුත් කිරීම (Book Issuing)',
        detailSi: 'Reader Card පරීක්ෂා කර, Book Card හා Date Due Slip යාවත්කාලීන කර, Book Card එක Due Date පෙට්ටියේ තබන්න.',
        timeHintSi: 'පුස්තකාල විවෘත කාලය තුළ',
      },
      {
        titleSi: 'පොත් භාරගැනීම (Book Returning)',
        detailSi: 'පොතේ තත්ත්වය පරීක්ෂා කර, Issued Tray එකෙන් Book Card එක ගෙන Return Date ලියා නැවත Book Pocket එකට දමන්න.',
        timeHintSi: 'පුස්තකාල විවෘත කාලය තුළ',
      },
      {
        titleSi: 'කාඩ්පත් යාවත්කාලීන කිරීම සහ ගොනු කිරීම',
        detailSi: 'එදින නිකුත් කළ සියලු Book Cards අදාළ Due Date දින බෙදුම් කාඩ්පත පිටුපස Accession Number අනුපිළිවෙළට පෙළගස්වන්න.',
        timeHintSi: 'දහවල් / පාසල අවසානයේ',
      },
      {
        titleSi: 'පොත් රාක්කයට යොමු කිරීම (Reshelving)',
        detailSi: 'එදින ආපසු භාරගත් පොත් සියල්ල Classification Number අනුව අදාළ රාක්කවල තබන්න.',
        timeHintSi: 'පාසල අවසානයේ මිනිත්තු 15',
      },
      {
        titleSi: 'දෛනික වාර්තා සටහන් කිරීම',
        detailSi: 'Library Daily Activity Sheet එකේ එදින නිකුත් කළ පොත්, භාරගත් පොත් සහ පැමිණි සිසුන් ගණන සටහන් කරන්න.',
        timeHintSi: 'පුස්තකාලය වැසීමට පෙර',
      },
    ],
  },
  {
    periodId: 'weekly',
    titleSi: 'සතිපතා මාර්ගෝපදේශය',
    titleEn: 'Weekly Library Maintenance Guide',
    subtitleSi: 'සෑම සතියකම සඳුදා හෝ සිකුරාදා සිදු කළ යුතු පරීක්ෂා කිරීම්.',
    tasks: [
      {
        titleSi: 'Overdue Books පරීක්ෂා කිරීම',
        detailSi: 'Issued Card Tray එකේ අද දිනයට පෙර දිනවල ඉතිරිව ඇති සියලු Book Cards පරීක්ෂා කර Overdue Notice නිකුත් කරන්න.',
        timeHintSi: 'සෑම සඳුදා උදෑසන',
      },
      {
        titleSi: 'Issued Cards සහ Reader Cards පරීක්ෂාව',
        detailSi: 'කාඩ්පත් පෙට්ටියේ අපිළිවෙළ වූ කාඩ්පත් නිවැරදි අනුපිළිවෙළට සකස් කරන්න; ඉරී ඇති කාඩ්පත් අලුතින් සකස් කරන්න.',
        timeHintSi: 'සිකුරාදා',
      },
      {
        titleSi: 'රාක්ක පිළිවෙළ පරීක්ෂා කිරීම (Shelf Reading)',
        detailSi: 'වැරදි රාක්කවල තබා ඇති පොත් නිවැරදි Classification ස්ථානවලට ගෙන එන්න.',
        timeHintSi: 'සතියකට වරක්',
      },
      {
        titleSi: 'පොත් අස්ථානගතවීම් සහ සුළු අලුත්වැඩියා පරීක්ෂාව',
        detailSi: 'ගැලවුණු Book Pockets, Date Due Slips සහ Spine Labels නැවත අලවා ආරක්ෂා කරන්න.',
        timeHintSi: 'සිකුරාදා පස්වරුවේ',
      },
    ],
  },
  {
    periodId: 'monthly',
    titleSi: 'මාසික මාර්ගෝපදේශය',
    titleEn: 'Monthly Review & Resource Planning Guide',
    subtitleSi: 'සෑම මාසයක් අවසානයේදීම විදුහල්පති වෙත ඉදිරිපත් කළ යුතු සාරාංශ සහ සම්පත් පරීක්ෂාව.',
    tasks: [
      {
        titleSi: 'Book Circulation Summary',
        detailSi: 'මාසය තුළ නිකුත් කළ සහ භාරගත් මුළු පොත් සංඛ්‍යාව Daily Activity Sheets වලින් එකතු කර සටහන් කරන්න.',
        timeHintSi: 'මාසයේ අවසන් සතියේ',
      },
      {
        titleSi: 'Reader Activity Summary',
        detailSi: 'වැඩියෙන්ම පොත් කියවූ පන්ති සහ සිසුන් හඳුනාගෙන උදෑසන රැස්වීමේදී ඇගයීමට යෝජනා කරන්න.',
        timeHintSi: 'මාසයේ අවසන් සතියේ',
      },
      {
        titleSi: 'Overdue, Lost සහ Damaged Books සාරාංශය',
        detailSi: 'දිගුකාලීන ප්‍රමාද පොත්, නැතිවූ පොත් සහ හානි වූ පොත් ලේඛන විදුහල්පතිගේ අවධානයට යොමු කරන්න.',
        timeHintSi: 'මාස අවසානයේ',
      },
      {
        titleSi: 'Resource Inventory සහ Print Requirements පරීක්ෂාව',
        detailSi: 'ඉතිරි Book Cards, Book Pockets, Slips සහ Labels ප්‍රමාණය පරීක්ෂා කර හිඟ ද්‍රව්‍ය නැවත මුද්‍රණයට සැලසුම් කරන්න.',
        timeHintSi: 'මාස අවසානයේ',
      },
    ],
  },
];

export interface RulesPosterDefinition {
  id: string;
  number: string;
  titleSi: string;
  titleEn: string;
  subtitleSi: string;
  rules: string[];
}

export const LIBRARY_RULES_POSTERS: RulesPosterDefinition[] = [
  {
    id: 'poster-general',
    number: '01',
    titleSi: 'පුස්තකාල භාවිත නීති',
    titleEn: 'General Library Usage Rules',
    subtitleSi: 'සියලුම සිසුන් සහ පාඨකයන් පුස්තකාලය තුළ අනුගමනය කළ යුතු පොදු නීති.',
    rules: [
      'පුස්තකාලයට ඇතුළු වන සෑම විටම පාවහන් පිටත පිළිවෙළට තබා නිශ්ශබ්දව ඇතුළු වන්න.',
      'පාසල් බෑග්, ආහාර පාන සහ ජල බෝතල් පුස්තකාලය ඇතුළට ගෙන ඒම සපුරා තහනම්ය.',
      'පුස්තකාල පොත්, පුවත්පත් සහ ගෘහභාණ්ඩ පිරිසිදුව හා ප්‍රවේශමෙන් භාවිත කරන්න.',
      'කියවීමෙන් පසු පොත් රාක්කයේ වැරදි තැනක නොතබා, ඒ සඳහා වෙන් කළ මේසය මත තබන්න.',
      'පුස්තකාලයාධිපතිගේ හෝ පුස්තකාල භාර ගුරුවරයාගේ උපදෙස් සෑම විටම පිළිපදින්න.',
    ],
  },
  {
    id: 'poster-borrowing',
    number: '02',
    titleSi: 'පොත් ලබාගැනීමේ නීති',
    titleEn: 'Book Borrowing Rules',
    subtitleSi: 'කාඩ්පත් ක්‍රමය යටතේ පොත් බැහැරට ගෙන යාමේ නීති රීති.',
    rules: [
      'පොතක් ලබාගැනීමට පැමිණෙන සෑම විටම තම පාඨක කාඩ්පත (Reader Card) රැගෙන ආ යුතුය.',
      'එක් සිසුවෙකුට වරකට උපරිම වශයෙන් පොත් 02 ක් දින 14 ක කාලයකට ලබාගත හැකිය.',
      'වෙනත් සිසුවෙකුගේ පාඨක කාඩ්පත භාවිත කර පොත් ලබාගැනීම තහනම්ය.',
      'විමර්ශන පොත් (Reference Books — ශබ්දකෝෂ, විශ්වකෝෂ) පුස්තකාලය තුළ පමණක් පරිශීලනය කළ යුතුය.',
      'පොත ලබාගන්නා අවස්ථාවේදීම පිටු හෝ කවරයේ හානියක් ඇත්නම් පුස්තකාලයාධිපතිට දැනුම් දෙන්න.',
    ],
  },
  {
    id: 'poster-returning',
    number: '03',
    titleSi: 'පොත් භාරදීමේ නීති',
    titleEn: 'Book Return Rules',
    subtitleSi: 'නියමිත දිනට පොත් ආපසු භාරදීම පිළිබඳ උපදෙස්.',
    rules: [
      'පොතේ පිටුපස අලවා ඇති Date Due Slip එකේ සඳහන් දිනට හෝ ඊට පෙර පොත ආපසු භාරදෙන්න.',
      'පොත භාරදෙන විට පුස්තකාලයාධිපති අතටම භාරදී Return Date සටහන් වූ බව තහවුරු කරගන්න.',
      'පොත තවදුරටත් කියවීමට අවශ්‍ය නම් නියමිත දිනට රැගෙන විත් කාලය දීර්ඝ (Renew) කරගන්න.',
      'ප්‍රමාද වූ පොතක් ඇති විට එය භාරදෙන තෙක් නව පොත් නිකුත් නොකෙරේ.',
      'වාර අවසාන විභාගයට පෙර සියලුම පුස්තකාල පොත් නොපමාව ආපසු භාරදිය යුතුය.',
    ],
  },
  {
    id: 'poster-care',
    number: '04',
    titleSi: 'පොත් ආරක්ෂා කිරීමේ නීති',
    titleEn: 'Book Care & Preservation Rules',
    subtitleSi: 'පොතක් මිතුරෙකු මෙන් රැකගැනීම සෑම පාඨකයෙකුගේම යුතුකමයි.',
    rules: [
      'පොත් පෙරළීමේදී පිරිසිදු වියළි අත් භාවිත කරන්න; පිටු කොන් නැමීමෙන් වළකින්න (Bookmark භාවිත කරන්න).',
      'පොත්වල පෑන්, පැන්සල් හෝ හයිලයිටර් වලින් කිසිවක් ලිවීම හෝ ඉරි ගැසීම තහනම්ය.',
      'පොතේ අලවා ඇති Book Pocket, Date Due Slip සහ Spine Label ගැලවීමෙන් වළකින්න.',
      'වැසි දිනවල පොත් පොලිතින් ආවරණයක දමා තෙමීමෙන් ආරක්ෂා කරගන්න.',
      'පොතක් අහම්බෙන් ඉරුණහොත් තනිව සෙලෝටේප් නොගසා පුස්තකාලයාධිපතිට දැනුම් දෙන්න.',
    ],
  },
  {
    id: 'poster-lost-damaged',
    number: '05',
    titleSi: 'පොත් නැතිවීම සහ හානිවීම පිළිබඳ නීති',
    titleEn: 'Lost & Damaged Book Policy',
    subtitleSi: 'පොතකට හානි වූ විට හෝ නැතිවූ විට අනුගමනය කළ යුතු පිළිවෙත.',
    rules: [
      'ලබාගත් පොතක් නැතිවුවහොත් හෝ හානි වුවහොත් වහාම පුස්තකාලයාධිපතිට දැනුම් දෙන්න.',
      'නැතිවූ පොතක් වෙනුවට එම පොතේම නව පිටපතක් ගෙනැවිත් භාරදිය යුතුය.',
      'එම පොත වෙළඳපොළේ නොමැති නම් පුස්තකාල කමිටුව තීරණය කරන වටිනාකම හෝ සමාන අධ්‍යාපනික පොතක් භාරදිය යුතුය.',
      'පොතක පිටු ඉරා දැමීම හෝ චේතනාන්විතව හානි කිරීම විනය විරෝධී ක්‍රියාවකි.',
      'පාඨක කාඩ්පත (Reader Card) නැතිවුවහොත් පන්ති භාර ගුරුවරයාගේ ලිපියක් මගින් නව කාඩ්පතක් ලබාගත යුතුය.',
    ],
  },
  {
    id: 'poster-silence',
    number: '06',
    titleSi: 'පුස්තකාලයේ නිශ්ශබ්දතාව',
    titleEn: 'Silence & Reading Etiquette',
    subtitleSi: 'සාමකාමී කියවීමේ පරිසරයක් සැමට උරුම කර දෙමු.',
    rules: [
      'පුස්තකාලය තුළ සම්පූර්ණ නිශ්ශබ්දතාව රැකගන්න — අනෙක් අයගේ අවධානයට බාධා නොකරන්න.',
      'අත්‍යවශ්‍ය කරුණක් විමසීමේදී පුස්තකාලයාධිපති සමඟ ඉතා මෘදු හඬින් කතා කරන්න.',
      'පුටු ඇදගෙන යාමෙන් ශබ්ද ඇති නොකර ඔසවා තැබීමට පුරුදු වන්න.',
      'කණ්ඩායම් සාකච්ඡා සඳහා පුස්තකාලය තුළ අවසර නොමැත.',
      'කියවා අවසන් වූ පසු පුටුව පිළිවෙළට මේසය යටට තල්ලු කර නිශ්ශබ්දව පිටව යන්න.',
    ],
  },
  {
    id: 'poster-responsibilities',
    number: '07',
    titleSi: 'පුස්තකාලයේ වගකීම්',
    titleEn: 'Shared Library Responsibilities',
    subtitleSi: 'පාසල් පුස්තකාලය පොදු වත්කමක් ලෙස රැකගැනීමේ වගකීම.',
    rules: [
      'පාසල් පුස්තකාලයේ සෑම පොතක්ම අනාගත ශිෂ්‍ය පරපුර වෙනුවෙන් ආරක්ෂා කිරීම සැමගේ වගකීමයි.',
      'නියමිත දිනට පොත් ආපසු භාරදීමෙන් අනෙක් සිසුන්ටද එම පොත් කියවීමට අවස්ථාව සැලසේ.',
      'ශිෂ්‍ය පුස්තකාල සහායකයන් (Student Library Prefects) හට ගෞරවයෙන් සහාය දක්වන්න.',
      'අලුතින් කියවීමට කැමති ප්‍රයෝජනවත් පොත් පිළිබඳ යෝජනා පුස්තකාල යෝජනා පෙට්ටියට දමන්න.',
      'දිනපතා මිනිත්තු 20ක්වත් කියවීම ජීවිතයේ පුරුද්දක් කරගන්න.',
    ],
  },
];

export const MAINTENANCE_AND_HELP_FAQ = [
  {
    qSi: 'මුද්‍රණය කළ විට Book Card එක ප්‍රමාණයෙන් කුඩා වී ඇත්නම් කුමක් කළ යුතුද?',
    aSi: 'Print Dialog එකේ "Scale" සැකසුම "Fit to Page" හෝ "Shrink to Fit" ලෙස තිබුණහොත් ප්‍රමාණය 5%–8% කින් කුඩා වේ. සෑම විටම Scale = 100% (Actual Size) සහ Margins = None / 0mm ලෙස තෝරා මුද්‍රණය කරන්න.',
  },
  {
    qSi: 'පොතේ Book Card එක නැති වී ඇත්නම් කුමක් කළ යුතුද?',
    aSi: 'Accession Register එකෙන් පොතේ Accession Number, Classification Number, නම සහ කර්තෘ පරීක්ෂා කර, නව හිස් Book Card එකක එම විස්තර ලියා ඉහළින් "DUPLICATE" ලෙස සටහන් කර Book Pocket එකට ඇතුළත් කරන්න.',
  },
  {
    qSi: 'කාඩ්පත් මුද්‍රණය කිරීමට කුමන ඝනකමේ කඩදාසි (GSM) තෝරාගත යුතුද?',
    aSi: 'Book Cards සඳහා 200–220 GSM කාඩ්බෝඩ් (Bristol / Ivory Board), Reader Cards සඳහා 250 GSM කාඩ්බෝඩ්, Book Pockets සඳහා 160–180 GSM ඝන කඩදාසි (Kraft / Manila), සහ Date Due Slips, Forms හා Registers සඳහා සාමාන්‍ය 80 GSM A4 කඩදාසි භාවිත කරන්න.',
  },
  {
    qSi: 'කාඩ්පත් පෙට්ටි (Card Storage Boxes) මිලදී ගැනීමට නොහැකි නම් විකල්පයක් තිබේද?',
    aSi: 'ඔව් — ශක්තිමත් සපත්තු පෙට්ටියක් හෝ ඝන කාඩ්බෝඩ් පෙට්ටියක් අඟල් 3.5 (90 mm) පළලට කොටස් කර, අංක 1–31 දක්වා ඝන කාඩ්බෝඩ් බෙදුම් කාඩ් (Dividers) කපා සකස් කරගැනීමෙන් ඉතා සාර්ථකව භාවිත කළ හැකිය.',
  },
  {
    qSi: 'මා ඇතුළත් කළ දත්ත පරිගණකය වසා දැමූ විට මැකී යයිද?',
    aSi: 'නැත. Google ගිණුමෙන් පිවිසීමෙන් (Sign In) පසු ඔබේ පුහුණු ප්‍රගතිය, Checklist, ඉන්වෙන්ටරි, පාසල් දත්ත, පොත්, පාඨකයන් සහ මුද්‍රණ සැලසුම් සියල්ල ආරක්ෂිතව Cloud Database (Firestore) තුළ ස්ථිරව සුරැකේ. ඕනෑම පරිගණකයකින් නැවත පිවිසි විට දත්ත එලෙසම පවතී.',
  },
];
