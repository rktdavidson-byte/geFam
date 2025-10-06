

export enum AccountType {
  BANK = 'Bancaire',
  MOBILE_MONEY = 'Mobile Money',
  VIRTUAL_BANK = 'Banque Virtuelle',
  CASH = 'Espèces',
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  institution?: string;
  balance: number;
}

export enum TransactionType {
  EXPENSE = 'Dépense',
  INCOME = 'Revenu',
}

export enum ExpensePriority {
  URGENT = 'Urgente',
  HIGH = 'Prioritaire',
  MEDIUM = 'Nécessaire',
  LOW = 'Non Essentiel',
}

export enum ExpenseNature {
  ACTIVE = 'Active', // Investment, tools, etc.
  PASSIVE = 'Passive', // Consumption, leisure, etc.
}

export enum ExpenseKind {
  FIXED = 'Fixe',
  REGULAR = 'Régulière',
  OCCASIONAL = 'Occasionnelle',
}

export interface TransactionTransportDetails {
  departureLocation: string;
  arrivalLocation: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
}

export interface FixedExpenseTransportDetails {
  departureLocation?: string;
  arrivalLocation?: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  category: string;
  subCategory?: string;
  description: string;
  date: string;
  priority?: ExpensePriority;
  nature?: ExpenseNature;
  isObligatory?: boolean;
  transportDetails?: TransactionTransportDetails;
  kind?: ExpenseKind;
}

// --- Scheduled Transactions ---
export enum ScheduledTransactionStatus {
  PENDING = 'En attente',
  EXECUTED = 'Exécutée',
  CANCELLED = 'Annulée',
}

export interface ScheduledTransaction {
  id: string;
  accountId: string;
  amount: number;
  category: string;
  subCategory?: string;
  description: string;
  executionDate: string; 
  status: ScheduledTransactionStatus;
  type: TransactionType.EXPENSE;
  priority?: ExpensePriority;
  nature?: ExpenseNature;
  isObligatory?: boolean;
  kind?: ExpenseKind;
}


// --- Projects ---
export enum ProjectStatus {
  IDEA = 'Idée',
  PLANNED = 'Planifié',
  IN_PROGRESS = 'En cours',
  PAUSED = 'En pause',
  COMPLETED = 'Terminé',
}

export enum ProjectPriority {
  LOW = 'Basse',
  MEDIUM = 'Moyenne',
  HIGH = 'Haute',
}

export enum FundingMode {
  REGULAR = 'Cotisation régulière',
  PROJECTED = 'Revenu projeté',
  FREE = 'Épargne libre',
  NONE = 'Pas de financement',
}

export enum ContributionSource {
  SAVINGS = 'Économie personnelle',
  SALES = 'Vente',
  SALARY = 'Salaire',
  LOAN = 'Prêt',
}

export enum ProgressCalculationMode {
  MANUAL = 'manual', // User sets percentage directly
  UNWEIGHTED_TASKS = 'unweighted_tasks', // Based on number of tasks completed
  WEIGHTED_TASKS = 'weighted_tasks', // Based on weighted tasks completed
  FINANCIAL = 'financial', // Based on financial contributions
}


export interface BudgetItem {
  id: string;
  name: string;
  amount: number;
}

export interface Contribution {
  id: string;
  amount: number;
  date: string;
  source: ContributionSource;
}

export enum ProjectTaskStatus {
  TODO = 'À faire',
  IN_PROGRESS = 'En cours',
  DONE = 'Terminé',
}

export interface ProjectTask {
  id: string;
  name: string;
  status: ProjectTaskStatus;
  weight?: number; // Percentage weight for progress
  budget?: number; // Budget for this specific task
  actualCost?: number;
}

export interface Project {
  id: string;
  name: string;
  category: string;
  subCategory?: string;
  priority: ProjectPriority;
  budgetItems: BudgetItem[];
  startDate: string;
  deadline: string;
  fundingMode: FundingMode;
  contributions: Contribution[];
  tasks: ProjectTask[];
  status: ProjectStatus;
  completionDate?: string;
  progressCalculationMode: ProgressCalculationMode;
  manualProgress?: number;
  sellingPrice?: number;
  // Calculated fields for easier access, but true source is from budgetItems/contributions
  targetAmount: number;
  currentAmount: number;
}

// --- Debts & Loans ---
export enum DebtType {
  DEBT = 'Je dois', // I owe money
  CREDIT = 'On me doit', // I am owed money
}

export enum DebtStatus {
  IN_PROGRESS = 'En cours',
  LATE = 'En retard',
  PAID = 'Remboursé',
}

export interface Debt {
    id: string;
    type: DebtType;
    amount: number;
    contact: string;
    dueDate: string;
    status: DebtStatus;
    interestRate?: number;
}

export interface Loan {
    id: string;
    name: string;
    institution: string;
    totalAmount: number;
    amountPaid: number;
    nextDueDate: string;
    startDate: string;
    endDate: string;
    monthlyPayment: number;
    interestRate: number;
}

// --- Health ---
export enum Gender {
  MALE = 'Homme',
  FEMALE = 'Femme',
}

export enum HealthGoal {
  LOSE = 'Perdre du poids',
  MAINTAIN = 'Maintenir le poids',
  GAIN = 'Prendre de la masse',
}

export interface HealthProfile {
  gender: Gender;
  age: number;
  height: number; // in cm
  weight: number; // in kg
  goal: HealthGoal;
  bodyFat?: number; // in %
  muscleMass?: number; // in kg
  visceralFat?: number; // level 1-59
}

export interface WeightEntry {
  id: string;
  date: string;
  weight: number;
}

export enum MealType {
  BREAKFAST = 'Petit-déjeuner',
  MORNING_SNACK = 'Collation matin',
  LUNCH = 'Déjeuner',
  AFTERNOON_SNACK = 'Collation après-midi',
  DINNER = 'Dîner',
  EVENING_SNACK = 'Collation avant-dormir',
  FRUIT = 'Fruit',
}

export interface MealEntry {
  id: string;
  date: string;
  name: string;
  quantity: number;
  unit: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  lipids?: number;
  type: MealType;
}

export enum ActivityIntensity {
    LOW = 'Faible',
    MEDIUM = 'Moyenne',
    HIGH = 'Forte',
}

export interface ActivityEntry {
    id: string;
    date: string;
    name: string;
    duration: number; // in minutes
    intensity?: ActivityIntensity;
    caloriesBurned: number;
}

export interface WaterEntry {
  id: string;
  date: string;
  amount: number; // in ml
}

export interface BloodPressureEntry {
  id: string;
  date: string;
  systolic: number;
  diastolic: number;
}

export interface GlucoseEntry {
  id: string;
  date: string;
  level: number; // in mg/dL
}


// --- App Settings ---
export enum HealthLabel {
  RECOMMENDED = 'Recommandé',
  MODERATE = 'À consommer avec modération',
  LIMIT = 'À limiter',
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  lipids: number;
  fiber?: number;
  vitamins?: string;
  minerals?: string;
  notes?: string;
  healthLabel: HealthLabel;
  unit: string;
}

export interface ActivityInfo {
    id: string;
    name: string;
    caloriesPerHour: number; // Average for a 70kg person
    isRange?: boolean;
}

export interface WorkoutGuideData {
    muscleGroups: { [group: string]: string };
    programs: {
        'Prise de muscle rapide': { [day: string]: string };
        'Débutant (3 jours)': { [day: string]: string };
    };
}


export interface SubCategory {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  subCategories: SubCategory[];
}

export interface RecurringExpense {
  id: string;
  name: string;
  dayOfMonth: number;
  isEnabled: boolean;
  amount?: number;
  childName?: string;
  priority?: ExpensePriority;
}

export interface RecurringExpenseGroup {
    id: string;
    category: string;
    icon: string;
    color: string;
    expenses?: RecurringExpense[];
    subGroups?: {
        id: string;
        name: string;
        expenses: RecurringExpense[];
    }[];
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  category: string;
  subCategory?: string;
  priority: ExpensePriority;
  isEnabled: boolean;
  dayOfMonth: number;
  remindersEnabled?: boolean;
  linkedTo?: 'user_job' | 'partner_job';
  transportDetails?: FixedExpenseTransportDetails;
}

export interface FixedIncome {
  id: string;
  name: string;
  amount: number;
  category: string;
  subCategory?: string;
}

export interface EmploymentStatus {
  isEmployed: boolean;
  monthlyIncome: number;
}

export interface IncomeSource {
  id: string;
  name: string;
  amount: number;
  isEnabled: boolean;
}

export interface AppSettings {
  localBanks: string[];
  mobileMoney: string[];
  virtualBanks: string[];
  foodDatabase: FoodItem[];
  activityDatabase: ActivityInfo[];
  workoutGuide: WorkoutGuideData;
  expenseCategories: Category[];
  incomeCategories: Category[];
  projectCategories: Category[];
  recurringExpenseGroups: RecurringExpenseGroup[];
  fixedExpenses: FixedExpense[];
  fixedIncomes: FixedIncome[];
  incomeSources: IncomeSource[];
  budgetGoals: { [categoryId: string]: number };
  userStatus: EmploymentStatus;
  partnerStatus: EmploymentStatus;
  quickTransferAmounts: number[];
}

// --- App Navigation ---
export type ActivePage = 'dashboard' | 'transfers' | 'projects' | 'financial-health' | 'health' | 'settings';


// --- Notifications ---
export enum NotificationUrgency {
  INFO = 'Info',
  WARNING = 'Avertissement',
  CRITICAL = 'Critique',
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  urgency: NotificationUrgency;
  link?: {
    page: ActivePage;
  };
}

// --- Search ---
export type SearchableItem = Transaction | Project | Debt | Loan;
export type SearchResultType = 'Transaction' | 'Project' | 'Debt' | 'Loan';

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  details: string;
  date: string; 
  score: number;
  originalItem: SearchableItem;
}


export interface RinVoData {
  accounts: Account[];
  transactions: Transaction[];
  projects: Project[];
  debts: Debt[];
  loans: Loan[];
  scheduledTransactions: ScheduledTransaction[];
  healthProfile: HealthProfile;
  weightEntries: WeightEntry[];
  mealEntries: MealEntry[];
  activityEntries: ActivityEntry[];
  waterEntries: WaterEntry[];
  bloodPressureEntries: BloodPressureEntry[];
  glucoseEntries: GlucoseEntry[];
  settings: AppSettings;
}