import React, { useMemo } from 'react';
import { Transaction, Debt, TransactionType, Loan } from '../types';
import { BalanceDisplay } from './BalanceDisplay';

interface FinancialScoreProps {
  isBalanceVisible: boolean;
  transactions: Transaction[];
  debts: Debt[];
  loans: Loan[];
  totalBalance: number;
}

// Fix: Define a specific type for status to prevent TypeScript from widening it to `string`.
type ScoreStatus = 'good' | 'warning' | 'danger';

const ScoreIndicator: React.FC<{ label: string; value: string; status: ScoreStatus }> = ({ label, value, status }) => {
  const statusColor = {
    good: 'text-emerald-400',
    warning: 'text-yellow-400',
    danger: 'text-red-400',
  }[status];

  return (
    <div className="bg-mokafi-black/30 p-4 rounded-lg text-center">
      <p className="text-sm text-mokafi-text-dark">{label}</p>
      <p className={`text-2xl font-bold ${statusColor}`}>{value}</p>
    </div>
  );
}

export const FinancialScore: React.FC<FinancialScoreProps> = ({ isBalanceVisible, transactions, debts, loans, totalBalance }) => {
  
  const { 
    score, 
    savingsRate, 
    debtToIncomeRatio,
    emergencyFundCoverage,
    scoreStatus,
    savingsStatus,
    dtiStatus,
    emergencyStatus,
    feedback
  } = useMemo(() => {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const recentTransactions = transactions.filter(t => new Date(t.date) > ninetyDaysAgo);

    const totalIncome = recentTransactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = recentTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyIncome = totalIncome / 3;
    const monthlyExpenses = totalExpense / 3;
    const monthlyLoanPayments = loans.reduce((sum, l) => sum + l.monthlyPayment, 0);

    // 1. Savings Rate
    const sRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : (monthlyIncome === 0 && monthlyExpenses > 0 ? -100 : 0);
    let savingsScore = 0;
    if (sRate >= 20) savingsScore = 40;
    else if (sRate >= 10) savingsScore = 30;
    else if (sRate >= 5) savingsScore = 20;
    else if (sRate >= 0) savingsScore = 10;
    else savingsScore = 0;

    // 2. Debt-to-Income Ratio
    const dti = monthlyIncome > 0 ? (monthlyLoanPayments / monthlyIncome) * 100 : (monthlyLoanPayments > 0 ? 100 : 0);
    let dtiScore = 0;
    if (dti <= 15) dtiScore = 40;
    else if (dti <= 25) dtiScore = 30;
    else if (dti <= 35) dtiScore = 20;
    else if (dti <= 45) dtiScore = 10;
    else dtiScore = 0;
    
    // 3. Emergency Fund
    const emergencyCoverage = monthlyExpenses > 0 ? totalBalance / monthlyExpenses : (totalBalance > 0 ? 6 : 0);
    let emergencyScore = 0;
    if (emergencyCoverage >= 3) emergencyScore = 20;
    else if (emergencyCoverage >= 1) emergencyScore = 10;
    else emergencyScore = 5;
    
    const finalScore = Math.round(savingsScore + dtiScore + emergencyScore);

    let currentFeedback = "";
    if (finalScore >= 80) currentFeedback = "Excellente santé financière ! Vous êtes sur la bonne voie pour l'indépendance financière.";
    else if (finalScore >= 60) currentFeedback = "Bonne situation. Continuez à optimiser votre épargne et à réduire vos dettes.";
    else if (finalScore >= 40) currentFeedback = "Situation moyenne. Concentrez-vous sur l'augmentation de votre taux d'épargne.";
    else currentFeedback = "Situation à risque. Il est crucial de revoir votre budget pour réduire les dépenses et les dettes.";

    // Fix: Explicitly type status variables to ensure they match the 'good' | 'warning' | 'danger' literal type.
    const scoreStatus: ScoreStatus = finalScore >= 70 ? 'good' : finalScore >= 40 ? 'warning' : 'danger';
    const savingsStatus: ScoreStatus = sRate >= 15 ? 'good' : sRate >= 5 ? 'warning' : 'danger';
    const dtiStatus: ScoreStatus = dti <= 25 ? 'good' : dti <= 40 ? 'warning' : 'danger';
    const emergencyStatus: ScoreStatus = emergencyCoverage >= 3 ? 'good' : emergencyCoverage >= 1 ? 'warning' : 'danger';

    return {
      score: finalScore,
      savingsRate: sRate,
      debtToIncomeRatio: dti,
      emergencyFundCoverage: emergencyCoverage,
      scoreStatus,
      savingsStatus,
      dtiStatus,
      emergencyStatus,
      feedback: currentFeedback
    };
  }, [transactions, debts, loans, totalBalance]);

  const scoreColor = {
    good: 'text-emerald-500',
    warning: 'text-yellow-500',
    danger: 'text-red-500',
  }[scoreStatus];

  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
      <div className="flex flex-col md:flex-row items-center justify-center md:space-x-8">
        <div className="relative w-40 h-40 mb-6 md:mb-0">
          <svg className="w-full h-full" viewBox="0 0 36 36">
            <path
              className="text-mokafi-black"
              strokeWidth="4"
              fill="none"
              stroke="currentColor"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={scoreColor}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              stroke="currentColor"
              strokeDasharray={`${score}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-5xl font-bold ${scoreColor}`}>{isBalanceVisible ? score : '••'}</span>
            <span className="text-sm text-mokafi-text-dark">/ 100</span>
          </div>
        </div>
        <div className="flex-grow grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
            <ScoreIndicator label="Taux d'Épargne" value={isBalanceVisible ? `${savingsRate.toFixed(0)}%` : '••%'} status={savingsStatus} />
            <ScoreIndicator label="Taux d'Endettement" value={isBalanceVisible ? `${debtToIncomeRatio.toFixed(0)}%` : '••%'} status={dtiStatus} />
            <ScoreIndicator label="Fonds d'Urgence" value={isBalanceVisible ? `${emergencyFundCoverage.toFixed(1)} mois` : '• mois'} status={emergencyStatus} />
        </div>
      </div>
       <div className="mt-6 border-t border-mokafi-border pt-4 text-center">
         <p className="text-sm text-mokafi-text-light">{feedback}</p>
         <p className="text-xs italic text-mokafi-text-dark mt-2">Calculs basés sur la moyenne des 3 derniers mois.</p>
       </div>
    </div>
  );
};