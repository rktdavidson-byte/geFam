import React, { useMemo } from 'react';
import { AppSettings, Transaction, TransactionType } from '../../types';
import { BalanceDisplay } from '../BalanceDisplay';
import { CogIcon } from '../icons/CogIcon';

interface BudgetGoalsProps {
  settings: AppSettings;
  transactions: Transaction[];
  onManageBudgets: () => void;
}

const BudgetProgressBar: React.FC<{ categoryName: string; spent: number; goal: number; isVisible: boolean }> = ({ categoryName, spent, goal, isVisible }) => {
  const progress = goal > 0 ? Math.min((spent / goal) * 100, 100) : 0;
  const isOverBudget = spent > goal;
  
  let barColorClass = 'bg-emerald-500';
  if (isOverBudget) {
    barColorClass = 'bg-red-500';
  } else if (progress > 75) {
    barColorClass = 'bg-yellow-500';
  }

  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-sm font-medium text-mokafi-text-light">{categoryName}</span>
        <span className="text-xs text-mokafi-text-dark">
          <BalanceDisplay value={spent} isVisible={isVisible} options={{style: 'decimal', maximumFractionDigits: 0}} /> / <BalanceDisplay value={goal} isVisible={isVisible} options={{style: 'decimal', maximumFractionDigits: 0}} />
        </span>
      </div>
      <div className="w-full bg-mokafi-black rounded-full h-2">
        <div className={`h-2 rounded-full ${barColorClass}`} style={{ width: `${progress}%` }}></div>
      </div>
      {isOverBudget && isVisible && (
        <p className="text-right text-xs text-red-400 mt-1">
          Dépassement de <BalanceDisplay value={spent - goal} isVisible={true} options={{style: 'decimal', maximumFractionDigits: 0}} />
        </p>
      )}
    </div>
  );
};


export const BudgetGoals: React.FC<BudgetGoalsProps> = ({ settings, transactions, onManageBudgets }) => {
  const budgetData = useMemo(() => {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const currentMonthExpenses = transactions.filter(t => 
        t.type === TransactionType.EXPENSE && new Date(t.date) >= currentMonthStart
    );

    const categoryMap = new Map(settings.expenseCategories.map(c => [c.id, c.name]));
    const spendingByCategory: { [categoryId: string]: number } = {};

    currentMonthExpenses.forEach(tx => {
        const category = settings.expenseCategories.find(c => c.name === tx.category);
        if (category) {
            spendingByCategory[category.id] = (spendingByCategory[category.id] || 0) + tx.amount;
        }
    });

    return Object.entries(settings.budgetGoals || {})
        // Fix: Add a type assertion to 'goal' to ensure it's treated as a number for the comparison.
        .filter(([, goal]) => (goal as number) > 0)
        .map(([categoryId, goal]) => ({
            categoryId,
            categoryName: categoryMap.get(categoryId) || 'Inconnue',
            spent: spendingByCategory[categoryId] || 0,
            // Fix: Assert 'goal' as a number to ensure type safety for subsequent operations.
            goal: goal as number,
        }))
        .sort((a,b) => (b.spent / b.goal) - (a.spent / a.goal)); // Sort by percentage spent

  }, [settings, transactions]);
  
  if (budgetData.length === 0) {
    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold text-mokafi-text-light mb-2">Suivi de Budget Mensuel</h3>
            <p className="text-sm text-mokafi-text-dark mb-4">Aucun budget défini. Cliquez ci-dessous pour commencer.</p>
            <button
                onClick={onManageBudgets}
                className="w-full flex items-center justify-center space-x-2 bg-mokafi-blue hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
                <CogIcon className="w-5 h-5" />
                <span>Gérer les budgets</span>
            </button>
        </div>
    );
  }

  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-mokafi-text-light">Suivi de Budget Mensuel</h3>
        <button
            onClick={onManageBudgets}
            className="text-sm text-mokafi-blue hover:underline"
        >
            Gérer
        </button>
      </div>
      <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
        {budgetData.map(item => (
            <BudgetProgressBar
                key={item.categoryId}
                categoryName={item.categoryName}
                spent={item.spent}
                goal={item.goal}
                isVisible={true} // In this component, we probably always want to see the numbers
            />
        ))}
      </div>
    </div>
  );
};