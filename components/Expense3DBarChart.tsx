import React, { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { BalanceDisplay } from './BalanceDisplay';

interface Expense3DBarChartProps {
  transactions: Transaction[];
  isBalanceVisible: boolean;
  period?: 'currentMonth' | 'all';
}

const COLORS = ['#EC4899', '#3B82F6', '#A3E635', '#F97316', '#8B5CF6'];

export const Expense3DBarChart: React.FC<Expense3DBarChartProps> = ({ transactions, isBalanceVisible, period = 'all' }) => {
  const { chartData, totalExpenses } = useMemo(() => {
    let expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);

    if (period === 'currentMonth') {
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        expenses = expenses.filter(t => new Date(t.date) >= currentMonthStart);
    }
    
    const total = expenses.reduce((sum, t) => sum + t.amount, 0);

    if (total === 0) return { chartData: [], totalExpenses: 0 };

    const expenseData = new Map<string, number>();
    expenses.forEach(t => {
      const category = t.category;
      const currentAmount = expenseData.get(category) || 0;
      expenseData.set(category, currentAmount + t.amount);
    });
    
    const data = Array.from(expenseData.entries())
      .map(([name, value]) => ({ 
          name, 
          value,
          percent: (value / total) * 100,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
      
    return { chartData: data, totalExpenses: total };
  }, [transactions, period]);

  const summaryText = period === 'currentMonth' ? "Total ce mois-ci" : "Total des Dépenses";
  const emptyText = period === 'currentMonth' ? "Aucune dépense ce mois-ci." : "Aucune dépense à afficher.";


  if (chartData.length === 0) {
    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg flex flex-col items-center justify-center min-h-[300px]">
            <h3 className="text-lg font-semibold mb-4 text-mokafi-text-light">Répartition des Dépenses</h3>
            <p className="text-mokafi-text-dark">{emptyText}</p>
        </div>
    );
  }
  
  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg flex flex-col h-[300px]">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-mokafi-text-light">Répartition des Dépenses</h3>
        <div className="text-right">
            <p className="text-xs text-mokafi-text-dark">{summaryText}</p>
            <p className="font-bold text-mokafi-text-light"><BalanceDisplay value={totalExpenses} isVisible={isBalanceVisible} /></p>
        </div>
      </div>
      
      <div className="flex-grow flex items-end gap-4 mt-2">
        {/* Y-Axis Labels */}
        <div className="h-full flex flex-col justify-between text-xs text-mokafi-text-dark pb-1">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>25%</span>
            <span>0%</span>
        </div>

        {/* Bars Container */}
        <div className="flex-grow h-full flex items-end justify-around gap-4 border-l border-mokafi-border/50 pl-4">
            {chartData.map((item, index) => (
            <div key={item.name} className="w-full h-full flex flex-col items-center justify-end text-center">
                <div
                    className="w-full rounded-t-md transition-all duration-700 ease-out"
                    style={{
                        height: `${item.percent}%`,
                        backgroundColor: COLORS[index % COLORS.length]
                    }}
                ></div>
            </div>
            ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-4">
        {chartData.map((item, index) => (
            <div key={item.name} className="flex items-center space-x-2 text-xs">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="text-mokafi-text-dark">{item.name}</span>
            </div>
        ))}
      </div>
    </div>
  );
};