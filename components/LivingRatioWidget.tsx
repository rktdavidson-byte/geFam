import React, { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { BalanceDisplay } from './BalanceDisplay';
import { ScaleIcon } from './icons/ScaleIcon';

interface LivingRatioWidgetProps {
  transactions: Transaction[];
  isBalanceVisible: boolean;
}

export const LivingRatioWidget: React.FC<LivingRatioWidgetProps> = ({ transactions, isBalanceVisible }) => {
  const { livingRatio, totalIncome, totalExpenses, status, message } = useMemo(() => {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const currentMonthTx = transactions.filter(t => new Date(t.date) >= currentMonthStart);

    const income = currentMonthTx
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = currentMonthTx
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);

    const ratio = income > 0 ? (expenses / income) * 100 : (expenses > 0 ? Infinity : 0);
    
    let currentStatus: 'good' | 'warning' | 'danger';
    let currentMessage: string;

    if (ratio === Infinity) {
        currentStatus = 'danger';
        currentMessage = "Vous dépensez sans revenu ce mois-ci. Soyez prudent !";
    } else if (ratio < 70) {
        currentStatus = 'good';
        currentMessage = "Excellent ! Vous maîtrisez vos dépenses et dégagez une bonne capacité d'épargne.";
    } else if (ratio < 90) {
        currentStatus = 'warning';
        currentMessage = "Bonne gestion. Surveillez vos dépenses variables pour optimiser votre épargne.";
    } else {
        currentStatus = 'danger';
        currentMessage = "Attention, vos dépenses sont élevées. Identifiez les postes à réduire.";
    }

    return {
      livingRatio: ratio,
      totalIncome: income,
      totalExpenses: expenses,
      status: currentStatus,
      message: currentMessage
    };
  }, [transactions]);

  const getStatusStyles = () => {
    switch(status) {
      case 'good': return { stroke: '#10B981', text: 'text-mokafi-emerald' };
      case 'warning': return { stroke: '#F59E0B', text: 'text-yellow-500' };
      case 'danger': return { stroke: '#EF4444', text: 'text-mokafi-red' };
      default: return { stroke: '#334155', text: 'text-mokafi-text-dark' };
    }
  };

  const { stroke, text } = getStatusStyles();
  const circumference = 2 * Math.PI * 45; // radius is 45
  const strokeDashoffset = circumference - (Math.min(livingRatio, 100) / 100) * circumference;

  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-mokafi-text-light">Ratio de Vie Mensuel</h3>
          <p className="text-sm text-mokafi-text-dark">Dépenses vs Revenus</p>
        </div>
        <ScaleIcon className="w-6 h-6 text-mokafi-text-dark" />
      </div>

      <div className="flex flex-col items-center justify-center my-4">
        <div className="relative w-40 h-40">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle cx="50" cy="50" r="45" fill="none" stroke="#293548" strokeWidth="10" />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={stroke}
              strokeWidth="10"
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-in-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-3xl font-bold ${text}`}>
              {isBalanceVisible ? `${isFinite(livingRatio) ? livingRatio.toFixed(0) : '∞'}%` : '••%'}
            </span>
          </div>
        </div>
        <p className="text-xs text-center text-mokafi-text-dark mt-3 max-w-xs">{message}</p>
      </div>

      <div className="border-t border-mokafi-border pt-3 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-mokafi-text-dark">Revenus:</span>
          <BalanceDisplay value={totalIncome} isVisible={isBalanceVisible} className="font-semibold text-emerald-400" />
        </div>
        <div className="flex justify-between">
          <span className="text-mokafi-text-dark">Dépenses:</span>
          <BalanceDisplay value={totalExpenses} isVisible={isBalanceVisible} className="font-semibold text-red-400" />
        </div>
      </div>
    </div>
  );
};