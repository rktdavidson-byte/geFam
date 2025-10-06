import React from 'react';
import { Account, Transaction, Project, Debt, Loan, Category, AppSettings } from '../types';
// Fix: Replaced the import of the empty AccountBalancesChart.tsx with the implemented BalanceHistoryChart.tsx to resolve the module error.
import { BalanceHistoryChart } from './BalanceHistoryChart';
import { DashboardKpi } from './DashboardKpi';
import { DashboardActions } from './DashboardActions';
import { RecentTransactions } from './RecentTransactions';
import { BudgetGoals } from './budgets/BudgetGoals';
import { ExpenseStructure } from './ExpenseStructure';

interface DashboardProps {
  accounts: Account[];
  transactions: Transaction[];
  projects: Project[];
  debts: Debt[];
  loans: Loan[];
  totalBalance: number;
  isBalanceVisible: boolean;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
  expenseCategories: Category[];
  settings: AppSettings;
  onManageBudgets: () => void;
}

export const Dashboard: React.FC<DashboardProps> = (props) => {

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left Column */}
      <div className="lg:col-span-3 space-y-6">
        <DashboardKpi transactions={props.transactions} />
        {/* Fix: Used BalanceHistoryChart component and passed the correct props as required by its implementation. */}
        <BalanceHistoryChart 
            accounts={props.accounts}
            transactions={props.transactions}
        />
        <RecentTransactions 
          transactions={props.transactions}
          accounts={props.accounts}
          isBalanceVisible={props.isBalanceVisible}
          onEdit={props.onEditTransaction}
          onDelete={props.onDeleteTransaction}
          isDashboardView={true}
        />
      </div>
      
      {/* Right Column */}
      <div className="lg:col-span-2 space-y-6">
        <DashboardActions 
          debts={props.debts}
          loans={props.loans}
          projects={props.projects}
          settings={props.settings}
        />
        <BudgetGoals 
          settings={props.settings}
          transactions={props.transactions}
          onManageBudgets={props.onManageBudgets}
        />
        <ExpenseStructure transactions={props.transactions} isBalanceVisible={props.isBalanceVisible} />
      </div>
    </div>
  );
};