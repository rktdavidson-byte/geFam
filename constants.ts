

import { Account, Project, Transaction, AccountType, TransactionType, ProjectPriority, FundingMode, ContributionSource, Gender, HealthProfile, WeightEntry, MealEntry, ActivityEntry, MealType, ActivityIntensity, Debt, DebtType, DebtStatus, Loan, AppSettings, ExpensePriority, ExpenseNature, WaterEntry, Category, RecurringExpenseGroup, FixedExpense, IncomeSource, ProjectTaskStatus, FixedIncome, HealthGoal, BloodPressureEntry, GlucoseEntry, HealthLabel, FoodItem, ActivityInfo, WorkoutGuideData, ProjectStatus, ProgressCalculationMode, ExpenseKind, ScheduledTransaction } from './types';

export const MOCK_ACCOUNTS: Account[] = [
  { id: 'acc1', name: 'Compte Courant BNI', type: AccountType.BANK, institution: 'BNI Madagascar', balance: 1850000 },
  { id: 'acc2', name: 'MVola', type: AccountType.MOBILE_MONEY, institution: 'Telma', balance: 420000 },
  { id: 'acc3', name: 'Orange Money', type: AccountType.MOBILE_MONEY, institution: 'Orange', balance: 210000 },
  { id: 'acc4', name: 'Espèces Portefeuille', type: AccountType.CASH, balance: 95000 },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
    { id: 't1', accountId: 'acc2', type: TransactionType.EXPENSE, amount: 32000, category: 'Alimentation', subCategory: 'Supermarché', description: 'Courses hebdomadaires', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.HIGH, nature: ExpenseNature.PASSIVE, isObligatory: true, kind: ExpenseKind.REGULAR },
    { id: 't2', accountId: 'acc3', type: TransactionType.EXPENSE, amount: 15000, category: 'Transport', subCategory: 'Trajet Boulot', description: 'Essence scooter', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.MEDIUM, nature: ExpenseNature.PASSIVE, isObligatory: true, kind: ExpenseKind.REGULAR },
    { id: 't3', accountId: 'acc1', type: TransactionType.INCOME, amount: 1200000, category: 'Salaire', description: 'Salaire mensuel', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 't4', accountId: 'acc4', type: TransactionType.EXPENSE, amount: 18000, category: 'Loisirs', subCategory: 'Restaurant', description: 'Déjeuner avec collègues', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.LOW, nature: ExpenseNature.PASSIVE, kind: ExpenseKind.OCCASIONAL },
    { id: 't5', accountId: 'acc1', type: TransactionType.EXPENSE, amount: 200000, category: 'Logement', subCategory: 'Loyer', description: 'Loyer mensuel', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.URGENT, nature: ExpenseNature.PASSIVE, isObligatory: true, kind: ExpenseKind.FIXED },
    { id: 't6', accountId: 'acc2', type: TransactionType.EXPENSE, amount: 45000, category: 'Factures', subCategory: 'Internet & Mobile', description: 'Abonnement Telma', date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.HIGH, nature: ExpenseNature.PASSIVE, isObligatory: true, kind: ExpenseKind.FIXED },
    { id: 't7', accountId: 'acc1', type: TransactionType.EXPENSE, amount: 500000, category: 'Projets', subCategory: 'Nouveau Laptop Pro', description: 'Contribution projet Laptop', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.HIGH, nature: ExpenseNature.ACTIVE, isObligatory: false, kind: ExpenseKind.OCCASIONAL },
    { id: 't8', accountId: 'acc3', type: TransactionType.INCOME, amount: 150000, category: 'Freelance', description: 'Mission design logo', date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 't9', accountId: 'acc2', type: TransactionType.EXPENSE, amount: 25000, category: 'Santé', subCategory: 'Pharmacie', description: 'Médicaments', date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.HIGH, nature: ExpenseNature.PASSIVE, isObligatory: false, kind: ExpenseKind.OCCASIONAL },
    { id: 't10', accountId: 'acc4', type: TransactionType.EXPENSE, amount: 8000, category: 'Loisirs', subCategory: 'Sorties', description: 'Café', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), priority: ExpensePriority.LOW, nature: ExpenseNature.PASSIVE, isObligatory: false, kind: ExpenseKind.OCCASIONAL },
].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const MOCK_SCHEDULED_TRANSACTIONS: ScheduledTransaction[] = [];

export const MOCK_PROJECTS: Project[] = [
  { 
    id: 'proj1', 
    name: 'Nouveau Laptop Pro', 
    category: 'Projet Productif (Investissement / Revenus)',
    subCategory: 'Technologie & Numérique',
    priority: ProjectPriority.HIGH,
    status: ProjectStatus.IN_PROGRESS,
    progressCalculationMode: ProgressCalculationMode.FINANCIAL,
    manualProgress: 0,
    budgetItems: [{id: 'bi1', name: 'Macbook Pro M3', amount: 4000000}],
    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), 
    fundingMode: FundingMode.REGULAR,
    contributions: [
      {id: 'c1', amount: 3300000, date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), source: ContributionSource.SALARY},
      {id: 'c2', amount: 500000, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), source: ContributionSource.SAVINGS},
    ],
    tasks: [
      { id: 't1-1', name: 'Rechercher les modèles disponibles', status: ProjectTaskStatus.DONE, actualCost: 15000 },
      { id: 't1-2', name: 'Comparer les prix', status: ProjectTaskStatus.DONE, actualCost: 0 },
      { id: 't1-3', name: 'Finaliser l\'épargne', status: ProjectTaskStatus.IN_PROGRESS },
      { id: 't1-4', name: 'Acheter le laptop', status: ProjectTaskStatus.TODO, actualCost: 3800000 },
    ],
    sellingPrice: 4500000,
    targetAmount: 4000000, 
    currentAmount: 3800000 
  },
  { 
    id: 'proj2', 
    name: 'Fonds d\'urgence', 
    category: 'Projet Personnel (Privé / Vie quotidienne)',
    subCategory: 'Sécurité',
    priority: ProjectPriority.HIGH,
    status: ProjectStatus.IN_PROGRESS,
    progressCalculationMode: ProgressCalculationMode.FINANCIAL,
    manualProgress: 0,
    budgetItems: [{id: 'bi2', name: 'Épargne de précaution (3 mois)', amount: 2000000}],
    startDate: new Date(new Date().setFullYear(new Date().getFullYear() - 1)).toISOString(),
    deadline: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    fundingMode: FundingMode.FREE,
    contributions: [
        {id: 'c3', amount: 800000, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), source: ContributionSource.SAVINGS},
    ],
    tasks: [
        { id: 't2-1', name: 'Définir le montant cible', status: ProjectTaskStatus.DONE },
        { id: 't2-2', name: 'Mettre en place un virement automatique', status: ProjectTaskStatus.TODO },
    ],
    targetAmount: 2000000, 
    currentAmount: 800000 
  },
  { 
    id: 'proj3', 
    name: 'Vacances Nosy Be',
    category: 'Projet Personnel (Privé / Vie quotidienne)',
    subCategory: 'Voyage & Loisirs',
    priority: ProjectPriority.MEDIUM,
    status: ProjectStatus.PLANNED,
    progressCalculationMode: ProgressCalculationMode.UNWEIGHTED_TASKS,
    budgetItems: [],
    startDate: new Date().toISOString(),
    deadline: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
    fundingMode: FundingMode.REGULAR,
    contributions: [],
    tasks: [
        { id: 't3-1', name: 'Réserver les billets d\'avion', status: ProjectTaskStatus.TODO, budget: 800000, actualCost: 0 },
        { id: 't3-2', name: 'Réserver l\'hôtel', status: ProjectTaskStatus.TODO, budget: 500000, actualCost: 0 },
        { id: 't3-3', name: 'Planifier les activités', status: ProjectTaskStatus.TODO, budget: 200000, actualCost: 0 },
    ],
    targetAmount: 1500000, 
    currentAmount: 0
  },
  { 
    id: 'proj4', 
    name: 'Lancer une boutique en ligne', 
    category: 'Projet Productif (Investissement / Revenus)',
    subCategory: 'Commerce & Services',
    priority: ProjectPriority.MEDIUM,
    status: ProjectStatus.IDEA,
    progressCalculationMode: ProgressCalculationMode.MANUAL,
    sellingPrice: 12000000,
    budgetItems: [],
    startDate: new Date().toISOString(),
    deadline: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    fundingMode: FundingMode.NONE,
    contributions: [],
    tasks: [
        { id: 't4-1', name: 'Brainstorming de produits', status: ProjectTaskStatus.TODO, actualCost: 50000 },
        { id: 't4-2', name: 'Étude de marché', status: ProjectTaskStatus.TODO, actualCost: 150000 },
    ],
    targetAmount: 0, 
    currentAmount: 0 
  },
];

export const MOCK_DEBTS: Debt[] = [
    { id: 'd1', type: DebtType.CREDIT, amount: 75000, contact: 'Client B', dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(), status: DebtStatus.IN_PROGRESS },
    { id: 'd2', type: DebtType.DEBT, amount: 200000, contact: 'Cousin Jean', dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), status: DebtStatus.LATE },
];

export const MOCK_LOANS: Loan[] = [
    { 
      id: 'l1', 
      name: 'Crédit Moto', 
      institution: 'BNI Madagascar', 
      totalAmount: 3000000, 
      amountPaid: 1400000, 
      nextDueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), 
      monthlyPayment: 200000, 
      interestRate: 12,
      startDate: new Date(new Date().setFullYear(new Date().getFullYear() - 1)).toISOString(),
      endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1, new Date().getMonth() + 4)).toISOString(),
    },
];

export const ALL_EXPENSE_PRIORITIES = Object.values(ExpensePriority);
export const ALL_EXPENSE_NATURES = Object.values(ExpenseNature);

// --- Health Mocks ---
export const MOCK_HEALTH_PROFILE: HealthProfile = {
  gender: Gender.MALE,
  age: 30,
  height: 175,
  weight: 74.5,
  goal: HealthGoal.MAINTAIN,
  bodyFat: 18.5,
  muscleMass: 58.2,
  visceralFat: 9,
};

export const MOCK_WEIGHT_ENTRIES: WeightEntry[] = [
  {id: 'w1', date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), weight: 78},
  {id: 'w2', date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(), weight: 76.5},
  {id: 'w3', date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), weight: 76},
  {id: 'w4', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), weight: 75.2},
  {id: 'w5', date: new Date().toISOString(), weight: 74.5},
];

export const MOCK_MEAL_ENTRIES: MealEntry[] = [
    {id: 'm1', date: new Date().toISOString(), name: 'Salade composée', quantity: 1, unit: 'assiette', calories: 550, protein: 35, carbs: 40, lipids: 25, type: MealType.LUNCH},
    {id: 'm2', date: new Date().toISOString(), name: 'Pomme', quantity: 1, unit: 'unité', calories: 95, protein: 0.5, carbs: 25, lipids: 0.3, type: MealType.FRUIT},
    {id: 'm3', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), name: 'Vary @ anana sy kitoza', quantity: 1, unit: 'bol', calories: 650, protein: 25, carbs: 80, lipids: 22, type: MealType.DINNER},
];

export const MOCK_ACTIVITY_ENTRIES: ActivityEntry[] = [
    {id: 'a1', date: new Date().toISOString(), name: 'Marche rapide', duration: 45, intensity: ActivityIntensity.MEDIUM, caloriesBurned: 300},
    {id: 'a2', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), name: 'Football', duration: 60, intensity: ActivityIntensity.HIGH, caloriesBurned: 600},
];

export const MOCK_WATER_ENTRIES: WaterEntry[] = [
    { id: 'water1', date: new Date().toISOString(), amount: 500 },
    { id: 'water2', date: new Date().toISOString(), amount: 500 },
    { id: 'water3', date: new Date().toISOString(), amount: 250 },
];

export const MOCK_BLOOD_PRESSURE_ENTRIES: BloodPressureEntry[] = [
    { id: 'bp1', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), systolic: 125, diastolic: 82 },
    { id: 'bp2', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), systolic: 122, diastolic: 80 },
];

export const MOCK_GLUCOSE_ENTRIES: GlucoseEntry[] = [
    { id: 'gl1', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), level: 95 },
    { id: 'gl2', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), level: 98 },
];

const INITIAL_EXPENSE_CATEGORIES: Category[] = [
    {id: 'exp-cat-1', name: 'Alimentation', subCategories: [{id: 'exp-sub-1', name: 'Supermarché'}, {id: 'exp-sub-2', name: 'Restaurant'}, {id: 'exp-sub-3', name: 'Fast-food'}]},
    {id: 'exp-cat-2', name: 'Transport', subCategories: [{id: 'exp-sub-4', name: 'Trajet Boulot'}, {id: 'exp-sub-5', name: 'Trajet École'}, {id: 'exp-sub-17', name: 'Voyage'}, {id: 'exp-sub-18', name: 'Trajet Marché'}]},
    {id: 'exp-cat-3', name: 'Logement', subCategories: [{id: 'exp-sub-7', name: 'Loyer'}, {id: 'exp-sub-8', name: 'Réparations'}]},
    {id: 'exp-cat-4', name: 'Factures', subCategories: [{id: 'exp-sub-9', name: 'Électricité'}, {id: 'exp-sub-10', name: 'Eau'}, {id: 'exp-sub-11', name: 'Internet & Mobile'}]},
    {id: 'exp-cat-5', name: 'Loisirs', subCategories: [{id: 'exp-sub-12', name: 'Sorties'}, {id: 'exp-sub-13', name: 'Cinéma'}, {id: 'exp-sub-14', name: 'Sport'}]},
    {id: 'exp-cat-6', name: 'Santé', subCategories: [{id: 'exp-sub-15', name: 'Pharmacie'}, {id: 'exp-sub-16', name: 'Médecin'}]},
    {id: 'exp-cat-7', name: 'Projets', subCategories: []},
    {id: 'exp-cat-9', name: 'Dettes & Emprunts', subCategories: [{id: 'exp-sub-19', name: 'Échéance Bancaire'}, {id: 'exp-sub-20', name: 'Remboursement Dette'}]},
    {id: 'exp-cat-10', name: 'Virement', subCategories: []},
    {id: 'exp-cat-8', name: 'Autre', subCategories: []},
];

const INITIAL_INCOME_CATEGORIES: Category[] = [
    {id: 'inc-cat-1', name: 'Salaire', subCategories: []},
    {id: 'inc-cat-2', name: 'Freelance', subCategories: [
        {id: 'inc-sub-1', name: 'Maquette 360'},
        {id: 'inc-sub-2', name: 'Perspective exterieur'},
        {id: 'inc-sub-3', name: 'Perspective interieure'},
        {id: 'inc-sub-4', name: 'Axonometrie'},
        {id: 'inc-sub-5', name: 'Visite virtuelle'},
        {id: 'inc-sub-6', name: 'VR'},
        {id: 'inc-sub-7', name: 'Modelisation simplement'},
    ]},
    {id: 'inc-cat-3', name: 'Vente', subCategories: [
        {id: 'inc-sub-8', name: 'Deco'},
        {id: 'inc-sub-9', name: 'Materiel informatique'},
        {id: 'inc-sub-10', name: 'Pieces auto'},
        {id: 'inc-sub-11', name: 'Divers'},
    ]},
    {id: 'inc-cat-4', name: 'Commission importation', subCategories: []},
    {id: 'inc-cat-6', name: 'Virement', subCategories: []},
    {id: 'inc-cat-5', name: 'Autre', subCategories: []},
];

const INITIAL_PROJECT_CATEGORIES: Category[] = [
    {
        id: 'proj-cat-1', name: 'Projet Productif (Investissement / Revenus)', subCategories: [
            { id: 'proj-sub-1', name: 'Commerce & Services' },
            { id: 'proj-sub-2', name: 'Artisanat & Fabrication' },
            { id: 'proj-sub-3', name: 'Agriculture & Élevage' },
            { id: 'proj-sub-4', name: 'Technologie & Numérique' },
            { id: 'proj-sub-5', name: 'Transport & Logistique' },
            { id: 'proj-sub-6', name: 'Investissements Financiers' },
        ]
    },
    {
        id: 'proj-cat-2', name: 'Projet Personnel (Privé / Vie quotidienne)', subCategories: [
            { id: 'proj-sub-7', name: 'Immobilier' },
            { id: 'proj-sub-8', name: 'Véhicules' },
            { id: 'proj-sub-9', name: 'Aménagement & Bricolage' },
            { id: 'proj-sub-10', name: 'Éducation & Formation' },
            { id: 'proj-sub-11', name: 'Santé & Bien-être' },
            { id: 'proj-sub-12', name: 'Voyage & Loisirs' },
            { id: 'proj-sub-13', name: 'Création' },
            { id: 'proj-sub-14', name: 'Sécurité' },
        ]
    },
    {
        id: 'proj-cat-3', name: 'Autres Projets (Collectifs / Créatifs / Spéciaux)', subCategories: [
            { id: 'proj-sub-15', name: 'Prototype & Innovation' },
            { id: 'proj-sub-16', name: 'Associatif & Communautaire' },
            { id: 'proj-sub-17', name: 'Événementiel' },
            { id: 'proj-sub-18', name: 'Culture & Art' },
            { id: 'proj-sub-19', name: 'Divers' },
        ]
    }
];

const INITIAL_RECURRING_EXPENSE_GROUPS: RecurringExpenseGroup[] = [
    {
      id: 'rec-group-1', category: 'Logement', icon: 'HousingIcon', color: 'blue',
      expenses: [
        { id: 'rec-exp-1', name: 'Loyer', dayOfMonth: 5, isEnabled: true, amount: 500000, priority: ExpensePriority.URGENT },
        { id: 'rec-exp-6', name: 'Eau & Électricité', dayOfMonth: 20, isEnabled: false, priority: ExpensePriority.HIGH },
      ]
    },
    {
      id: 'rec-group-2', category: 'Enfants', icon: 'UserIcon', color: 'purple',
      expenses: [
        { id: 'rec-exp-2', name: 'Écolage Enfant 1', dayOfMonth: 10, isEnabled: true, childName: '', priority: ExpensePriority.URGENT },
        { id: 'rec-exp-7', name: 'Écolage Enfant 2', dayOfMonth: 10, isEnabled: false, childName: '', priority: ExpensePriority.URGENT },
        { id: 'rec-exp-8', name: 'Écolage Enfant 3', dayOfMonth: 10, isEnabled: false, childName: '', priority: ExpensePriority.URGENT },
      ]
    },
    {
      id: 'rec-group-3', category: 'Abonnements', icon: 'TagIcon', color: 'emerald',
      expenses: [
        { id: 'rec-exp-3', name: 'Abonnement Internet', dayOfMonth: 15, isEnabled: true, amount: 45000, priority: ExpensePriority.HIGH },
        { id: 'rec-exp-4', name: 'Abonnement Sport', dayOfMonth: 1, isEnabled: true, amount: 50000, priority: ExpensePriority.LOW },
      ]
    },
    {
      id: 'rec-group-4', category: 'Transport', icon: 'TransportIcon', color: 'orange',
      expenses: [
          { id: 'rec-exp-moto-1', name: 'Assurance', dayOfMonth: 5, isEnabled: false, priority: ExpensePriority.HIGH },
          { id: 'rec-exp-moto-2', name: 'Patente', dayOfMonth: 1, isEnabled: false, priority: ExpensePriority.MEDIUM },
          { id: 'rec-exp-moto-4', name: 'Carburant Mensuel', dayOfMonth: 1, isEnabled: false, priority: ExpensePriority.HIGH },
        ]
    },
    {
      id: 'rec-group-5', category: 'Échéances', icon: 'BankIcon', color: 'red',
      expenses: [
        { id: 'rec-exp-10', name: 'Échéance Bancaire', dayOfMonth: 28, isEnabled: false, priority: ExpensePriority.URGENT },
        { id: 'rec-exp-11', name: 'Remboursement Dette', dayOfMonth: 15, isEnabled: false, priority: ExpensePriority.URGENT },
      ]
    }
];

export const FIXED_EXPENSE_CATEGORY_CONFIG = [
    { id: 'boulot', name: 'Dépenses Boulot', icon: 'BriefcaseIcon' },
    { id: 'logement', name: 'Logement', icon: 'HousingIcon' },
    { id: 'nourriture', name: 'Nourriture', icon: 'FoodIcon' },
    { id: 'partenaire', name: 'Partenaire', icon: 'HeartIcon' },
    { id: 'enfants', name: 'Enfants', icon: 'UserIcon' },
    { id: 'transport', name: 'Transport', icon: 'TransportIcon' },
    { id: 'abonnements', name: 'Abonnements', icon: 'TagIcon' },
    { id: 'sante', name: 'Santé', icon: 'HealthIcon' },
    { id: 'voyage', name: 'Voyage', icon: 'GlobeIcon' },
    { id: 'services', name: 'Services', icon: 'UsersIcon' },
];

const INITIAL_FIXED_EXPENSES: FixedExpense[] = [
    { id: 'fix-1', name: 'Loyer Mensuel', amount: 500000, category: 'Logement', priority: ExpensePriority.URGENT, isEnabled: true, dayOfMonth: 5, remindersEnabled: true },
    { id: 'fix-2', name: 'Abonnement Internet', amount: 45000, category: 'Abonnements', priority: ExpensePriority.HIGH, isEnabled: true, dayOfMonth: 15, remindersEnabled: true },
    { id: 'fix-3', name: 'Abonnement Sport', amount: 50000, category: 'Abonnements', priority: ExpensePriority.LOW, isEnabled: true, dayOfMonth: 1, remindersEnabled: false },
    { id: 'fix-4', name: 'Assurance', amount: 20000, category: 'Transport', priority: ExpensePriority.HIGH, isEnabled: true, dayOfMonth: 20, remindersEnabled: true },
    { id: 'fix-5', name: 'Carburant', amount: 150000, category: 'Dépenses Boulot', priority: ExpensePriority.HIGH, linkedTo: 'user_job', isEnabled: true, dayOfMonth: 1, remindersEnabled: false },
    { id: 'fix-7', name: 'Remboursement Prêt BNI', amount: 200000, category: 'Logement', priority: ExpensePriority.URGENT, isEnabled: true, dayOfMonth: 28, remindersEnabled: true },
    { id: 'fix-8', name: 'Nourriture (midi au travail)', amount: 80000, category: 'Dépenses Boulot', priority: ExpensePriority.MEDIUM, linkedTo: 'user_job', isEnabled: true, dayOfMonth: 1, remindersEnabled: false },
    { id: 'fix-9', name: 'Salaire Femme de ménage', amount: 100000, category: 'Services', priority: ExpensePriority.MEDIUM, isEnabled: true, dayOfMonth: 25, remindersEnabled: true },
    { id: 'fix-10', name: 'Écolage Enfant 1', amount: 150000, category: 'Enfants', priority: ExpensePriority.URGENT, isEnabled: true, dayOfMonth: 10, remindersEnabled: true },
    { id: 'fix-11', name: 'Budget Santé Familial', amount: 75000, category: 'Santé', priority: ExpensePriority.HIGH, isEnabled: true, dayOfMonth: 1, remindersEnabled: false },
    { id: 'fix-12', name: 'Trajet Maison-Boulot', amount: 5000, category: 'Transport', priority: ExpensePriority.HIGH, isEnabled: true, dayOfMonth: 1, remindersEnabled: false, transportDetails: { departureLocation: 'Maison', arrivalLocation: 'Bureau' } },
];

const INITIAL_FIXED_INCOMES: FixedIncome[] = [
    { id: 'fix-inc-1', name: 'Salaire Mensuel', amount: 1350000, category: 'Salaire' },
    { id: 'fix-inc-2', name: 'Mission Maquette', amount: 250000, category: 'Freelance', subCategory: 'Maquette 360' },
];

const INITIAL_INCOME_SOURCES: IncomeSource[] = [
    { id: 'inc-src-1', name: 'Freelance Design', amount: 150000, isEnabled: true },
    { id: 'inc-src-2', name: 'Vente en ligne', amount: 80000, isEnabled: false },
];

const DETAILED_FOOD_DATABASE: FoodItem[] = [
    // Viandes & Abats
    { id: 'food1', name: 'Foie de bœuf', unit: '100g', calories: 135, protein: 20, carbs: 4, lipids: 4, minerals: 'Fer', vitamins: 'Vitamine A', notes: 'Riche en protéines, fer et vitamine A.', healthLabel: HealthLabel.MODERATE },
    { id: 'food2', name: 'Rein de bœuf', unit: '100g', calories: 100, protein: 16, carbs: 1, lipids: 3, minerals: 'Zinc, Sélénium', notes: 'Riche en protéines maigres.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food3', name: 'Cervelle de bœuf', unit: '100g', calories: 125, protein: 12, carbs: 1, lipids: 9, vitamins: 'B12', notes: 'Riche en oméga-3 et B12, mais très riche en cholestérol.', healthLabel: HealthLabel.LIMIT },
    { id: 'food4', name: 'Côte de porc', unit: '100g', calories: 270, protein: 25, carbs: 0, lipids: 20, notes: 'Source d’énergie, à limiter si régime pauvre en graisses.', healthLabel: HealthLabel.LIMIT },
    { id: 'food5', name: 'Entrecôte', unit: '100g', calories: 280, protein: 25, carbs: 0, lipids: 20, notes: 'Très riche en protéines, mais aussi en graisses saturées.', healthLabel: HealthLabel.MODERATE },
    // Poissons
    { id: 'food6', name: 'Poisson capitaine', unit: '100g', calories: 120, protein: 23, carbs: 0, lipids: 3, notes: 'Poisson maigre, riche en protéines, facile à digérer.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food7', name: 'Thon', unit: '100g', calories: 140, protein: 29, carbs: 0, lipids: 1, notes: 'Excellente source de protéines maigres et oméga-3.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food8', name: 'Tilapia', unit: '100g', calories: 130, protein: 26, carbs: 0, lipids: 3, notes: 'Protéines maigres, bon équilibre.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food9', name: 'Carpe', unit: '100g', calories: 150, protein: 20, carbs: 0, lipids: 7, notes: 'Bonne source de protéines, un peu plus grasse.', healthLabel: HealthLabel.MODERATE },
    // Légumineuses & Céréales
    { id: 'food10', name: 'Lentilles', unit: '100g', calories: 115, protein: 9, carbs: 20, lipids: 0.4, fiber: 8, notes: 'Riche en fibres et protéines végétales, excellent pour la satiété.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food11', name: 'Haricot sec', unit: '100g', calories: 130, protein: 9, carbs: 24, lipids: 0.5, fiber: 6, minerals: 'Fer', notes: 'Très nutritif, riche en fer et fibres.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food12', name: 'Voanjobory', unit: '100g', calories: 140, protein: 7, carbs: 27, lipids: 1, fiber: 6, notes: 'Bonne énergie durable, source locale riche en fibres.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food13', name: 'Avoine', unit: '100g', calories: 370, protein: 13, carbs: 66, lipids: 7, fiber: 10, notes: 'Excellent pour énergie longue durée, riche en fibres solubles.', healthLabel: HealthLabel.RECOMMENDED },
    // Légumes & Fruits
    { id: 'food14', name: 'Brocoli', unit: '100g', calories: 35, protein: 3, carbs: 7, lipids: 0.5, fiber: 3, vitamins: 'Vitamine C', notes: 'Super-aliment, riche en vitamine C et antioxydants.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food15', name: 'Épinard', unit: '100g', calories: 25, protein: 3, carbs: 4, lipids: 0.4, fiber: 2, minerals: 'Fer, Magnésium', notes: 'Très riche en fer, magnésium et antioxydants.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food16', name: 'Persil', unit: '100g', calories: 35, protein: 3, carbs: 6, lipids: 0.5, fiber: 3, vitamins: 'Vitamine K, C', notes: 'Riche en vitamine K et C.', healthLabel: HealthLabel.RECOMMENDED },
    // Fruits & Tubercules
    { id: 'food17', name: 'Banane', unit: 'unité', calories: 90, protein: 1, carbs: 23, lipids: 0.3, fiber: 2, minerals: 'Potassium', notes: 'Source de potassium et énergie rapide.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food18', name: 'Avocat', unit: 'unité', calories: 160, protein: 2, carbs: 9, lipids: 15, fiber: 7, notes: 'Riche en graisses saines (oméga-9).', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food19', name: 'Mangue', unit: 'unité', calories: 65, protein: 1, carbs: 15, lipids: 0.3, fiber: 2, vitamins: 'Vitamine A, C', notes: 'Bonne énergie sucrée.', healthLabel: HealthLabel.MODERATE },
    { id: 'food20', name: 'Papaye', unit: 'unité', calories: 40, protein: 1, carbs: 10, lipids: 0.3, fiber: 2, vitamins: 'Vitamine C', notes: 'Riche en vitamine C et enzymes digestives.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food21', name: 'Carambole', unit: 'unité', calories: 30, protein: 1, carbs: 7, lipids: 0.3, fiber: 3, notes: 'Très faible en calories, bon fruit minceur.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food22', name: 'Patate douce', unit: '100g', calories: 85, protein: 1.5, carbs: 20, lipids: 0.1, fiber: 3, vitamins: 'Bêta-carotène', notes: 'Source d’énergie lente et bêta-carotène.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food23', name: 'Noni', unit: 'unité', calories: 60, protein: 1, carbs: 14, lipids: 0.5, fiber: 3, notes: 'Antioxydants puissants, goût amer.', healthLabel: HealthLabel.MODERATE },
    // Oléagineux
    { id: 'food24', name: 'Cacahuète', unit: '100g', calories: 560, protein: 25, carbs: 16, lipids: 50, fiber: 8, notes: 'Très énergétique, riche en protéines et graisses.', healthLabel: HealthLabel.MODERATE },
    { id: 'food25', name: 'Beurre de cacahuète', unit: '100g', calories: 590, protein: 25, carbs: 20, lipids: 50, fiber: 6, notes: 'Énergie rapide, bon en petites portions.', healthLabel: HealthLabel.LIMIT },
    { id: 'food26', name: 'Noix de cajou', unit: '100g', calories: 550, protein: 18, carbs: 30, lipids: 44, fiber: 3, minerals: 'Magnésium', notes: 'Bonne source de magnésium, mais calorique.', healthLabel: HealthLabel.MODERATE },
    { id: 'food27', name: 'Fruits secs', unit: '100g', calories: 280, protein: 3, carbs: 65, lipids: 0.5, fiber: 7, notes: 'Énergie rapide, mais très sucré.', healthLabel: HealthLabel.LIMIT },
    // Autres
    { id: 'food28', name: 'Œuf entier', unit: 'unité', calories: 150, protein: 13, carbs: 1, lipids: 11, notes: 'Protéines complètes, très nutritif.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food29', name: 'Soja', unit: '100g', calories: 170, protein: 18, carbs: 10, lipids: 9, fiber: 6, notes: 'Excellent substitut de viande.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food30', name: 'Crevettes', unit: '100g', calories: 100, protein: 20, carbs: 1, lipids: 2, minerals: 'Iode, Zinc', notes: 'Protéines maigres, riche en iode et zinc.', healthLabel: HealthLabel.RECOMMENDED },
    { id: 'food31', name: 'Salade composée', unit: 'assiette', calories: 550, protein: 35, carbs: 40, lipids: 25, healthLabel: HealthLabel.RECOMMENDED, notes: 'Repas équilibré.'},
    { id: 'food32', name: 'Pomme', unit: 'unité', calories: 95, protein: 0.5, carbs: 25, lipids: 0.3, healthLabel: HealthLabel.RECOMMENDED, notes: 'Riche en fibres.'},
    { id: 'food33', name: 'Vary @ anana sy kitoza', unit: 'bol', calories: 650, protein: 25, carbs: 80, lipids: 22, healthLabel: HealthLabel.MODERATE, notes: 'Plat traditionnel malgache.'},
    { id: 'food34', name: 'Riz blanc (cuit)', unit: '100g', calories: 130, protein: 2.7, carbs: 28, lipids: 0.3, healthLabel: HealthLabel.RECOMMENDED, notes: 'Base alimentaire.' },
    { id: 'food35', name: 'Poulet (grillé)', unit: '100g', calories: 165, protein: 31, carbs: 0, lipids: 3.6, healthLabel: HealthLabel.RECOMMENDED, notes: 'Source de protéines maigres.' },
];

const ACTIVITY_DATABASE: ActivityInfo[] = [
    { id: 'act-db-1', name: 'Course à pied (8 km/h)', caloriesPerHour: 600 },
    { id: 'act-db-2', name: 'HIIT (entraînement par intervalles)', caloriesPerHour: 800, isRange: true }, // 700-900
    { id: 'act-db-3', name: 'Corde à sauter', caloriesPerHour: 700 },
    { id: 'act-db-4', name: 'Vélo modéré (20 km/h)', caloriesPerHour: 500 },
    { id: 'act-db-5', name: 'Natation (crawl rapide)', caloriesPerHour: 650 },
    { id: 'act-db-6', name: 'Pompes', caloriesPerHour: 250 },
    { id: 'act-db-7', name: 'Tractions', caloriesPerHour: 300 },
    { id: 'act-db-8', name: 'Squats', caloriesPerHour: 275, isRange: true }, // 250-300
    { id: 'act-db-9', name: 'Musculation (charges libres)', caloriesPerHour: 375, isRange: true }, // 250-500
    { id: 'act-db-10', name: 'Planche (gainage)', caloriesPerHour: 200 },
];

const WORKOUT_GUIDE_DATA: WorkoutGuideData = {
    muscleGroups: {
        'Pectoraux': 'pompes, développé couché, dips',
        'Dos': 'tractions, rowing, soulevé de terre',
        'Épaules': 'développé militaire, élévations latérales',
        'Biceps': 'curls, tractions supination',
        'Triceps': 'dips, pompes serrées, extensions',
        'Quadriceps': 'squats, fentes',
        'Ischios + fessiers': 'soulevé de terre, hip thrust',
        'Mollets': 'calf raises',
        'Abdominaux + gainage': 'crunch, relevés de jambes, planche',
    },
    programs: {
        'Prise de muscle rapide': {
            'Jour 1': 'Pectoraux + triceps',
            'Jour 2': 'Dos + biceps',
            'Jour 3': 'Jambes + abdos',
            'Jour 4': 'Épaules + gainage',
            'Jour 5 (optionnel)': 'Full body léger ou cardio',
        },
        'Débutant (3 jours)': {
            'Jour A': 'Haut du corps (pecs, dos, bras)',
            'Jour B': 'Bas du corps (jambes, fessiers, mollets)',
            'Jour C': 'Full body + abdos',
        }
    }
};


// --- App Settings Mock ---
export const INITIAL_APP_SETTINGS: AppSettings = {
  localBanks: ['MCB', 'BMOI', 'BRED', 'BOA', 'Accès Banque', 'BNI Madagascar'],
  mobileMoney: ['MVola', 'Orange Money', 'Airtel Money'],
  virtualBanks: ['Alipay', 'Payoneer', 'PayPal', 'Redotpay'],
  foodDatabase: DETAILED_FOOD_DATABASE,
  activityDatabase: ACTIVITY_DATABASE,
  workoutGuide: WORKOUT_GUIDE_DATA,
  expenseCategories: INITIAL_EXPENSE_CATEGORIES,
  incomeCategories: INITIAL_INCOME_CATEGORIES,
  projectCategories: INITIAL_PROJECT_CATEGORIES,
  recurringExpenseGroups: INITIAL_RECURRING_EXPENSE_GROUPS,
  fixedExpenses: INITIAL_FIXED_EXPENSES,
  fixedIncomes: INITIAL_FIXED_INCOMES,
  incomeSources: INITIAL_INCOME_SOURCES,
  userStatus: { isEmployed: true, monthlyIncome: 1350000 },
  partnerStatus: { isEmployed: false, monthlyIncome: 0 },
  budgetGoals: {
    'exp-cat-1': 300000, // Alimentation
    'exp-cat-2': 100000, // Transport
    'exp-cat-5': 150000, // Loisirs
  },
  quickTransferAmounts: [10000, 20000, 50000, 100000, 200000, 500000],
};