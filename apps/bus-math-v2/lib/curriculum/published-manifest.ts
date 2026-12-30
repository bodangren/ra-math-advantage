import {units23} from './workbooks/units23';
import {units456} from './workbooks/units456';
import {units78,capstone} from './workbooks/units78';
import {events,snapshot,validation} from './workbooks/unit1';
import {starter,workbookProps,type WorkbookTask} from './workbooks/task';
import {
  BM2_ACCOUNTING_EQUATION_EVENT_LESSON_VERSION,
  BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES,
  BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY,
  getBm2AccountingEquationEventProps,
} from '../practice/drafts/accounting-equation-event';
import { unitAssessments } from './unit-assessments';
import { studentLessonPhasePath } from '../student/navigation';
import reviewedInstruction from './reviewed-instruction.json';
import { resolveActivityComponentKey } from '../activities/component-keys';
import { activityPropsSchemas } from '../schemas/activity-props';
import type { LessonMetadata, UnitContent } from '../../types/curriculum';
import { AUTHORED_UNIT_1_LESSONS } from './generated/unit1-authored';
import {
  WAVE1_AUTHORED_BLUEPRINTS,
  type Wave1AuthoredLessonBlueprint,
} from './generated/wave1-authored';
import {
  WAVE2_AUTHORED_UNITS,
  type Wave2AuthoredLessonBlueprint,
  type Wave2AuthoredUnitBlueprint,
} from './generated/wave2-authored';
import { capstoneWeeks } from './capstone-weeks';
import { capstoneSlug } from './capstone-calendar';
import { earlyCapstone } from './workbooks/capstone-early';
import { lateCapstone } from './workbooks/capstone-late';
import { presentationRecord } from './workbooks/capstone-presentation';

export type PublishedLessonType =
  | 'core_instruction'
  | 'project_sprint'
  | 'summative_mastery'
  | 'capstone';

export type PublishedPhaseKey =
  | 'hook'
  | 'instruction'
  | 'guided_practice'
  | 'independent_practice'
  | 'assessment'
  | 'reflection'
  | 'brief'
  | 'workshop'
  | 'checkpoint'
  | 'directions'
  | 'review';

export type PublishedSection = {
  sectionType: 'text' | 'callout' | 'activity' | 'video' | 'image';
  content: Record<string, unknown>;
};

export type PublishedPhase = {
  phaseNumber: number;
  phaseKey: PublishedPhaseKey;
  title: string;
  estimatedMinutes: number;
  sections: PublishedSection[];
};

export type PublishedActivity = {
  key: string;
  componentKey: string;
  displayName: string;
  description?: string;
  props: Record<string, unknown>;
  gradingConfig?: Record<string, unknown>;
};

export type PublishedCurriculumLesson = {
  unitNumber: number;
  unitTitle: string;
  orderIndex: number;
  lessonNumber: number;
  title: string;
  slug: string;
  description: string;
  learningObjectives: string[];
  lessonType: PublishedLessonType;
  source: 'authored' | 'generated';
  standards: Array<{ code: string; isPrimary: boolean }>;
  version: {
    version: number;
    title: string;
    description: string;
    status: 'published';
  };
  metadata: LessonMetadata;
  activities: PublishedActivity[];
  phases: PublishedPhase[];
};

export type PublishedCurriculumManifest = {
  instructionalUnitCount: number;
  capstoneLessonCount: number;
  lessons: PublishedCurriculumLesson[];
};

type UnitPlan = {
  unitNumber: number;
  title: string;
  summary: string;
  drivingQuestion: string;
  context: string;
  scenario: string;
  projectDeliverable: string;
  unitObjectives: string[];
  skillObjectives: string[];
  lessonTitles: string[];
  accountingFocus: string;
  excelFocus: string;
  audience: string;
};

const UNIT_PLANS: UnitPlan[] = [
  {
    unitNumber: 1,
    title: 'Balance by Design',
    summary: 'Build accounting equation fluency and create a reliable balance snapshot for TechStart.',
    drivingQuestion: 'How do disciplined classifications and balance checks turn messy transactions into trustworthy decisions?',
    context: 'Students launch the course by organizing TechStart into the accounting equation and building a balanced snapshot.',
    scenario: 'Sarah Chen needs books she can trust before TechStart grows any further.',
    projectDeliverable: 'A polished Balance Snapshot workbook and presentation.',
    unitObjectives: [
      'Classify business accounts and transaction effects accurately.',
      'Explain how the accounting equation keeps every business record in balance.',
      'Use spreadsheet checks to catch and correct ledger errors.',
    ],
    skillObjectives: [
      'Format structured worksheets.',
      'Apply data validation rules.',
      'Present balance-sheet evidence clearly.',
    ],
    lessonTitles: [
      'Launch Unit: A = L + E',
      'Classify Accounts: A, L, and E',
      'Apply A/L/E to Business Events',
      'Build the Balance Sheet',
      'Detect and Fix Ledger Errors',
      'Data Validation and Integrity',
      'Balance Snapshot with Visual',
      'Group Project Day 1: Refine the Ledger',
      'Group Project Day 2: Polish the Visuals',
      'Group Project Day 3: Final Polish and Submit',
      'Individual Assessment: Balance by Design',
    ],
    accountingFocus: 'Accounting equation, account types',
    excelFocus: 'Account codes, SUMIF totals and linked charts',
    audience: 'PTA panel & local mentors',
  },
  {
    unitNumber: 2,
    title: 'Flow of Transactions',
    summary: 'Trace transactions from source documents to journals, ledgers, and the trial balance.',
    drivingQuestion: 'How does a raw business event become a trustworthy accounting trail?',
    context: 'Students follow TechStart transactions through the accounting cycle and prepare a clean trial balance.',
    scenario: 'TechStart is handling more customer and vendor activity, so every transaction needs a dependable trail.',
    projectDeliverable: 'A workbook with a journal, a ledger and an income statement.',
    unitObjectives: [
      'Explain the relationship between source documents, journals, ledgers, and the trial balance.',
      'Record transactions with balanced debits and credits.',
      'Diagnose and correct transaction-flow errors before reporting.',
    ],
    skillObjectives: [
      'Structure transaction logs.',
      'Use formulas for running balances.',
      'Audit posting completeness.',
    ],
    lessonTitles: [
      'Launch the Transaction Trail',
      'Read Source Documents with Precision',
      'Journalize Business Events',
      'Post to the General Ledger',
      'Run a Clean Trial Balance',
      'Catch Posting Breaks Fast',
      'Explain the Transaction Story',
      'Project Sprint Day 1: Map the Workflow',
      'Project Sprint Day 2: Build the Workbook',
      'Project Sprint Day 3: Present the Audit Trail',
      'Summative: Transaction Flow Mastery',
    ],
    accountingFocus: 'Debit/Credit logic, T-accounts',
    excelFocus: 'Journal entries, SUMIF totals and linked sheets',
    audience: 'Peer review teams',
  },
  {
    unitNumber: 3,
    title: 'Statements in Balance',
    summary: 'Translate ledger evidence into coordinated financial statements and business recommendations.',
    drivingQuestion: 'How do financial statements turn accounting data into a story leaders can act on?',
    context: 'Students connect income statement, balance sheet, and cash flow evidence into a coherent reporting package.',
    scenario: 'TechStart needs reports that show both performance and financial position to outside stakeholders.',
    projectDeliverable: 'A three-statement reporting workbook with an executive summary.',
    unitObjectives: [
      'Build and interpret income statement, balance sheet, and cash flow sections.',
      'Explain how financial statements connect to one another.',
      'Support decisions with statement-based evidence.',
    ],
    skillObjectives: [
      'Link worksheets across tabs.',
      'Check statement consistency.',
      'Summarize financial signals clearly.',
    ],
    lessonTitles: [
      'Launch the Reporting Story',
      'Build the Income Statement',
      'Connect Net Income to Equity',
      'Build the Cash Flow View',
      'Cross-Check Statement Links',
      'Repair Statement Drift',
      'Present the Financial Story',
      'Project Sprint Day 1: Frame the Package',
      'Project Sprint Day 2: Build the Statement Deck',
      'Project Sprint Day 3: Present the Findings',
      'Summative: Financial Statements Mastery',
    ],
    accountingFocus: 'Income + balance sheet integration',
    excelFocus: 'Linked statements and cash checks',
    audience: 'Mock bank loan officers',
  },
  {
    unitNumber: 4,
    title: 'Payroll in Motion',
    summary: 'Model payroll operations, deductions, and employer costs with accurate workflows and controls.',
    drivingQuestion: 'How do payroll calculations protect both employees and the business?',
    context: 'Students model gross-to-net pay, employer obligations, and payroll reporting routines.',
    scenario: 'TechStart is hiring staff and needs a payroll process that is accurate, explainable, and auditable.',
    projectDeliverable: 'A payroll operations workbook with controls and reporting notes.',
    unitObjectives: [
      'Calculate gross pay, deductions, and net pay accurately.',
      'Explain employer payroll obligations and timing.',
      'Use payroll evidence to spot process risks.',
    ],
    skillObjectives: [
      'Use spreadsheet formulas for pay calculations.',
      'Apply validation rules for payroll inputs.',
      'Document payroll controls.',
    ],
    lessonTitles: [
      'Launch the Payroll Workflow',
      'Calculate Gross Pay',
      'Model Mandatory Deductions',
      'Calculate Net Pay',
      'Track Employer Payroll Costs',
      'Validate Payroll Accuracy',
      'Explain the Payroll Story',
      'Project Sprint Day 1: Scope the Payroll Run',
      'Project Sprint Day 2: Build the Payroll Workbook',
      'Project Sprint Day 3: Present the Controls',
      'Summative: Payroll Operations Mastery',
    ],
    accountingFocus: 'Gross-to-net payroll & compliance',
    excelFocus: 'XLOOKUP, overtime and rounding',
    audience: 'School HR or finance staff',
  },
  {
    unitNumber: 5,
    title: 'Assets That Age',
    summary: 'Track long-lived assets, depreciation methods, and replacement decisions with business logic.',
    drivingQuestion: 'How should a business measure the cost of assets that create value over time?',
    context: 'Students compare depreciation methods and evaluate asset decisions using operational evidence.',
    scenario: 'TechStart is replacing equipment and needs an asset plan that matches how the business actually uses it.',
    projectDeliverable: 'An asset lifecycle model with depreciation and replacement recommendations.',
    unitObjectives: [
      'Describe how long-lived assets affect business planning.',
      'Apply multiple depreciation methods accurately.',
      'Recommend asset decisions using quantitative evidence.',
    ],
    skillObjectives: [
      'Build depreciation schedules.',
      'Compare scenarios with formulas.',
      'Explain tradeoffs in plain language.',
    ],
    lessonTitles: [
      'Launch the Asset Lifecycle',
      'Record Asset Acquisitions',
      'Straight-Line Depreciation',
      'Units-of-Production Depreciation',
      'Declining-Balance Comparisons',
      'Validate Asset Schedules',
      'Explain Asset Tradeoffs',
      'Project Sprint Day 1: Scope the Asset Model',
      'Project Sprint Day 2: Build the Lifecycle Workbook',
      'Project Sprint Day 3: Present the Recommendation',
      'Summative: Asset Accounting Mastery',
    ],
    accountingFocus: 'Depreciation schedules, accumulated depreciation',
    excelFocus: 'SLN, DDB and salvage limits',
    audience: 'Accountant mentor feedback',
  },
  {
    unitNumber: 6,
    title: 'Inventory and Project Costing Intelligence',
    summary: 'Model inventory flows and project costs to support pricing, margin, and planning decisions.',
    drivingQuestion: 'How do cost systems change the way a business prices work and protects margin?',
    context: 'Students use inventory and project-cost data to explain operational performance and profitability.',
    scenario: 'TechStart is mixing product sales with service projects, so cost accuracy now shapes every pricing decision.',
    projectDeliverable: 'A cost intelligence workbook that compares inventory and project-cost outcomes.',
    unitObjectives: [
      'Track inventory and project costs with consistent logic.',
      'Explain how cost flows affect margin and pricing.',
      'Recommend operational actions using cost evidence.',
    ],
    skillObjectives: [
      'Organize cost data cleanly.',
      'Model costing scenarios.',
      'Communicate profitability drivers.',
    ],
    lessonTitles: [
      'Launch Cost Intelligence',
      'Track Inventory Flow',
      'Choose a Costing Method',
      'Assign Project Costs',
      'Analyze Margin Signals',
      'Validate Cost Models',
      'Explain Pricing Implications',
      'Project Sprint Day 1: Scope the Cost Study',
      'Project Sprint Day 2: Build the Cost Workbook',
      'Project Sprint Day 3: Present the Margin Story',
      'Summative: Costing Mastery',
    ],
    accountingFocus: 'FIFO/LIFO, WIP costing, turnover KPIs',
    excelFocus: 'Inventory costs, job costs and margins',
    audience: 'Retail managers & client panels',
  },
  {
    unitNumber: 7,
    title: 'Financing the Future',
    summary: 'Compare financing options, risk, and growth scenarios with disciplined modeling.',
    drivingQuestion: 'How should a business choose financing that supports growth without creating avoidable risk?',
    context: 'Students compare borrowing, investment, and capital planning options using realistic business cases.',
    scenario: 'TechStart needs to fund expansion and must justify how each financing path affects risk and control.',
    projectDeliverable: 'A loan schedule and a financing recommendation with supporting calculations.',
    unitObjectives: [
      'Compare major financing options using business criteria.',
      'Explain how financing choices affect cost, control, and risk.',
      'Recommend a financing path supported by quantitative evidence.',
    ],
    skillObjectives: [
      'Model financing scenarios.',
      'Summarize risk clearly.',
      'Present investment logic persuasively.',
    ],
    lessonTitles: [
      'Launch the Financing Decision',
      'Compare Debt and Equity',
      'Model Interest and Payment Schedules',
      'Estimate Return Expectations',
      'Analyze Financing Risk',
      'Validate Scenario Assumptions',
      'Explain the Capital Story',
      'Project Sprint Day 1: Scope the Funding Case',
      'Project Sprint Day 2: Build the Financing Model',
      'Project Sprint Day 3: Present the Recommendation',
      'Summative: Financing Mastery',
    ],
    accountingFocus: 'Loans, member equity, financing options',
    excelFocus: 'PMT, loan balances and payment coverage',
    audience: 'Lender & advisor panel',
  },
  {
    unitNumber: 8,
    title: 'Integrated Model Sprint',
    summary: 'Combine the full course toolkit into one integrated business model and executive narrative.',
    drivingQuestion: 'What does it take to turn accounting, modeling, and decision-making into one integrated business case?',
    context: 'Students synthesize prior units into a full-model sprint that prepares them for the capstone.',
    scenario: 'TechStart is preparing for a major decision and needs one integrated model instead of isolated spreadsheets.',
    projectDeliverable: 'Three linked statements, a cash dashboard and a presentation.',
    unitObjectives: [
      'Integrate accounting, operations, and financing evidence into one model.',
      'Explain the strongest and weakest assumptions in the model.',
      'Prepare a final recommendation that is ready for capstone expansion.',
    ],
    skillObjectives: [
      'Link multi-tab models.',
      'Stress-test assumptions.',
      'Summarize executive decisions.',
    ],
    lessonTitles: [
      'Launch the Integrated Sprint',
      'Review the Full Business Model',
      'Stress-Test Assumptions',
      'Refine Operating Scenarios',
      'Align Statements and Cash',
      'Validate the Full Workbook',
      'Explain the Recommendation',
      'Project Sprint Day 1: Scope the Integrated Build',
      'Project Sprint Day 2: Build the Model Deck',
      'Project Sprint Day 3: Present the Executive Story',
      'Summative: Integrated Model Mastery',
    ],
    accountingFocus: '3-statement integration & scenarios',
    excelFocus: 'Linked statements, target sales and cash scenarios',
    audience: 'Entrepreneurs & investors',
  },
];

const CAPSTONE_PLAN = {
  unitNumber: 9,
  title: 'Capstone: Investor-Ready Plan',
  summary: 'Turn the course portfolio into an investor-ready plan with linked workbook evidence and a final pitch.',
  drivingQuestion: 'How do you defend one integrated business plan with evidence, clarity, and credibility?',
  context: 'Students combine the strongest artifacts from the course into an investor-ready plan and presentation.',
  scenario: 'TechStart is preparing for a make-or-break investor conversation and needs one coherent business case.',
  projectDeliverable: 'An investor-ready workbook, plan, and presentation.',
  unitObjectives: [
    'Synthesize unit evidence into one investor-ready narrative.',
    'Defend financial and operational assumptions with confidence.',
    'Present a professional recommendation supported by linked workbook evidence.',
  ],
  skillObjectives: [
    'Curate evidence.',
    'Refine executive communication.',
    'Present a final business case under scrutiny.',
  ],
  lessonTitle: 'Capstone: Investor-Ready Plan',
  accountingFocus: 'Synthesize all reports into one model',
  excelFocus: 'Linked statements, cash forecast and investor decision',
  audience: 'Live Demo Day judges',
};

const GENERATED_PHASE_SEQUENCES: Record<
  Exclude<PublishedLessonType, never>,
  readonly PublishedPhaseKey[]
> = {
  core_instruction: ['hook', 'instruction', 'guided_practice', 'independent_practice', 'assessment', 'reflection'],
  project_sprint: ['brief', 'workshop', 'checkpoint', 'reflection'],
  summative_mastery: ['directions', 'assessment', 'review'],
  capstone: ['brief', 'workshop', 'checkpoint', 'reflection'],
};

const GENERATED_PHASE_LABELS: Record<PublishedPhaseKey, string> = {
  hook: 'Hook',
  instruction: 'Instruction',
  guided_practice: 'Guided Practice',
  independent_practice: 'Independent Practice',
  assessment: 'Assessment',
  reflection: 'Reflection',
  brief: 'Brief',
  workshop: 'Workshop',
  checkpoint: 'Checkpoint',
  directions: 'Directions',
  review: 'Review',
};

const AUTHORED_WAVE1_UNIT_NUMBERS = new Set([2, 3, 4]);
const AUTHORED_WAVE2_UNIT_NUMBERS = new Set([5, 6, 7, 8]);

/**
 * Creates a text section with markdown content.
 * @param markdown - The markdown content for the section
 * @returns A published section with text type
 */
function textSection(markdown: string): PublishedSection {
  return {
    sectionType: 'text',
    content: { markdown },
  };
}

/**
 * Formats an array of strings as a bullet list.
 * @param items - Array of strings to format as bullet points
 * @returns A newline-separated string of bullet points
 */
function bulletList(items: readonly string[]): string {
  return items.map((item) => `- ${item}`).join('\n');
}

/**
 * Cleans authoring text by removing markdown formatting and extra whitespace.
 * @param value - The raw authoring text
 * @returns Cleaned text with formatting removed
 */
function cleanAuthoringText(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Creates a callout section with variant styling.
 * @param content - The text content of the callout
 * @param variant - The callout variant ('why-this-matters' or 'example')
 * @returns A published section with callout type
 */
function calloutSection(
  content: string,
  variant: 'why-this-matters' | 'example' = 'why-this-matters',
): PublishedSection {
  return {
    sectionType: 'callout',
    content: {
      variant,
      content,
    },
  };
}

/**
 * Normalizes a section by validating its type and remapping legacy activity IDs.
 * @param section - The section to normalize
 * @param activityKeyByLegacyId - Map of legacy activity IDs to current keys
 * @returns A normalized published section
 * @throws Error if the section type is not supported
 */
function normalizeSection(
  section: {
    sectionType: string;
    content: Record<string, unknown>;
  },
  activityKeyByLegacyId: Map<string, string>,
): PublishedSection {
  if (!['text', 'callout', 'activity', 'video', 'image'].includes(section.sectionType)) {
    throw new Error(`Unsupported published section type: ${section.sectionType}`);
  }

  const content = {
    ...section.content,
  };

  if (
    section.sectionType === 'activity' &&
    typeof content.activityId === 'string' &&
    activityKeyByLegacyId.has(content.activityId)
  ) {
    content.activityId = activityKeyByLegacyId.get(content.activityId) as string;
  }

  return {
    sectionType: section.sectionType as PublishedSection['sectionType'],
    content,
  };
}

/**
 * Builds complete unit content from a unit plan.
 * @param plan - The unit plan with all configuration
 * @param nextSectionHref - Optional link to the next section
 * @returns A complete UnitContent object
 */
function buildUnitContent(
  plan: {
    unitNumber: number;
    title: string;
    summary: string;
    drivingQuestion: string;
    context: string;
    scenario: string;
    projectDeliverable: string;
    unitObjectives: string[];
    skillObjectives: string[];
    accountingFocus?: string;
    excelFocus?: string;
    audience?: string;
  },
  nextSectionHref?: string,
): UnitContent {
  return {
    drivingQuestion: {
      question: plan.drivingQuestion,
      context: plan.context,
      scenario: plan.scenario,
    },
    objectives: {
      content: plan.unitObjectives,
      skills: plan.skillObjectives,
      deliverables: [plan.projectDeliverable],
    },
    assessment: {
      performanceTask: {
        title: plan.projectDeliverable,
        description: plan.summary,
        requirements: [
          'Use evidence from the current unit.',
          'Explain the business rationale behind each recommendation.',
          'Prepare a polished artifact that is ready for teacher review.',
        ],
        context: plan.scenario,
      },
      milestones:
        plan.unitNumber === 9
          ? capstoneWeeks.map((week, i) => ({
              id: capstoneSlug(i + 1),
              day: i + 1,
              title: week.title,
              description: week.summary,
              criteria: [week.feedback],
            }))
          : [
              {
                id: `unit-${plan.unitNumber}-milestone-1`,
                day: 8,
                title: 'Build the model',
                description: plan.projectDeliverable,
                criteria: ['Check an input and a formula.', 'Identify your contribution.'],
              },
              {
                id: `unit-${plan.unitNumber}-milestone-2`,
                day: 9,
                title: 'Revise the model',
                description: 'Test one changed input.',
                criteria: ['Record a peer comment.', 'Verify the revised result.'],
              },
              {
                id: `unit-${plan.unitNumber}-milestone-3`,
                day: 10,
                title: 'Defend the recommendation',
                description: 'Present the model.',
                criteria: ['Cite two results.', 'Answer a question.'],
              },
            ],
      // Each submission has its own point rubric. Do not publish a competing percentage scale.
      rubric: [],
    },
    learningSequence: { weeks: [] },
    prerequisites: {
      knowledge: ['Read amounts in dollars.', 'Calculate a total and a difference.'],
      technology: ['Use a browser to open the assigned workbook in the app.'],
      resources: [],
    },
    differentiation: {
      struggling: [
        'Use the worked example before independent practice.',
        'Annotate the model with plain-language notes.',
      ],
      advanced: [
        'Stress-test one assumption and compare the result.',
        'Prepare an alternate recommendation.',
      ],
      ell: ['Preview the key terms before reading.', 'Use sentence frames for the final recommendation.'],
    },
    introduction: {
      unitNumber: `Unit ${plan.unitNumber}`,
      unitTitle: plan.title,
      drivingQuestion: plan.drivingQuestion,
      entryEvent: {
        title: `${plan.title} launch`,
        description: plan.context,
        activities: ['Read the scenario', 'Identify the core business problem'],
        resources: ['Launch brief'],
      },
      projectOverview: {
        scenario: plan.scenario,
        teamStructure: 'Students collaborate in pairs or small teams before completing independent checks.',
        deliverable: plan.projectDeliverable,
        timeline:
          plan.unitNumber === 9
            ? '13 weeks in Semester 2'
            : 'Seven instructional lessons, three project lessons and one individual assessment',
      },
      learningObjectives: {
        content: plan.unitObjectives,
        skills: plan.skillObjectives,
        deliverables: [plan.projectDeliverable],
      },
      nextSectionHref,
      ...(plan.accountingFocus ? { accountingFocus: plan.accountingFocus } : {}),
      ...(plan.excelFocus ? { excelFocus: plan.excelFocus } : {}),
      ...(plan.audience ? { audience: plan.audience } : {}),
    },
  };
}

/**
 * Builds lesson metadata from unit content and optional tags.
 * @param unitContent - The unit content to include in metadata
 * @param tags - Optional array of tags for the lesson
 * @returns A configured LessonMetadata object
 */
function buildMetadata(unitContent: UnitContent, tags: string[] = ['curriculum']): LessonMetadata {
  return {
    difficulty: 'intermediate',
    tags,
    unitContent,
  };
}

/**
 * Converts a lesson to generated section format with title, description, and callout.
 * @param lesson - The lesson with title, description, learningObjectives, and phaseKey
 * @returns Array of published sections for the lesson
 */
function toGeneratedSections(lesson: {
  unitTitle: string;
  title: string;
  description: string;
  learningObjectives: string[];
  phaseKey: PublishedPhaseKey;
}): PublishedSection[] {
  const objectiveLines = lesson.learningObjectives.map((objective) => `- ${objective}`).join('\n');
  return [
    textSection(
      `## ${lesson.title}\n\n${lesson.description}\n\n### Success criteria\n${objectiveLines}`,
    ),
    calloutSection(
      `${lesson.unitTitle} matters because students need to explain both the calculation and the business decision behind it.`,
    ),
  ];
}

/**
 * Determines the lesson type based on order index in the unit.
 * @param orderIndex - The index of the lesson within the unit (1-based)
 * @returns The appropriate PublishedLessonType
 */
function buildGeneratedLessonType(orderIndex: number): PublishedLessonType {
  if (orderIndex >= 1 && orderIndex <= 7) {
    return 'core_instruction';
  }
  if (orderIndex >= 8 && orderIndex <= 10) {
    return 'project_sprint';
  }
  return 'summative_mastery';
}

/**
 * Builds a complete generated lesson from a unit plan and order index.
 * @param plan - The unit plan containing lesson titles and metadata
 * @param orderIndex - The index of the lesson within the unit (1-based)
 * @returns A complete PublishedCurriculumLesson
 */
function buildGeneratedLesson(plan: UnitPlan, orderIndex: number): PublishedCurriculumLesson {
  const title = plan.lessonTitles[orderIndex - 1] ?? `${plan.title} Lesson ${orderIndex}`;
  const lessonType = buildGeneratedLessonType(orderIndex);
  const unitContent = buildUnitContent(plan, orderIndex < 11 ? `/student/lesson/unit-${plan.unitNumber}-lesson-${orderIndex + 1}` : undefined);
  const description =
    orderIndex <= 7
      ? `${plan.summary} Lesson ${orderIndex} focuses on ${title.toLowerCase()}.`
      : orderIndex <= 10
        ? `${title} turns ${plan.title.toLowerCase()} into a collaborative sprint milestone.`
        : `${title} checks whether students can apply ${plan.title.toLowerCase()} independently.`;
  const learningObjectives = [
    `Apply the core ideas from ${plan.title} in the context of ${title.toLowerCase()}.`,
    `Explain the business reasoning behind each step in ${title.toLowerCase()}.`,
    `Prepare evidence that supports the unit deliverable for ${plan.title}.`,
  ];

  const phases = GENERATED_PHASE_SEQUENCES[lessonType].map((phaseKey, index) => ({
    phaseNumber: index + 1,
    phaseKey,
    title: GENERATED_PHASE_LABELS[phaseKey],
    estimatedMinutes: lessonType === 'project_sprint' ? 12 : lessonType === 'summative_mastery' ? 15 : 8,
    sections: toGeneratedSections({
      unitTitle: plan.title,
      title,
      description,
      learningObjectives,
      phaseKey,
    }),
  }));

  return {
    unitNumber: plan.unitNumber,
    unitTitle: plan.title,
    orderIndex,
    lessonNumber: orderIndex,
    title,
    slug: `unit-${plan.unitNumber}-lesson-${orderIndex}`,
    description,
    learningObjectives,
    lessonType,
    source: 'generated',
    standards: [
      {
        code: `ACC-${plan.unitNumber}.${orderIndex}`,
        isPrimary: true,
      },
    ],
    version: {
      version: 1,
      title,
      description,
      status: 'published',
    },
    metadata: buildMetadata(unitContent),
    activities: [],
    phases,
  };
}

/**
 * Builds a lesson description from a wave1 plan and blueprint.
 * @param plan - The unit plan
 * @param blueprint - The wave1 authored lesson blueprint
 * @returns A formatted lesson description string
 */
function buildWave1LessonDescription(
  plan: UnitPlan,
  blueprint: Wave1AuthoredLessonBlueprint,
): string {
  const objective = cleanAuthoringText(blueprint.objective);
  const accountingFocus = cleanAuthoringText(blueprint.accountingFocus).toLowerCase();
  const excelSkillFocus = cleanAuthoringText(blueprint.excelSkillFocus).toLowerCase();

  return `${objective}. Students use ${excelSkillFocus} to support ${accountingFocus} in ${plan.title}.`;
}

/**
 * Builds learning objectives from a wave1 authored lesson blueprint.
 * @param blueprint - The wave1 authored lesson blueprint
 * @returns Array of three learning objective strings
 */
function buildWave1LearningObjectives(
  blueprint: Wave1AuthoredLessonBlueprint,
): string[] {
  return [
    cleanAuthoringText(blueprint.objective),
    `Use ${cleanAuthoringText(blueprint.excelSkillFocus)} accurately in context.`,
    `Produce ${cleanAuthoringText(blueprint.formativeProduct)} with clear business reasoning.`,
  ];
}

/**
 * Builds phase sections for wave1 lessons based on phase type.
 * @param plan - The unit plan
 * @param title - The lesson title
 * @param description - The lesson description
 * @param blueprint - The wave1 authored lesson blueprint
 * @param phaseKey - The phase type key
 * @returns Array of published sections for the phase
 */
function buildWave1PhaseSections(
  plan: UnitPlan,
  title: string,
  description: string,
  blueprint: Wave1AuthoredLessonBlueprint,
  phaseKey: PublishedPhaseKey,
): PublishedSection[] {
  const objective = cleanAuthoringText(blueprint.objective);
  const accountingFocus = cleanAuthoringText(blueprint.accountingFocus);
  const excelSkillFocus = cleanAuthoringText(blueprint.excelSkillFocus);
  const formativeProduct = cleanAuthoringText(blueprint.formativeProduct);
  const launch = cleanAuthoringText(blueprint.launch);
  const miniLesson = cleanAuthoringText(blueprint.miniLesson);
  const guidedPractice = cleanAuthoringText(blueprint.guidedPractice);
  const independentWork = cleanAuthoringText(blueprint.independentWork);
  const reflection = cleanAuthoringText(blueprint.reflection);
  const checkpoint = cleanAuthoringText(blueprint.checkpoint);

  switch (phaseKey) {
    case 'hook':
      return [
        textSection(
          `## Launch the challenge\n\n${launch || plan.context}\n\n### Lesson objective\n- ${objective}\n\n### TechStart context\n${plan.scenario}`,
        ),
        calloutSection(
          `${plan.title} depends on ${accountingFocus.toLowerCase()}, so students should listen for the business decision hiding underneath the math.`,
        ),
      ];
    case 'instruction':
      return [
        textSection(
          `## Core idea\n\n${miniLesson || objective}\n\n### Accounting focus\n- ${accountingFocus}\n\n### Workbook operation\n- ${excelSkillFocus}`,
        ),
        textSection(
          `## What strong work looks like\n\nStudents should leave this phase ready to build ${formativeProduct.toLowerCase()} without losing sight of the unit deliverable.`,
        ),
        calloutSection(
          `Worked Example: model one complete ${accountingFocus.toLowerCase()} step with the class before students try ${guidedPractice || title.toLowerCase()} on their own.`,
          'example',
        ),
      ];
    case 'guided_practice':
      return [
        textSection(
          `## Guided practice\n\n${guidedPractice || `Model the first round of ${title.toLowerCase()} together.`}\n\n### Current checkpoint\n${checkpoint}`,
        ),
        calloutSection(
          `Narrate the reasoning while students practice so the class sees how ${accountingFocus.toLowerCase()} and ${excelSkillFocus.toLowerCase()} reinforce each other.`,
        ),
      ];
    case 'independent_practice':
      return [
        textSection(
          `## Independent work\n\n${independentWork}\n\n### Deliverable connection\nThis work feeds ${plan.projectDeliverable}.`,
        ),
        textSection(
          `## Success criteria\n\n- ${objective}\n- Use ${excelSkillFocus.toLowerCase()} accurately\n- Keep the evidence anchored to ${accountingFocus.toLowerCase()}`,
        ),
      ];
    case 'assessment':
      return [
        textSection(
          `## Assessment checkpoint\n\n${checkpoint}\n\n### Artifact to submit\n${formativeProduct}`,
        ),
        textSection(
          `## What the teacher is looking for\n\nThe evidence should show accurate ${accountingFocus.toLowerCase()} and clear communication of the business meaning behind the numbers.`,
        ),
      ];
    case 'reflection':
      return [
        textSection(
          `## Reflection and transfer\n\n${reflection}\n\n### Why it matters\n${description}`,
        ),
        calloutSection(
          `Students should connect today's work back to ${plan.projectDeliverable} so the unit narrative keeps building from lesson to lesson.`,
        ),
      ];
    case 'brief':
      return [
        textSection(
          `## Sprint brief\n\n${objective}\n\n### Project milestone\n${checkpoint}\n\n### Team target\n${plan.projectDeliverable}`,
        ),
        calloutSection(
          `${plan.scenario} should remain visible while teams make decisions, revise evidence, and prepare the artifact for review.`,
        ),
      ];
    case 'workshop':
      return [
        textSection(
          `## Workshop time\n\n${independentWork}\n\n### Accounting focus\n- ${accountingFocus}\n\n### Workbook operation\n- ${excelSkillFocus}`,
        ),
        textSection(
          `## Expected artifact\n\nTeams should advance ${formativeProduct.toLowerCase()} and document any revision choices before the checkpoint.`,
        ),
      ];
    case 'checkpoint':
      return [
        textSection(
          `## Checkpoint\n\n${checkpoint}\n\n### Evidence to review\n${formativeProduct}`,
        ),
        calloutSection(
          `Use peer and teacher feedback to tighten the logic before the next sprint day; revision quality matters as much as completion.`,
        ),
      ];
    case 'directions':
      return [
        textSection(
          `## Assessment directions\n\n${miniLesson || 'Complete the mastery task independently and show each step clearly.'}\n\n### Mastery target\n${objective}`,
        ),
        calloutSection(
          `Students should rely on the full unit workflow, not isolated memorization, when they complete the mastery check.`,
        ),
      ];
    case 'review':
      return [
        textSection(
          `## Review and next steps\n\n${reflection}\n\n### Artifact recap\n${formativeProduct}`,
        ),
        textSection(
          `## Looking ahead\n\nThis mastery check confirms readiness for the next unit while reinforcing the same published lesson contract used across the course.`,
        ),
      ];
    default:
      return toGeneratedSections({
        unitTitle: plan.title,
        title,
        description,
        learningObjectives: buildWave1LearningObjectives(blueprint),
        phaseKey,
      });
  }
}

/**
 * Builds a lesson description from a wave2 plan and blueprint.
 * @param plan - The unit plan
 * @param blueprint - The wave2 authored lesson blueprint
 * @returns A formatted lesson description string
 */
function buildWave2LessonDescription(
  plan: UnitPlan,
  blueprint: Wave2AuthoredLessonBlueprint,
): string {
  const objective = cleanAuthoringText(blueprint.objective);
  const accountingFocus = cleanAuthoringText(blueprint.accountingFocus).toLowerCase();
  const excelSkillFocus = cleanAuthoringText(blueprint.excelSkillFocus).toLowerCase();

  return `${objective}. Students use ${excelSkillFocus} to support ${accountingFocus} in ${plan.title}.`;
}

/**
 * Builds learning objectives from a wave2 authored lesson blueprint.
 * @param blueprint - The wave2 authored lesson blueprint
 * @param unitBlueprint - The wave2 authored unit blueprint
 * @returns Array of learning objective strings
 */
function buildWave2LearningObjectives(
  blueprint: Wave2AuthoredLessonBlueprint,
  unitBlueprint: Wave2AuthoredUnitBlueprint,
): string[] {
  if (blueprint.lessonNumber === 7) {
    return [
      cleanAuthoringText(blueprint.objective),
      `Use ${unitBlueprint.guidedWorkbook} and ${unitBlueprint.foundationGuide} to build the common class product.`,
      `Prepare ${cleanAuthoringText(unitBlueprint.lesson7Product)} and refine it with ${unitBlueprint.polishGuide}.`,
    ];
  }

  if (blueprint.lessonNumber === 8) {
    return [
      cleanAuthoringText(blueprint.objective),
      `Use one of the six group datasets while keeping the same product structure as lesson 7.`,
      `Advance ${cleanAuthoringText(unitBlueprint.lesson8Product)} with clear documentation and feedback notes.`,
    ];
  }

  if (blueprint.lessonNumber === 9) {
    return [
      cleanAuthoringText(blueprint.objective),
      `Use ${unitBlueprint.polishGuide} to tighten communication quality and visual clarity.`,
      `Revise the team artifact into ${cleanAuthoringText(unitBlueprint.lesson9PolishGoal)}.`,
    ];
  }

  if (blueprint.lessonNumber === 10) {
    return [
      cleanAuthoringText(blueprint.objective),
      `Use ${unitBlueprint.presentationRubric} to prepare a public presentation with evidence.`,
      cleanAuthoringText(unitBlueprint.lesson10PresentationExpectation),
    ];
  }

  if (blueprint.lessonNumber === 11) {
    return [
      'Demonstrate knowledge, understanding, and application independently.',
      cleanAuthoringText(unitBlueprint.lesson11KnowledgeTask),
      cleanAuthoringText(unitBlueprint.lesson11ApplicationTask),
    ];
  }

  return [
    cleanAuthoringText(blueprint.objective),
    `Use ${cleanAuthoringText(blueprint.excelSkillFocus)} accurately in context.`,
    `Produce ${cleanAuthoringText(blueprint.formativeProduct)} with clear business reasoning.`,
  ];
}

/**
 * Builds phase sections for wave2 lessons based on phase type and lesson number.
 * @param plan - The unit plan
 * @param title - The lesson title
 * @param description - The lesson description
 * @param unitBlueprint - The wave2 authored unit blueprint
 * @param blueprint - The wave2 authored lesson blueprint
 * @param phaseKey - The phase type key
 * @returns Array of published sections for the phase
 */
function buildWave2PhaseSections(
  plan: UnitPlan,
  title: string,
  description: string,
  unitBlueprint: Wave2AuthoredUnitBlueprint,
  blueprint: Wave2AuthoredLessonBlueprint,
  phaseKey: PublishedPhaseKey,
): PublishedSection[] {
  const objective = cleanAuthoringText(blueprint.objective);
  const accountingFocus = cleanAuthoringText(blueprint.accountingFocus);
  const excelSkillFocus = cleanAuthoringText(blueprint.excelSkillFocus);
  const formativeProduct = cleanAuthoringText(blueprint.formativeProduct);
  const launch = cleanAuthoringText(blueprint.launch);
  const miniLesson = cleanAuthoringText(blueprint.miniLesson);
  const guidedPractice = cleanAuthoringText(blueprint.guidedPractice);
  const independentWork = cleanAuthoringText(blueprint.independentWork);
  const reflection = cleanAuthoringText(blueprint.reflection);
  const checkpoint = cleanAuthoringText(blueprint.checkpoint);

  if (blueprint.lessonNumber <= 6) {
    switch (phaseKey) {
      case 'hook':
        return [
          textSection(
            `## Launch the challenge\n\n${launch || plan.context}\n\n### Lesson objective\n- ${objective}\n\n### TechStart context\n${plan.scenario}`,
          ),
          calloutSection(
            `${plan.title} depends on ${accountingFocus.toLowerCase()}, so students should listen for the business decision hiding underneath the math.`,
          ),
        ];
      case 'instruction':
        return [
          textSection(
            `## Core idea\n\n${miniLesson || objective}\n\n### Accounting focus\n- ${accountingFocus}\n\n### Workbook operation\n- ${excelSkillFocus}`,
          ),
          textSection(
            `## What strong work looks like\n\nStudents should leave this phase ready to build ${formativeProduct.toLowerCase()} without losing sight of the unit deliverable.`,
          ),
          calloutSection(
            `Worked Example: model one complete ${accountingFocus.toLowerCase()} step with the class before students try ${guidedPractice || title.toLowerCase()} on their own.`,
            'example',
          ),
        ];
      case 'guided_practice':
        return [
          textSection(
            `## Guided practice\n\n${guidedPractice || `Model the first round of ${title.toLowerCase()} together.`}\n\n### Current checkpoint\n${checkpoint}`,
          ),
          calloutSection(
            `Narrate the reasoning while students practice so the class sees how ${accountingFocus.toLowerCase()} and ${excelSkillFocus.toLowerCase()} reinforce each other.`,
          ),
        ];
      case 'independent_practice':
        return [
          textSection(
            `## Independent work\n\n${independentWork}\n\n### Deliverable connection\nThis work feeds ${plan.projectDeliverable}.`,
          ),
          textSection(
            `## Success criteria\n\n- ${objective}\n- Use ${excelSkillFocus.toLowerCase()} accurately\n- Keep the evidence anchored to ${accountingFocus.toLowerCase()}`,
          ),
        ];
      case 'assessment':
        return [
          textSection(
            `## Assessment checkpoint\n\n${checkpoint}\n\n### Artifact to submit\n${formativeProduct}`,
          ),
          textSection(
            `## What the teacher is looking for\n\nThe evidence should show accurate ${accountingFocus.toLowerCase()} and clear communication of the business meaning behind the numbers.`,
          ),
        ];
      case 'reflection':
        return [
          textSection(
            `## Reflection and transfer\n\n${reflection}\n\n### Why it matters\n${description}`,
          ),
          calloutSection(
            `Students should connect today's work back to ${plan.projectDeliverable} so the unit narrative keeps building from lesson to lesson.`,
          ),
        ];
      default:
        return toGeneratedSections({
          unitTitle: plan.title,
          title,
          description,
          learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
          phaseKey,
        });
    }
  }

  if (blueprint.lessonNumber === 7) {
    switch (phaseKey) {
      case 'hook':
        return [
          textSection(
            `## Whole-class guided build\n\n${objective}\n\n### Common class dataset\n- ${unitBlueprint.classDataset}\n\n### Shared workbook\n- ${unitBlueprint.guidedWorkbook}`,
          ),
          textSection(
            `## Lesson 7 product\n\nBuild ${unitBlueprint.lesson7Product} using one shared dataset so every student sees the same accounting and spreadsheet moves before group variation begins.`,
          ),
        ];
      case 'instruction':
        return [
          textSection(
            `## Foundation and polish guidance\n\n${miniLesson || objective}\n\n### Foundational how-to\n- ${unitBlueprint.foundationGuide}\n\n### Polish extension\n- ${unitBlueprint.polishGuide}`,
          ),
          calloutSection(
            `Lesson 7 is the canonical scaffold. Students should keep the same workbook structure for the group sprint that follows.`,
          ),
          calloutSection(
            `Worked Example: demonstrate the full class build with ${unitBlueprint.classDataset} and ${unitBlueprint.guidedWorkbook} so every later team can reuse the same structure.`,
            'example',
          ),
        ];
      case 'guided_practice':
        return [
          textSection(
            `## Guided practice\n\n${guidedPractice}\n\n### Accounting focus\n- ${accountingFocus}\n\n### Workbook operation\n- ${excelSkillFocus}`,
          ),
          textSection(
            `## Teacher modeling moves\n\nUse ${unitBlueprint.guidedWorkbook} with ${unitBlueprint.classDataset} to demonstrate the exact sequence students must reuse later.`,
          ),
        ];
      case 'independent_practice':
        return [
          textSection(
            `## Independent build\n\n${independentWork}\n\n### Required artifact\n${unitBlueprint.lesson7Product}`,
          ),
          textSection(
            `## Student resources\n\n${bulletList([
              unitBlueprint.classDataset,
              unitBlueprint.guidedWorkbook,
              unitBlueprint.foundationGuide,
              unitBlueprint.polishGuide,
            ])}`,
          ),
        ];
      case 'assessment':
        return [
          textSection(
            `## Assessment checkpoint\n\n${checkpoint}\n\n### Artifact to submit\n${formativeProduct}`,
          ),
          textSection(
            `## Review focus\n\nCheck that students can explain why the build uses one shared dataset and how the product will scale into lesson 8 team datasets.`,
          ),
        ];
      case 'reflection':
        return [
          textSection(
            `## Reflection and transfer\n\n${reflection}\n\n### Why it matters\n${description}`,
          ),
          calloutSection(
            `This common build is the bridge between direct instruction and the group sprint. Students should leave with confidence in the same product structure they will use next.`,
          ),
        ];
      default:
        return toGeneratedSections({
          unitTitle: plan.title,
          title,
          description,
          learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
          phaseKey,
        });
    }
  }

  if (blueprint.lessonNumber === 8) {
    switch (phaseKey) {
      case 'brief':
        return [
          textSection(
            `## Sprint brief\n\n${objective}\n\n### Group datasets\n${bulletList(unitBlueprint.groupDatasets)}\n\n### Team target\nBuild the same product structure as lesson 7 with a new dataset.`,
          ),
          textSection(
            `## Required supports\n\nUse ${unitBlueprint.foundationGuide} to coach the group workbook build and keep the artifact aligned to ${unitBlueprint.lesson8Product}.`,
          ),
        ];
      case 'workshop':
        return [
          textSection(
            `## Workshop time\n\n${independentWork}\n\n### Accounting focus\n- ${accountingFocus}\n\n### Workbook operation\n- ${excelSkillFocus}`,
          ),
          textSection(
            `## Non-negotiables\n\nTeams must preserve the same product structure as lesson 7, document the selected dataset, and note every revision choice for later polish.`,
          ),
        ];
      case 'checkpoint':
        return [
          textSection(
            `## Checkpoint\n\n${checkpoint}\n\n### Artifact to review\n${formativeProduct}`,
          ),
          textSection(
            `## Feedback lens\n\nPrioritize whether the group used one of the six datasets, preserved the common workbook structure, and kept the evidence ready for lesson 9 refinement.`,
          ),
        ];
      case 'reflection':
        return [
          textSection(
            `## Reflection and transfer\n\n${reflection}\n\n### Next step\nTeams carry this same product structure as lesson 7 into polish work with ${unitBlueprint.polishGuide}.`,
          ),
        ];
      default:
        return toGeneratedSections({
          unitTitle: plan.title,
          title,
          description,
          learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
          phaseKey,
        });
    }
  }

  if (blueprint.lessonNumber === 9) {
    switch (phaseKey) {
      case 'brief':
        return [
          textSection(
            `## Polish brief\n\n${objective}\n\n### Polish guide\n- ${unitBlueprint.polishGuide}\n\n### Revision target\n${unitBlueprint.lesson9PolishGoal}`,
          ),
          calloutSection(
            `Lesson 9 is for advanced polish, not another placeholder work day. Teams should revise clarity, professionalism, and communication quality.`,
          ),
        ];
      case 'workshop':
        return [
          textSection(
            `## Workshop time\n\n${independentWork}\n\n### Artifact to refine\n${unitBlueprint.lesson8Product}`,
          ),
          textSection(
            `## What to improve\n\nUse ${unitBlueprint.polishGuide} to strengthen visuals, storytelling, and executive-level clarity without changing the core model logic.`,
          ),
        ];
      case 'checkpoint':
        return [
          textSection(
            `## Checkpoint\n\n${checkpoint}\n\n### Evidence to review\n${formativeProduct}`,
          ),
          textSection(
            `## Teacher look-fors\n\nConfirm that the revisions elevate the work toward ${unitBlueprint.lesson9PolishGoal} and prepare teams for a public presentation.`,
          ),
        ];
      case 'reflection':
        return [
          textSection(
            `## Reflection and transfer\n\n${reflection}\n\n### Why this matters\n${description}`,
          ),
        ];
      default:
        return toGeneratedSections({
          unitTitle: plan.title,
          title,
          description,
          learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
          phaseKey,
        });
    }
  }

  if (blueprint.lessonNumber === 10) {
    switch (phaseKey) {
      case 'brief':
        return [
          textSection(
            `## Presentation brief\n\n${objective}\n\n### Presentation rubric\n- ${unitBlueprint.presentationRubric}\n\n### Presentation expectation\n${unitBlueprint.lesson10PresentationExpectation}`,
          ),
          textSection(
            `## Audience promise\n\nThis is a public presentation. Students should show evidence, name business tradeoffs, and answer at least one audience or teacher question.`,
          ),
        ];
      case 'workshop':
        return [
          textSection(
            `## Final rehearsal and delivery\n\n${independentWork}\n\n### Core artifact\n${formativeProduct}`,
          ),
          textSection(
            `## Delivery checklist\n\nUse ${unitBlueprint.presentationRubric} to verify speaker roles, evidence, visuals, and the final recommendation before the public presentation begins.`,
          ),
        ];
      case 'checkpoint':
        return [
          textSection(
            `## Presentation checkpoint\n\n${checkpoint}\n\n### Evidence to review\n${formativeProduct}`,
          ),
          textSection(
            `## Success criteria\n\nThe audience should understand the recommendation, the evidence trail, and the limits of the model without needing extra explanation after the public presentation.`,
          ),
        ];
      case 'reflection':
        return [
          textSection(
            `## Reflection and transfer\n\n${reflection}\n\n### Looking ahead\nThis presentation should leave students ready to defend integrated evidence in later capstone work.`,
          ),
        ];
      default:
        return toGeneratedSections({
          unitTitle: plan.title,
          title,
          description,
          learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
          phaseKey,
        });
    }
  }

  if (blueprint.lessonNumber === 11) {
    switch (phaseKey) {
      case 'directions':
        return [
          textSection(
            `## Assessment directions\n\n${miniLesson || 'Complete the mastery task independently and show each step clearly.'}\n\n### Three assessment levels\n- knowledge\n- understanding\n- application`,
          ),
          textSection(
            `## Mastery target\n\n${objective}\n\n### Independent work\n${independentWork}`,
          ),
        ];
      case 'assessment':
        return [
          textSection(
            `## Summative assessment\n\n### knowledge\n${unitBlueprint.lesson11KnowledgeTask}\n\n### understanding\n${unitBlueprint.lesson11UnderstandingTask}\n\n### application\n${unitBlueprint.lesson11ApplicationTask}`,
          ),
          textSection(
            `## Artifact to submit\n\n${formativeProduct}\n\n### Checkpoint\n${checkpoint}`,
          ),
        ];
      case 'review':
        return [
          textSection(
            `## Review and next steps\n\n${reflection}\n\n### Why it matters\n${description}`,
          ),
          calloutSection(
            `The review should make clear how knowledge, understanding, and application work together when students transfer this unit into the next stage of the course.`,
          ),
        ];
      default:
        return toGeneratedSections({
          unitTitle: plan.title,
          title,
          description,
          learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
          phaseKey,
        });
    }
  }

  return toGeneratedSections({
    unitTitle: plan.title,
    title,
    description,
    learningObjectives: buildWave2LearningObjectives(blueprint, unitBlueprint),
    phaseKey,
  });
}

/**
 * Builds a complete authored lesson from wave2 blueprints.
 * @param plan - The unit plan
 * @param unitBlueprint - The wave2 authored unit blueprint
 * @param blueprint - The wave2 authored lesson blueprint
 * @returns A complete published curriculum lesson
 */
function buildWave2AuthoredLesson(
  plan: UnitPlan,
  unitBlueprint: Wave2AuthoredUnitBlueprint,
  blueprint: Wave2AuthoredLessonBlueprint,
): PublishedCurriculumLesson {
  const title = plan.lessonTitles[blueprint.lessonNumber - 1] ?? `${plan.title} Lesson ${blueprint.lessonNumber}`;
  const lessonType = buildGeneratedLessonType(blueprint.lessonNumber);
  const description = buildWave2LessonDescription(plan, blueprint);
  const learningObjectives = buildWave2LearningObjectives(blueprint, unitBlueprint);
  const unitContent = buildUnitContent(
    plan,
    blueprint.lessonNumber < 11
      ? `/student/lesson/unit-${plan.unitNumber}-lesson-${blueprint.lessonNumber + 1}`
      : undefined,
  );

  return {
    unitNumber: plan.unitNumber,
    unitTitle: plan.title,
    orderIndex: blueprint.lessonNumber,
    lessonNumber: blueprint.lessonNumber,
    title,
    slug: `unit-${plan.unitNumber}-lesson-${blueprint.lessonNumber}`,
    description,
    learningObjectives,
    lessonType,
    source: 'authored',
    standards: [
      {
        code: `ACC-${plan.unitNumber}.${blueprint.lessonNumber}`,
        isPrimary: true,
      },
    ],
    version: {
      version: 1,
      title,
      description,
      status: 'published',
    },
    metadata: buildMetadata(unitContent),
    activities: [],
    phases: GENERATED_PHASE_SEQUENCES[lessonType].map((phaseKey, index) => ({
      phaseNumber: index + 1,
      phaseKey,
      title: GENERATED_PHASE_LABELS[phaseKey],
      estimatedMinutes: lessonType === 'project_sprint' ? 12 : lessonType === 'summative_mastery' ? 15 : 8,
      sections: buildWave2PhaseSections(plan, title, description, unitBlueprint, blueprint, phaseKey),
    })),
  };
}

/**
 * Builds all wave2 authored lessons for a unit plan.
 * @param plan - The unit plan
 * @returns Array of 11 published curriculum lessons
 * @throws Error if wave2 authored lesson blueprints are missing
 */
function buildWave2AuthoredLessons(plan: UnitPlan): PublishedCurriculumLesson[] {
  const unitBlueprint = WAVE2_AUTHORED_UNITS[plan.unitNumber as keyof typeof WAVE2_AUTHORED_UNITS];
  if (!unitBlueprint || unitBlueprint.lessons.length !== 11) {
    throw new Error(`Missing authored Wave 2 lesson blueprints for Unit ${plan.unitNumber}`);
  }

  return unitBlueprint.lessons.map((blueprint) => buildWave2AuthoredLesson(plan, unitBlueprint, blueprint));
}

/**
 * Builds a complete authored lesson from a wave1 blueprint.
 * @param plan - The unit plan
 * @param blueprint - The wave1 authored lesson blueprint
 * @returns A complete published curriculum lesson
 */
function buildWave1AuthoredLesson(
  plan: UnitPlan,
  blueprint: Wave1AuthoredLessonBlueprint,
): PublishedCurriculumLesson {
  const title = plan.lessonTitles[blueprint.lessonNumber - 1] ?? `${plan.title} Lesson ${blueprint.lessonNumber}`;
  const lessonType = buildGeneratedLessonType(blueprint.lessonNumber);
  const description = buildWave1LessonDescription(plan, blueprint);
  const learningObjectives = buildWave1LearningObjectives(blueprint);
  const unitContent = buildUnitContent(
    plan,
    blueprint.lessonNumber < 11
      ? `/student/lesson/unit-${plan.unitNumber}-lesson-${blueprint.lessonNumber + 1}`
      : undefined,
  );

  return {
    unitNumber: plan.unitNumber,
    unitTitle: plan.title,
    orderIndex: blueprint.lessonNumber,
    lessonNumber: blueprint.lessonNumber,
    title,
    slug: `unit-${plan.unitNumber}-lesson-${blueprint.lessonNumber}`,
    description,
    learningObjectives,
    lessonType,
    source: 'authored',
    standards: [
      {
        code: `ACC-${plan.unitNumber}.${blueprint.lessonNumber}`,
        isPrimary: true,
      },
    ],
    version: {
      version: 1,
      title,
      description,
      status: 'published',
    },
    metadata: buildMetadata(unitContent),
    activities: [],
    phases: GENERATED_PHASE_SEQUENCES[lessonType].map((phaseKey, index) => ({
      phaseNumber: index + 1,
      phaseKey,
      title: GENERATED_PHASE_LABELS[phaseKey],
      estimatedMinutes: lessonType === 'project_sprint' ? 12 : lessonType === 'summative_mastery' ? 15 : 8,
      sections: buildWave1PhaseSections(plan, title, description, blueprint, phaseKey),
    })),
  };
}

/**
 * Builds all wave1 authored lessons for a unit plan.
 * @param plan - The unit plan
 * @returns Array of 11 published curriculum lessons
 * @throws Error if wave1 authored lesson blueprints are missing
 */
function buildWave1AuthoredLessons(plan: UnitPlan): PublishedCurriculumLesson[] {
  const blueprints = WAVE1_AUTHORED_BLUEPRINTS[plan.unitNumber as keyof typeof WAVE1_AUTHORED_BLUEPRINTS];
  if (!blueprints || blueprints.length !== 11) {
    throw new Error(`Missing authored Wave 1 lesson blueprints for Unit ${plan.unitNumber}`);
  }

  return blueprints.map((blueprint) => buildWave1AuthoredLesson(plan, blueprint));
}

function buildCapstoneLesson(week: number): PublishedCurriculumLesson {
  const unitContent = buildUnitContent(CAPSTONE_PLAN);
  const content = capstoneWeeks[week - 1];
  const title = 'Week ' + week + ' · ' + content.title;
  const description = content.summary;
  const titles = ['Day 1 · Brief', 'Day 2 · Workshop', 'Days 3 and 4 · Workbook', week === 13 ? 'Day 5 · Final reflection' : 'Day 5 · Reflection'];
  const readings = [
    content.brief,
    content.workshop,
    content.checkpoint +
      (week === 13
        ? '\n\n**Days 3 and 4** Test a changed input. Save your draft. Check your work and submit the plan before your pitch. You can submit early for an earlier presentation.\n\n'
        : '\n\n**Day 3** Build the workbook. Save your draft.\n\n**Day 4** Check a changed input. Revise and submit your work.\n\n') +
      content.feedback,
    content.reflection,
  ];
  return {
    unitNumber: CAPSTONE_PLAN.unitNumber,
    unitTitle: CAPSTONE_PLAN.title,
    orderIndex: week,
    lessonNumber: week,
    title,
    slug: capstoneSlug(week),
    description,
    learningObjectives: content.objectives,
    lessonType: 'capstone',
    source: 'authored',
    standards: [
      {
        code: 'CAP-9.1',
        isPrimary: true,
      },
    ],
    version: {
      version: week === 13 ? 5 : 1,
      title,
      description,
      status: 'published',
    },
    metadata: buildMetadata(unitContent, ['curriculum', 'capstone']),
    activities: [],
    phases: GENERATED_PHASE_SEQUENCES.capstone.map((phaseKey, index) => ({
      phaseNumber: index + 1,
      phaseKey,
      title: titles[index],
      estimatedMinutes: index === 2 ? 80 : 40,
      sections: [{ sectionType: 'text', content: { markdown: readings[index] } }],
    })),
  };
}

/**
 * Sorts lessons by unit number then order index.
 * @param lessons - Array of lessons with unitNumber and orderIndex
 * @returns A new sorted array of lessons
 */
function sortLessons<T extends { unitNumber: number; orderIndex: number }>(lessons: T[]): T[] {
  return [...lessons].sort((a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex);
}

/**
 * Infers the authored lesson type based on order index.
 * @param orderIndex - The lesson order index within the unit (1-based)
 * @returns The appropriate published lesson type
 */
function inferAuthoredLessonType(orderIndex: number): PublishedLessonType {
  if (orderIndex >= 1 && orderIndex <= 7) return 'core_instruction';
  if (orderIndex >= 8 && orderIndex <= 10) return 'project_sprint';
  return 'summative_mastery';
}

/**
 * Infers the legacy phase key from lesson type and phase number.
 * @param lessonType - The published lesson type
 * @param phaseNumber - The phase number (1-based)
 * @returns The appropriate published phase key
 */
function inferLegacyPhaseKey(
  lessonType: PublishedLessonType,
  phaseNumber: number,
): PublishedPhaseKey {
  const sequence = GENERATED_PHASE_SEQUENCES[lessonType];
  return sequence[phaseNumber - 1] ?? sequence[sequence.length - 1] ?? 'reflection';
}

/**
 * Builds a map of unit numbers to their unit plans.
 * @returns A map from unit number to unit plan
 */
function buildAuthoredLessonMap(): Map<number, UnitPlan> {
  return new Map(UNIT_PLANS.map((plan) => [plan.unitNumber, plan]));
}

/**
 * Normalizes a legacy authored lesson into published curriculum format.
 * @param rawLesson - The raw authored lesson from AUTHORED_UNIT_1_LESSONS
 * @param plan - The corresponding unit plan
 * @returns A normalized published curriculum lesson
 */
function normalizeAuthoredLesson(
  rawLesson: (typeof AUTHORED_UNIT_1_LESSONS)[number],
  plan: UnitPlan,
): PublishedCurriculumLesson {
  const lessonType = inferAuthoredLessonType(rawLesson.lesson.orderIndex);
  const activityKeyByLegacyId = new Map<string, string>();
  const unitContent = buildUnitContent(
    plan,
    rawLesson.lesson.orderIndex < 11
      ? `/student/lesson/unit-${plan.unitNumber}-lesson-${rawLesson.lesson.orderIndex + 1}`
      : undefined,
  );

  return {
    unitNumber: rawLesson.lesson.unitNumber,
    unitTitle: plan.title,
    orderIndex: rawLesson.lesson.orderIndex,
    lessonNumber: rawLesson.lesson.orderIndex,
    title: rawLesson.lesson.title,
    slug: rawLesson.lesson.slug,
    description: rawLesson.lesson.description,
    learningObjectives: [...rawLesson.lesson.learningObjectives],
    lessonType,
    source: 'authored',
    standards: rawLesson.standards.map((standard) => ({
      code: standard.code,
      isPrimary: standard.isPrimary,
    })),
    version: {
      version: 1,
      title: rawLesson.version.title,
      description: rawLesson.version.description,
      status: 'published',
    },
    metadata: buildMetadata(unitContent),
    activities: rawLesson.activities.map((activity, index) => {
      const key = `${rawLesson.lesson.slug}-activity-${index + 1}`;
      activityKeyByLegacyId.set(activity.id, key);

      return {
        key,
        componentKey: activity.componentKey,
        displayName: activity.displayName,
        description: activity.description ?? undefined,
        props: activity.props as Record<string, unknown>,
        gradingConfig: (activity.gradingConfig ?? undefined) as Record<string, unknown> | undefined,
      };
    }),
    phases: rawLesson.phases.map((phase) => ({
      phaseNumber: phase.phaseNumber,
      phaseKey: inferLegacyPhaseKey(lessonType, phase.phaseNumber),
      title: phase.title,
      estimatedMinutes: phase.estimatedMinutes,
      sections: phase.sections.map((section) =>
        normalizeSection(
          {
            sectionType: section.sectionType,
            content: section.content as Record<string, unknown>,
          },
          activityKeyByLegacyId,
        ),
      ),
    })),
  };
}

/**
 * Gets allowed phase key sequences for a given lesson type.
 * @param lesson - The published curriculum lesson
 * @returns Array of allowed phase key sequences
 */
function getAllowedPhaseKeySequences(lesson: PublishedCurriculumLesson): PublishedPhaseKey[][] {
  return [[...GENERATED_PHASE_SEQUENCES[lesson.lessonType]]];
}

/**
 * Checks if an actual phase sequence matches an allowed sequence.
 * @param actual - The actual phase sequence to check
 * @param allowed - The allowed phase sequences to match against
 * @returns True if the actual sequence matches any allowed sequence
 */
function matchesAllowedSequence(
  actual: PublishedPhaseKey[],
  allowed: PublishedPhaseKey[][],
): boolean {
  return allowed.some((sequence) => (
    sequence.length === actual.length &&
    sequence.every((key, index) => key === actual[index])
  ));
}

/**
 * Validates a published curriculum lesson has correct phase sequences and activity schemas.
 * @param lesson - The lesson to validate
 * @returns The validated lesson
 * @throws {Error} If phase sequence is invalid or activity props fail schema validation
 */
export function validatePublishedCurriculumLesson(lesson: PublishedCurriculumLesson): PublishedCurriculumLesson {
  const phaseSequence = lesson.phases
    .slice()
    .sort((a, b) => a.phaseNumber - b.phaseNumber)
    .map((phase) => phase.phaseKey);

  if (!matchesAllowedSequence(phaseSequence, getAllowedPhaseKeySequences(lesson))) {
    throw new Error(
      `Invalid phase sequence for ${lesson.slug}: ${phaseSequence.join(', ')}`,
    );
  }

  for (const activity of lesson.activities) {
    const canonicalComponentKey = resolveActivityComponentKey(activity.componentKey);
    if (!canonicalComponentKey) {
      throw new Error(`Unknown activity component: ${activity.componentKey}`);
    }

    const schema = activityPropsSchemas[canonicalComponentKey];
    if (!schema) {
      throw new Error(`Unknown activity component: ${activity.componentKey}`);
    }

    const result = schema.safeParse(activity.props);
    if (!result.success) {
      throw new Error(`Invalid activity props for ${activity.componentKey}`);
    }
  }

  return lesson;
}

const assessmentObjectives: Record<number, string[]> = {
  1: [
    'Classify accounts and trace both effects of an event.',
    'Check the accounting equation and identify errors.',
    'Link the chart to the balance sheet and explain a collection.',
  ],
  2: [
    'Record the debit and credit for each document.',
    'Post the entries and check the trial balance.',
    'Calculate income and explain how one transaction affects it.',
  ],
  3: [
    'Link income to equity.',
    'Reconcile cash with the balance sheet.',
    'Repair the cash link and verify the result.',
  ],
  4: [
    'Look up the pay rate and calculate overtime.',
    'Round deductions and calculate net pay.',
    'Reconcile employer expense and outstanding liabilities.',
  ],
  5: [
    'Compare depreciation methods for one asset.',
    'Apply the salvage limit and check book value.',
    'Link expense to income and reconcile cash.',
  ],
  6: [
    'Compare the cost of sales under both inventory methods.',
    'Reconcile job costs and work in progress.',
    'Use margin and markup to defend a price.',
  ],
  7: [
    'Match the interest rate to the payment period.',
    'Separate interest and principal and reconcile the loan balance.',
    'Compare payment coverage with the cost of giving up ownership.',
  ],
  8: [
    'Repair the volume link and recalculate profit.',
    'Rebuild the dashboard and check cash.',
    'Calculate and verify the minimum sales volume.',
  ],
};

const assignments: Record<number, WorkbookTask[]> = { ...units23, ...units456, ...units78 };

function workbookActivity(
  key: string,
  title: string,
  task: Omit<WorkbookTask, 'workedExample' | 'check'>,
): PublishedActivity {
  return {
    key,
    componentKey: 'spreadsheet-evaluator',
    displayName: title,
    props: workbookProps(key, task),
    gradingConfig: { autoGrade: false },
  };
}

function projectTask(unit: number, lesson: number) {
  const base = unit === 1 ? snapshot('project') : assignments[unit][7];
  const stages = [
    ['Your contribution', 'Name your job. Cite one input, its formula and a check.'],
    [
      'Peer review',
      'Record a peer comment. Identify a revised formula and the result before and after the change.',
    ],
    ['Defense', 'State the recommendation. Cite two results. Record an audience question and your answer.'],
  ].slice(0, lesson - 7);
  const notes = stages.map(([label]) => [label, null, ...Array(base.rows[0].length - 2).fill('')]);
  const cells = notes.map((_, i) => 'B' + (base.rows.length + i + 1));
  return {
    ...base,
    instructions: base.instructions + ' ' + stages.at(-1)![1],
    rows: [...base.rows, ...notes],
    ...(base.sheets && { sheets: [...base.sheets, { name: 'ReviewNotes', rows: notes.length }] }),
    rubric: [...base.rubric, { id: 'project-stage', description: stages.at(-1)![1], cells, points: 2 }],
  };
}

function addReviewedInstruction(lesson: PublishedCurriculumLesson): PublishedCurriculumLesson {
  const { unitNumber: unit, orderIndex: index, slug, lessonType } = lesson;
  const phases = lesson.phases.map((phase) => ({ ...phase, sections: [...phase.sections] }));
  // Plan the short period. A longer period leaves five minutes for a second check.
  if (lessonType !== 'capstone') {
    const minutes = {
      core_instruction: [3, 6, 7, 15, 6, 3],
      project_sprint: [5, 5, 27, 3],
      summative_mastery: [2, 35, 3],
    }[lessonType];
    phases.forEach((phase, i) => {
      phase.estimatedMinutes = minutes[i];
    });
  }
  const costingNote = unit === 6
    ? ' Use the latest purchase price in Stock!C3 as the estimated replacement cost. Estimate the unfinished job’s margin and markup from its costs to date. Assume no further costs for this estimate.'
    : '';
  const isFirst = unit === 1;
  const activities: PublishedActivity[] = isFirst ? [...lesson.activities] : [];
  const write = (key: PublishedPhaseKey, markdown: string) => {
    const phase = phases.find((p) => p.phaseKey === key)!;
    phase.sections = [
      { sectionType: 'text', content: { markdown } },
      ...phase.sections.filter((s) => s.sectionType === 'activity'),
    ];
  };
  const attach = (key: PublishedPhaseKey, activity: PublishedActivity) => {
    activities.push(activity);
    phases
      .find((p) => p.phaseKey === key)!
      .sections.push({ sectionType: 'activity', content: { activityId: activity.key, required: true } });
  };
  const quiz = (suffix: string, checks: Array<{ text: string; answer: number }>): PublishedActivity => {
    const limit = lessonType === 'summative_mastery' ? { maxAttempts: 2 } : {};
    return {
      key: slug + '-' + suffix,
      componentKey: 'comprehension-quiz',
      displayName: lesson.title + (suffix === 'practice' ? ' practice' : ' check'),
      props: {
        title: lesson.title,
        mode: suffix === 'practice' ? 'guided_practice' : 'assessment',
        description: 'Calculate each answer. Use the stated assumptions.',
        showExplanations: false,
        allowRetry: lessonType !== 'summative_mastery',
        ...limit,
        questions: checks.map((check, i) => ({
          id: 'q' + (i + 1),
          text: check.text,
          type: 'short-answer',
          correctAnswer: check.answer,
        })),
      },
      gradingConfig: { autoGrade: true, passingScore: 80, partialCredit: false, ...limit },
    };
  };
  let { description, learningObjectives } = lesson;
  if (lessonType === 'core_instruction' && isFirst) {
    if (index === 1) {
      description = 'Trace a business event. Show why the accounting equation stays in balance.';
      learningObjectives = [
        'Identify how one event changes assets, liabilities and equity.',
        'Calculate the new totals. Explain why both sides stay equal.',
      ];
      // Retain the original notebook rows for earlier work. Only the event tasks belong in these phases.
      for (const event of BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES) {
        const props = getBm2AccountingEquationEventProps(event);
        const key = event.mode === 'worked_example' ? 'instruction' : event.mode;
        const phase = phases.find((item) => item.phaseKey === key)!;
        phase.title = props.title;
        phase.sections = [];
        if (key === 'instruction') {
          write(key, '## Check both sides of the equation\n\nAssets (A) are resources the business controls. Liabilities (L) are debts. Equity (E) is the owner’s share. Use **A = L + E**.\n\nSarah starts TechStart with $5,000 in cash. The business owes nothing. The starting equation is **5000 = 0 + 5000**. A bank loan adds cash and debt. It does not change Sarah’s share. An exchange of two assets can leave both totals unchanged.');
          phase.sections.push(calloutSection('After the $3,000 loan, assets are 5000 + 3000 = 8000. Liabilities are 0 + 3000 = 3000. Equity stays at 5000. Check that 8000 − 3000 − 5000 = 0.', 'example'));
        } else if (key === 'guided_practice') {
          write(key, 'Treat each purchase as a separate case. Classify each account. Select the direction of each change. Enter the amounts and the new totals. Subtract liabilities and equity from assets. Explain why the two purchases affect total assets differently. Select **Use hint** for help.');
        } else {
          write(key, 'Work alone. Identify the two accounts that change. Select **No effect** for each other account. Enter zero for its change amount. Calculate all three totals and the difference. Explain why the equation stays in balance. Your teacher will review your model and explanation.');
        }
        attach(key, {
          key: event.stableActivityId,
          componentKey: BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY,
          displayName: props.title,
          props,
          gradingConfig: { autoGrade: false },
        });
      }
    }
    const task = index === 3 ? events : index === 5 ? snapshot('correct') : index === 6 ? validation : null;
    if (task) attach('independent_practice', workbookActivity(slug + '-workbook', lesson.title, task));
    if (index === 4 || index === 7) {
      activities[0] = { ...activities[0], gradingConfig: { autoGrade: true, passingScore: 100 } };
    }
    if (index === 7) {
      const model = snapshot('class');
      const rows = starter(model.rows);
      rows[14][1] = { value: '=SUMIF(C2:C14,C15,B2:B14)', readOnly: true };
      activities[0] = {
        ...activities[0],
        description: 'Verify the class ledger.',
        props: {
          title: 'Guided balance snapshot',
          description: model.instructions,
          targetCells: model.targetCells.filter((target) => target.cell !== 'B15'),
          template: 'balance-sheet',
          initialData: rows,
        },
      };
      activities[1] = workbookActivity(activities[1].key, 'Balance snapshot', model);
    }
  } else if (lessonType === 'core_instruction') {
    const core = reviewedInstruction[String(unit) as keyof typeof reviewedInstruction][index - 1];
    const task = assignments[unit][index - 1];
    description = core.objective + '. Use the workbook to verify your result.';
    learningObjectives = [
      core.objective,
      'Build and check the corresponding spreadsheet calculation.',
      'Explain the result with saved evidence.',
    ];
    write(
      'hook',
      '## Business decision\n\n' +
        core.explanation +
        '\n\nIdentify the quantities, units and reporting period. Which decision depends on the result?',
    );
    write(
      'instruction',
      '## ' +
        core.objective +
        '\n\nUse a cell reference for each input. For example, `=B2*B3` multiplies two values. Use `=Inputs!B2` to refer to B2 on the Inputs sheet. Use `$B$2` to keep a reference fixed when you fill down. Compare your result with a separate calculation.',
    );
    phases
      .find((p) => p.phaseKey === 'instruction')!
      .sections.unshift(calloutSection('Worked Example. ' + task.workedExample, 'example'));
    write(
      'guided_practice',
      '## Guided practice\n\n' + core.objective + '. Check the units.',
    );
    attach('guided_practice', quiz('practice', [core.checks[0]]));
    write(
      'independent_practice',
      '## Independent workbook\n\nComplete the assigned case. Select each sheet to check its results. Use the formula bar to review a link. Save a draft to resume later. ' +
        (unit === 2 && [1, 3, 4, 6].includes(index)
          ? 'Submit your workbook for teacher review.'
          : 'Submit your formulas and explanation for teacher review.'),
    );
    attach('independent_practice', workbookActivity(slug + '-workbook', lesson.title, task));
    write(
      'assessment',
      '## Individual check\n\nEnter a number. You need at least 80% to pass.',
    );
    attach('assessment', quiz('check', [task.check]));
    write(
      'reflection',
      '## Check the decision\n\nDiscuss with a partner. If you change one input in your workbook, which amount changes first? Explain how you checked it.',
    );
  } else if (lessonType === 'summative_mastery') {
    const task = isFirst ? snapshot('assessment') : assignments[unit][8];
    learningObjectives = assessmentObjectives[unit];
    description = 'Complete the individual calculation check and the workbook for Unit ' + unit + '.';
    write(
      'directions',
      '## Assessment directions\n\nShow your knowledge, understanding and application. Work independently. Use each question’s assumptions. Enter numerical answers without currency signs or thousands separators. ' +
        (isFirst ? 'Complete all three tiers.' : 'You have two attempts for the numerical check.'),
    );
    write(
      'assessment',
      '## Apply your knowledge\n\nSubmit the required checks. Complete the separate case in the workbook. Your teacher reviews your formulas and explanations.' + costingNote,
    );
    if (isFirst) {
      for (const activity of activities) {
        const props = { ...activity.props };
        delete props.applicationProblems;
        if (props.tier === 'application')
          props.description = 'Complete the procedural questions. Show the model in the workbook below.';
        activity.props = props;
      }
    } else attach('assessment', quiz('mastery', unitAssessments[unit]));
    attach(
      'assessment',
      workbookActivity(
        slug + (isFirst ? '-application-evidence' : '-model-proof'),
        'Unit ' + unit + ' application',
        task,
      ),
    );
    write(
      'review',
      '## Review your work\n\nVerify a result with a second method. Explain how a change to the data affects your conclusion.',
    );
  } else if (lessonType === 'capstone') {
    const task = index === 13 ? capstone : [...earlyCapstone, ...lateCapstone][index - 1];
    attach('checkpoint', workbookActivity(slug + '-project-evidence', index === 13 ? 'Investor plan' : lesson.title, task));
    if (index === 13) {
      attach('reflection', workbookActivity('capstone-presentation-record', 'Live pitch and final reflection', presentationRecord));
    }
  } else {
    const task = projectTask(unit, index);
    const stage = [
      'Prepare the first model.',
      'Revise the model after peer review.',
      'Defend the recommendation.',
    ][index - 8];
    description = stage + ' Use the assigned ' + lesson.unitTitle + ' dataset in the app.';
    learningObjectives = [
      stage,
      'Verify the model with a separate calculation.',
      'Explain your contribution and cite the cells that support your decision.',
    ];
    write(
      'brief',
      '## Project brief\n\n' +
        description +
        (unit >= 2
          ? ' Use the sheets in the assigned project workbook.'
          : ' Keep the same product structure as Lesson 7.') +
        (unit === 3 && index === 8
          ? ' Equipment purchases use investing cash. Borrowing brings in financing cash. Subtract expenses paid from collections. Show a net cash outflow as a negative amount.'
          : '') +
        ' Agree on the group recommendation. Each student must submit a workbook and identify their own contribution.',
    );
    phases[1].title = 'Plan the work';
    phases[2].title = 'Workbook and evidence';
    const previous = index > 8
      ? '[Open your previous workbook and check for teacher feedback](' +
        studentLessonPhasePath(`unit-${unit}-lesson-${index - 1}`, 3) + ') (new tab).\n\n'
      : '';
    write(
      'workshop',
      '## Plan the work\n\n' + previous +
        (index === 8
          ? 'Choose a role. Name the inputs you need. Agree on one calculation that a peer will check.'
          : index === 9
            ? 'Choose a peer comment to address. Predict how the change will affect one result.'
            : 'Agree on a recommendation. Choose two results to support it. Decide who will explain each result.'),
    );
    const demonstration = unit === 8
      ? 'Write the script on the Pitch sheet. Plan a demonstration of 90 to 120 seconds.'
      : 'Prepare a 60-second script for an investor-ready presentation.';
    const work = index === 8
      ? 'Identify each source amount. Build the formulas. Ask a peer to verify one result.' +
        (unit >= 7 ? ' Record a peer suggestion and your first revision in ' +
          (unit === 7 ? 'the Revision record.' : 'the Pitch sheet.') : '')
      : index === 9
        ? 'Select **Test a change**. Change one input. Check the result. Select **Restore workbook**. Revise your formula and record both results. ' + demonstration
        : 'Give the public presentation. ' + (unit === 8 ? 'Demonstrate the model in 90 to 120 seconds. ' : '') +
          'Cite two model outputs. Be ready to answer at least one audience or teacher question.';
    const evidence = task.sheets
      ? (unit >= 4 && unit <= 6 ? 'Enter your explanation in the last row of **' + task.sheets.at(-2)!.name + '**. ' : '') +
        'Open **ReviewNotes** to record your project evidence.'
      : 'Record your project evidence below the model.';
    write('checkpoint', [
      '## Project evidence',
      index === 8 ? 'Open the workbook below.' :
        previous + 'Check the formulas and notes from your last submission. If a draft exists for this stage, it opens first. Complete any missing work.',
      work,
      evidence + ' Check the assigned data and each formula. Submit your own workbook for teacher review.' + costingNote,
    ].join('\n\n'));
    attach('checkpoint', workbookActivity(slug + '-project-evidence', lesson.title, task));
    write(
      'reflection',
      '## Review the evidence\n\nDiscuss with your team. What did you check yourself? Which result would change your recommendation?',
    );
  }
  return {
    ...lesson,
    description,
    learningObjectives,
    version: { ...lesson.version, description },
    phases,
    activities,
  };
}

/**
 * Builds the complete published curriculum manifest from authored and generated lessons.
 * @returns The manifest with all lessons sorted by unit and order index
 */
export function buildPublishedCurriculumManifest(unitNumber?: number): PublishedCurriculumManifest {
  const unitOneVersions = [BM2_ACCOUNTING_EQUATION_EVENT_LESSON_VERSION, 2, 2, 4, 3, 3, 4, 3, 3, 3, 4];
  const plans = UNIT_PLANS.filter(plan => unitNumber === undefined || plan.unitNumber === unitNumber);
  const authoredPlanByUnit = buildAuthoredLessonMap();
  const lessons: PublishedCurriculumLesson[] = [];

  for (const rawLesson of AUTHORED_UNIT_1_LESSONS) {
    if (unitNumber !== undefined && rawLesson.lesson.unitNumber !== unitNumber) continue;
    const plan = authoredPlanByUnit.get(rawLesson.lesson.unitNumber);
    if (!plan) {
      throw new Error(`Missing unit plan for Unit ${rawLesson.lesson.unitNumber}`);
    }
    lessons.push(validatePublishedCurriculumLesson(normalizeAuthoredLesson(rawLesson, plan)));
  }

  for (const plan of plans.filter((unit) => AUTHORED_WAVE1_UNIT_NUMBERS.has(unit.unitNumber))) {
    lessons.push(
      ...buildWave1AuthoredLessons(plan).map((lesson) => validatePublishedCurriculumLesson(lesson)),
    );
  }

  for (const plan of plans.filter((unit) => AUTHORED_WAVE2_UNIT_NUMBERS.has(unit.unitNumber))) {
    lessons.push(
      ...buildWave2AuthoredLessons(plan).map((lesson) => validatePublishedCurriculumLesson(lesson)),
    );
  }

  for (const plan of plans.filter(
    (unit) =>
      unit.unitNumber !== 1 &&
      !AUTHORED_WAVE1_UNIT_NUMBERS.has(unit.unitNumber) &&
      !AUTHORED_WAVE2_UNIT_NUMBERS.has(unit.unitNumber),
  )) {
    for (let orderIndex = 1; orderIndex <= 11; orderIndex += 1) {
      lessons.push(validatePublishedCurriculumLesson(buildGeneratedLesson(plan, orderIndex)));
    }
  }

  if (unitNumber === undefined || unitNumber === 9) capstoneWeeks.forEach((_, i) => {
    lessons.push(validatePublishedCurriculumLesson(buildCapstoneLesson(i + 1)));
  });

  const published = sortLessons(
    lessons.map((lesson) =>
      validatePublishedCurriculumLesson(
        addReviewedInstruction({
          ...lesson,
          version: {
            ...lesson.version,
            version: lesson.unitNumber === 1
              ? unitOneVersions[lesson.orderIndex - 1]
              : lesson.lessonType === 'capstone'
                ? lesson.version.version
                : lesson.lessonType === 'project_sprint' ? 4 : 3,
          },
        }),
      ),
    ),
  );
  for (const unit of [...UNIT_PLANS, CAPSTONE_PLAN]) {
    const group = published.filter((lesson) => lesson.unitNumber === unit.unitNumber);
    const blocks = unit.unitNumber === 9 ? group.map((lesson) => [lesson]) : [group.slice(0, 7), group.slice(7)];
    const weeks = blocks.map((block, i) => ({
      weekNumber: i + 1,
      title:
        unit.unitNumber === 9 ? block[0].title : i === 0 ? 'Instruction and practice' : 'Project and assessment',
      description: unit.unitNumber===9 ? block[0].description : i === 0 ? unit.summary : unit.projectDeliverable,
      days: block.map((lesson) => ({
        day: lesson.orderIndex,
        focus: lesson.title,
        activities: lesson.learningObjectives,
        resources: lesson.activities.map((item) => item.displayName),
      })),
    }));
    let unitMinutes = 0;
    for (const lesson of group) {
      lesson.metadata.unitContent!.learningSequence.weeks = weeks;
      lesson.metadata.duration = lesson.phases.reduce((sum, phase) => sum + phase.estimatedMinutes, 0);
      unitMinutes += lesson.metadata.duration;
    }
    // The unit headers read durationLabel from the selected lesson.
    for (const lesson of group) {
      lesson.metadata.durationLabel = unit.unitNumber === 9 ? '13 weeks' : '11 days · ' + unitMinutes + ' minutes';
    }
  }
  return { instructionalUnitCount: UNIT_PLANS.length, capstoneLessonCount: capstoneWeeks.length, lessons: published };
}

/**
 * Builds and returns the published curriculum manifest as a seed plan.
 * @returns The published curriculum manifest
 */
export function buildPublishedCurriculumSeedPlan(unitNumber?: number) {
  return buildPublishedCurriculumManifest(unitNumber);
}
