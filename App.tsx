

import React, { useState, useMemo, useEffect } from 'react';
import { Account, Transaction, Project, HealthProfile, WeightEntry, MealEntry, ActivityEntry, Debt, Loan, ActivePage, TransactionType, AppSettings, Notification, WaterEntry, DebtStatus, ContributionSource, Contribution, ExpenseNature, ExpensePriority, ProjectTaskStatus, BloodPressureEntry, GlucoseEntry, ProjectStatus, ProjectTask, ScheduledTransaction, ScheduledTransactionStatus } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Header } from './components/Header';
import { MOCK_ACCOUNTS, MOCK_PROJECTS, MOCK_TRANSACTIONS, MOCK_HEALTH_PROFILE, MOCK_WEIGHT_ENTRIES, MOCK_MEAL_ENTRIES, MOCK_ACTIVITY_ENTRIES, MOCK_DEBTS, MOCK_LOANS, INITIAL_APP_SETTINGS, MOCK_WATER_ENTRIES, MOCK_BLOOD_PRESSURE_ENTRIES, MOCK_GLUCOSE_ENTRIES, MOCK_SCHEDULED_TRANSACTIONS } from './constants';
import { useNotifications } from './hooks/useNotifications';
import { BottomNavBar } from './components/BottomNavBar';
import { App as CapacitorApp } from '@capacitor/app';

// Eagerly load page components
import { Dashboard } from './components/Dashboard';
import { ProjectsPage } from './pages/ProjectsPage';
import { HealthPage } from './pages/HealthPage';
import { TransfersPage } from './pages/TransfersPage';
import { FinancialHealthPage } from './pages/FinancialHealthPage';
import { SettingsPage } from './pages/SettingsPage';

// Eagerly load modal components
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddProjectModal } from './components/projects/AddProjectModal';
import { AddContributionModal } from './components/projects/AddContributionModal';
import { ManageBudgetsModal } from './components/budgets/ManageBudgetsModal';
import { SearchModal } from './components/search/SearchModal';


const App: React.FC = () => {
  // Financial State
  const [accounts, setAccounts] = useLocalStorage<Account[]>('rinvo-accounts', MOCK_ACCOUNTS);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('rinvo-transactions', MOCK_TRANSACTIONS);
  const [projects, setProjects] = useLocalStorage<Project[]>('rinvo-projects', MOCK_PROJECTS);
  const [debts, setDebts] = useLocalStorage<Debt[]>('rinvo-debts', MOCK_DEBTS);
  const [loans, setLoans] = useLocalStorage<Loan[]>('rinvo-loans', MOCK_LOANS);
  const [scheduledTransactions, setScheduledTransactions] = useLocalStorage<ScheduledTransaction[]>('rinvo-scheduled-transactions', MOCK_SCHEDULED_TRANSACTIONS);

  // Health State
  const [healthProfile, setHealthProfile] = useLocalStorage<HealthProfile>('rinvo-health-profile', MOCK_HEALTH_PROFILE);
  const [weightEntries, setWeightEntries] = useLocalStorage<WeightEntry[]>('rinvo-weight-entries', MOCK_WEIGHT_ENTRIES);
  const [mealEntries, setMealEntries] = useLocalStorage<MealEntry[]>('rinvo-meal-entries', MOCK_MEAL_ENTRIES);
  const [activityEntries, setActivityEntries] = useLocalStorage<ActivityEntry[]>('rinvo-activity-entries', MOCK_ACTIVITY_ENTRIES);
  const [waterEntries, setWaterEntries] = useLocalStorage<WaterEntry[]>('rinvo-water-entries', MOCK_WATER_ENTRIES);
  const [bloodPressureEntries, setBloodPressureEntries] = useLocalStorage<BloodPressureEntry[]>('rinvo-bp-entries', MOCK_BLOOD_PRESSURE_ENTRIES);
  const [glucoseEntries, setGlucoseEntries] = useLocalStorage<GlucoseEntry[]>('rinvo-glucose-entries', MOCK_GLUCOSE_ENTRIES);

  // App Settings
  const [settings, setSettings] = useLocalStorage<AppSettings>('rinvo-settings', INITIAL_APP_SETTINGS);

  // UI State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
  const [contributingProject, setContributingProject] = useState<Project | null>(null);
  const [isBalanceVisible, setIsBalanceVisible] = useLocalStorage('rinvo-balance-visible', false);
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  
  // Notifications
  const [notifications, setNotifications] = useNotifications(debts, projects, loans, scheduledTransactions, weightEntries, bloodPressureEntries, glucoseEntries, waterEntries, healthProfile, settings);

  // Android Back Button Handler
  useEffect(() => {
    const listener = CapacitorApp.addListener('backButton', () => {
      if (activePage !== 'dashboard') {
        setActivePage('dashboard');
      } else {
        // If on dashboard, let the default behavior (exit/minimize) happen.
        // Capacitor handles this if we don't intercept it.
      }
    });

    return () => {
      listener.then(l => l.remove());
    };
  }, [activePage, setActivePage]);

  const totalBalance = useMemo(() => 
    accounts.reduce((sum, account) => sum + account.balance, 0),
    [accounts]
  );

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `T${Date.now()}`,
    };

    setTransactions(prev => [newTransaction, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

    setAccounts(prev => prev.map(acc => {
      if (acc.id === transaction.accountId) {
        const newBalance = transaction.type === TransactionType.EXPENSE
          ? acc.balance - transaction.amount
          : acc.balance + transaction.amount;
        return { ...acc, balance: newBalance };
      }
      return acc;
    }));
  };

  const addTransfer = (fromAccountId: string, toAccountId: string, amount: number) => {
    const fromAccount = accounts.find(acc => acc.id === fromAccountId);
    const toAccount = accounts.find(acc => acc.id === toAccountId);

    if (!fromAccount || !toAccount) {
      console.error("Un des comptes du virement est introuvable");
      return;
    }

    const date = new Date().toISOString();
    const expenseTx: Omit<Transaction, 'id'> = {
      accountId: fromAccountId,
      type: TransactionType.EXPENSE,
      amount,
      category: 'Virement',
      description: `Virement vers ${toAccount.name}`,
      date,
    };
    const incomeTx: Omit<Transaction, 'id'> = {
      accountId: toAccountId,
      type: TransactionType.INCOME,
      amount,
      category: 'Virement',
      description: `Virement de ${fromAccount.name}`,
      date,
    };
    
    const newExpenseTx: Transaction = { ...expenseTx, id: `T${Date.now()}` };
    const newIncomeTx: Transaction = { ...incomeTx, id: `T${Date.now() + 1}` };

    setTransactions(prev => [newIncomeTx, newExpenseTx, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    
    setAccounts(prev => prev.map(acc => {
      if (acc.id === fromAccountId) {
        return { ...acc, balance: acc.balance - amount };
      }
      if (acc.id === toAccountId) {
        return { ...acc, balance: acc.balance + amount };
      }
      return acc;
    }));
  };


  // Scheduled Transactions Processor
  useEffect(() => {
    const processScheduledTransactions = () => {
      const now = new Date();
      now.setHours(23, 59, 59, 999); // Process any transaction scheduled for today
      
      const toExecute = scheduledTransactions.filter(st => 
        st.status === ScheduledTransactionStatus.PENDING && new Date(st.executionDate) <= now
      );

      if (toExecute.length === 0) return;

      console.log(`Executing ${toExecute.length} scheduled transactions.`);

      toExecute.forEach(st => {
        addTransaction({
          accountId: st.accountId,
          amount: st.amount,
          category: st.category,
          subCategory: st.subCategory,
          date: st.executionDate, // Use execution date as transaction date
          description: `(Programmé) ${st.description}`,
          type: st.type,
          isObligatory: st.isObligatory,
          nature: st.nature,
          priority: st.priority,
          kind: st.kind
        });
      });

      setScheduledTransactions(prev => 
        prev.map(st => 
          toExecute.some(e => e.id === st.id) ? { ...st, status: ScheduledTransactionStatus.EXECUTED } : st
        )
      );
    };

    processScheduledTransactions();
    // Run only on initial app load. User can reload to re-trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateTransaction = (updatedTx: Transaction) => {
    let originalTx: Transaction | undefined;
    
    // Find original transaction to calculate balance change
    setTransactions(prev => {
        originalTx = prev.find(t => t.id === updatedTx.id);
        if (!originalTx) return prev;
        return prev.map(t => t.id === updatedTx.id ? updatedTx : t).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });

    if (originalTx) {
        setAccounts(prevAccounts => {
            return prevAccounts.map(acc => {
                let balanceChange = 0;
                // Revert old transaction from its account
                if (acc.id === originalTx!.accountId) {
                    balanceChange += originalTx!.type === TransactionType.EXPENSE ? originalTx!.amount : -originalTx!.amount;
                }
                // Apply new transaction to its account
                if (acc.id === updatedTx.accountId) {
                     balanceChange += updatedTx.type === TransactionType.EXPENSE ? -updatedTx.amount : updatedTx.amount;
                }
                return { ...acc, balance: acc.balance + balanceChange };
            });
        });
    }
  };

  const deleteTransaction = (transactionId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette transaction ?")) return;

    const txToDelete = transactions.find(t => t.id === transactionId);
    if (!txToDelete) return;

    setTransactions(prev => prev.filter(t => t.id !== transactionId));
    setAccounts(prev => prev.map(acc => {
        if (acc.id === txToDelete.accountId) {
            const newBalance = txToDelete.type === TransactionType.EXPENSE
                ? acc.balance + txToDelete.amount
                : acc.balance - txToDelete.amount;
            return { ...acc, balance: newBalance };
        }
        return acc;
    }));
  };
  
  const addDebt = (debtData: Omit<Debt, 'id' | 'status'>) => {
    const newDebt: Debt = {
      ...debtData,
      id: `d${Date.now()}`,
      status: DebtStatus.IN_PROGRESS,
    };
    setDebts(prev => [newDebt, ...prev].sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
  };
  
  const deleteDebt = (debtId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette entrée ?")) {
        setDebts(prev => prev.filter(d => d.id !== debtId));
    }
  };

  const addScheduledTransaction = (scheduledTxData: Omit<ScheduledTransaction, 'id' | 'status'>) => {
      const newScheduledTx: ScheduledTransaction = {
          ...scheduledTxData,
          id: `stx-${Date.now()}`,
          status: ScheduledTransactionStatus.PENDING,
      };
      setScheduledTransactions(prev => [newScheduledTx, ...prev].sort((a, b) => new Date(a.executionDate).getTime() - new Date(b.executionDate).getTime()));
  };

  const deleteScheduledTransaction = (id: string) => {
      if (window.confirm("Êtes-vous sûr de vouloir annuler cette dépense programmée ?")) {
          setScheduledTransactions(prev => prev.filter(st => st.id !== id));
      }
  };

  const addLoan = (loanData: Omit<Loan, 'id' | 'amountPaid'>) => {
    const newLoan: Loan = {
      ...loanData,
      id: `l${Date.now()}`,
      amountPaid: 0,
    };
    setLoans(prev => [newLoan, ...prev].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()));
  };

  const deleteLoan = (loanId: string) => {
      if (window.confirm("Êtes-vous sûr de vouloir supprimer cet emprunt ?")) {
          setLoans(prev => prev.filter(l => l.id !== loanId));
      }
  };

  const addProject = (projectData: Omit<Project, 'id' | 'contributions' | 'currentAmount'>) => {
    const newProject: Project = {
      ...projectData,
      id: `proj${Date.now()}`,
      contributions: [],
      currentAmount: 0,
    };
    setProjects(prev => [newProject, ...prev]);
  };
  
  const updateProject = (updatedProject: Project) => {
    setProjects(prevProjects => 
        prevProjects.map(p => p.id === updatedProject.id ? updatedProject : p)
    );
  };

  const deleteProject = (projectId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible.")) {
        setProjects(prev => prev.filter(p => p.id !== projectId));
    }
  };

  const updateProjectTask = (projectId: string, taskId: string, updatedTaskData: Partial<ProjectTask>) => {
    setProjects(prevProjects =>
      prevProjects.map(p => {
        if (p.id === projectId) {
          const newTasks = p.tasks.map(t =>
            t.id === taskId ? { ...t, ...updatedTaskData } : t
          );
          return { ...p, tasks: newTasks };
        }
        return p;
      })
    );
  };
  
  const updateManualProgress = (projectId: string, progress: number) => {
      setProjects(prevProjects =>
          prevProjects.map(p => 
              p.id === projectId ? { ...p, manualProgress: progress } : p
          )
      );
  };


  const updateProjectStatus = (projectId: string, status: ProjectStatus) => {
    setProjects(prevProjects =>
      prevProjects.map(p => {
        if (p.id === projectId) {
          const updatedProject: Project = { ...p, status };
          if (status === ProjectStatus.COMPLETED) {
            updatedProject.completionDate = new Date().toISOString();
          }
          return updatedProject;
        }
        return p;
      })
    );
  };

  const addContribution = (projectId: string, accountId: string, amount: number, source: ContributionSource, date: string) => {
    // 1. Update project
    setProjects(prev => prev.map(p => {
        if (p.id === projectId) {
            const newContribution: Contribution = {
                id: `c${Date.now()}`,
                amount,
                date,
                source
            };
            return {
                ...p,
                currentAmount: p.currentAmount + amount,
                contributions: [newContribution, ...p.contributions]
            };
        }
        return p;
    }));

    // 2. Update account balance
    setAccounts(prev => prev.map(acc => {
        if (acc.id === accountId) {
            return { ...acc, balance: acc.balance - amount };
        }
        return acc;
    }));

    // 3. (Optional) Create a transaction for tracking
    const project = projects.find(p => p.id === projectId);
    if(project) {
        addTransaction({
            accountId,
            amount,
            category: "Projets",
            subCategory: project.name,
            date,
            description: `Contribution: ${project.name}`,
            type: TransactionType.EXPENSE,
            isObligatory: false,
            nature: ExpenseNature.ACTIVE,
            priority: ExpensePriority.MEDIUM
        });
    }
  };


  const addWaterEntry = (amount: number, date: string) => {
    const newEntry: WaterEntry = {
        id: `water${Date.now()}`,
        date: date,
        amount,
    };
    setWaterEntries(prev => [...prev, newEntry].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };
  
  const addBloodPressureEntry = (entry: Omit<BloodPressureEntry, 'id'>) => {
    const newEntry: BloodPressureEntry = { ...entry, id: `bp-${Date.now()}` };
    setBloodPressureEntries(prev => [newEntry, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const addGlucoseEntry = (entry: Omit<GlucoseEntry, 'id'>) => {
    const newEntry: GlucoseEntry = { ...entry, id: `gl-${Date.now()}` };
    setGlucoseEntries(prev => [newEntry, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const toggleBalanceVisibility = () => {
    setIsBalanceVisible(prev => !prev);
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
  };

  const markAllNotificationsAsRead = () => {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };
  
  const handleOpenAddTransactionModal = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };
  
  const handleOpenEditTransactionModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleOpenAddProjectModal = () => {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  };

  const handleOpenEditProjectModal = (project: Project) => {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  };

  const handleOpenContributionModal = (project: Project) => {
    setContributingProject(project);
    setIsContributionModalOpen(true);
  };

  const handleCloseProjectModal = () => {
    setEditingProject(null);
    setIsProjectModalOpen(false);
  };

  const handleUpdateBudgetGoals = (newGoals: { [categoryId: string]: number }) => {
    setSettings(prev => ({
        ...prev,
        budgetGoals: newGoals
    }));
  };

  const renderPage = () => {
    switch (activePage) {
      case 'transfers':
        return <TransfersPage 
            transactions={transactions} 
            accounts={accounts} 
            isBalanceVisible={isBalanceVisible} 
            onDeleteDebt={deleteDebt}
            onDeleteLoan={deleteLoan}
            onEditTransaction={handleOpenEditTransactionModal}
            onDeleteTransaction={deleteTransaction}
            debts={debts} 
            loans={loans}
            scheduledTransactions={scheduledTransactions}
            onDeleteScheduledTransaction={deleteScheduledTransaction}
            onTransfer={addTransfer}
            quickTransferAmounts={settings.quickTransferAmounts}
        />;
      case 'projects':
        return <ProjectsPage 
            projects={projects} 
            isBalanceVisible={isBalanceVisible} 
            onAddProject={handleOpenAddProjectModal}
            onEditProject={handleOpenEditProjectModal}
            onDeleteProject={deleteProject}
            onContribute={handleOpenContributionModal}
            onUpdateTask={updateProjectTask}
            onUpdateManualProgress={updateManualProgress}
            onUpdateProjectStatus={updateProjectStatus}
        />;
      case 'health':
        return <HealthPage 
            profile={healthProfile}
            setProfile={setHealthProfile}
            weightEntries={weightEntries}
            setWeightEntries={setWeightEntries}
            mealEntries={mealEntries}
            setMealEntries={setMealEntries}
            activityEntries={activityEntries}
            setActivityEntries={setActivityEntries}
            settings={settings}
            waterEntries={waterEntries}
            addWaterEntry={addWaterEntry}
            bloodPressureEntries={bloodPressureEntries}
            addBloodPressureEntry={addBloodPressureEntry}
            glucoseEntries={glucoseEntries}
            addGlucoseEntry={addGlucoseEntry}
            transactions={transactions}
        />;
      case 'financial-health':
        return <FinancialHealthPage 
            isBalanceVisible={isBalanceVisible}
            settings={settings}
            loans={loans}
            projects={projects}
            totalBalance={totalBalance}
            transactions={transactions}
            debts={debts}
         />;
      case 'settings':
          return <SettingsPage 
            settings={settings} 
            setSettings={setSettings} 
            accounts={accounts}
            setAccounts={setAccounts}
            transactions={transactions}
            setTransactions={setTransactions}
            projects={projects}
            setProjects={setProjects}
            debts={debts}
            setDebts={setDebts}
            loans={loans}
            setLoans={setLoans}
            healthProfile={healthProfile}
            setHealthProfile={setHealthProfile}
            weightEntries={weightEntries}
            setWeightEntries={setWeightEntries}
            mealEntries={mealEntries}
            setMealEntries={setMealEntries}
            activityEntries={activityEntries}
            setActivityEntries={setActivityEntries}
            waterEntries={waterEntries}
            setWaterEntries={setWaterEntries}
            bloodPressureEntries={bloodPressureEntries}
            setBloodPressureEntries={setBloodPressureEntries}
            glucoseEntries={glucoseEntries}
            setGlucoseEntries={setGlucoseEntries}
            scheduledTransactions={scheduledTransactions}
            setScheduledTransactions={setScheduledTransactions}
          />;
      case 'dashboard':
      default:
        return <Dashboard 
          accounts={accounts}
          transactions={transactions}
          projects={projects}
          debts={debts}
          loans={loans}
          totalBalance={totalBalance}
          isBalanceVisible={isBalanceVisible}
          onEditTransaction={handleOpenEditTransactionModal}
          onDeleteTransaction={deleteTransaction}
          expenseCategories={settings.expenseCategories}
          settings={settings}
          onManageBudgets={() => setIsBudgetModalOpen(true)}
        />;
    }
  }

  return (
    <div className="flex flex-col h-screen bg-mokafi-black text-mokafi-text-light font-sans">
      <Header 
        totalBalance={totalBalance}
        onAddTransaction={handleOpenAddTransactionModal}
        isBalanceVisible={isBalanceVisible}
        onToggleVisibility={toggleBalanceVisibility}
        notifications={notifications}
        onMarkAsRead={markNotificationAsRead}
        onMarkAllAsRead={markAllNotificationsAsRead}
        setActivePage={setActivePage}
        onOpenSearch={() => setIsSearchModalOpen(true)}
      />
      <main className="flex-1 overflow-y-auto p-4 pb-20 sm:p-6 sm:pb-24">
        {renderPage()}
      </main>
      <BottomNavBar activePage={activePage} setActivePage={setActivePage} />

      {isModalOpen && (
        <AddTransactionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAddTransaction={addTransaction}
          onUpdateTransaction={updateTransaction}
          transactionToEdit={editingTransaction}
          onAddDebt={addDebt}
          onAddLoan={addLoan}
          onAddScheduledTransaction={addScheduledTransaction}
          accounts={accounts}
          localBanks={settings.localBanks}
          expenseCategories={settings.expenseCategories}
          incomeCategories={settings.incomeCategories}
          fixedExpenses={settings.fixedExpenses}
          fixedIncomes={settings.fixedIncomes}
        />
      )}
      {isProjectModalOpen && (
        <AddProjectModal
          isOpen={isProjectModalOpen}
          onClose={handleCloseProjectModal}
          onAddProject={addProject}
          onUpdateProject={updateProject}
          projectToEdit={editingProject}
          projectCategories={settings.projectCategories}
        />
      )}
      {isContributionModalOpen && (
        <AddContributionModal
          isOpen={isContributionModalOpen}
          onClose={() => setIsContributionModalOpen(false)}
          project={contributingProject}
          accounts={accounts}
          onAddContribution={addContribution}
        />
      )}
      {isBudgetModalOpen && (
        <ManageBudgetsModal
          isOpen={isBudgetModalOpen}
          onClose={() => setIsBudgetModalOpen(false)}
          settings={settings}
          onSave={handleUpdateBudgetGoals}
        />
      )}
      {isSearchModalOpen && (
        <SearchModal
          isOpen={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
          transactions={transactions}
          projects={projects}
          debts={debts}
          loans={loans}
          isBalanceVisible={isBalanceVisible}
        />
      )}
    </div>
  );
};

export default App;