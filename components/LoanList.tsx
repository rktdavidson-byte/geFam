import React from 'react';
import { Loan } from '../types';
import { BalanceDisplay } from './BalanceDisplay';
import { DocumentChartBarIcon } from './icons/DocumentChartBarIcon';
import { TrashIcon } from './icons/TrashIcon';

interface LoanListProps {
  loans: Loan[];
  isBalanceVisible: boolean;
  onDelete: (loanId: string) => void;
}

const LoanCard: React.FC<{ loan: Loan; isBalanceVisible: boolean; onDelete: (loanId: string) => void; }> = ({ loan, isBalanceVisible, onDelete }) => {
    const progress = loan.totalAmount > 0 ? (loan.amountPaid / loan.totalAmount) * 100 : 0;
    const remainingAmount = loan.totalAmount - loan.amountPaid;

    const Stat: React.FC<{label: string, children: React.ReactNode}> = ({label, children}) => (
        <div>
            <p className="text-xs text-gray-400">{label}</p>
            <p className="font-semibold text-gray-100 text-sm">{children}</p>
        </div>
    );

    return (
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <div className="flex flex-wrap justify-between items-start mb-3 gap-2">
                <div>
                    <h4 className="font-bold text-lg text-white">{loan.name}</h4>
                    <p className="text-sm text-gray-400">{loan.institution}</p>
                </div>
                <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-900 text-blue-300">En cours</span>
                    <button onClick={() => onDelete(loan.id)} className="text-red-500 hover:text-red-400 p-1 rounded-full transition-colors">
                        <TrashIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1 mb-3">
                <div className="flex justify-between text-sm font-medium text-gray-300">
                    <span>Progression</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2.5">
                    <div className="bg-indigo-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="text-right text-xs text-gray-400">
                    <BalanceDisplay value={loan.amountPaid} isVisible={isBalanceVisible} /> / <BalanceDisplay value={loan.totalAmount} isVisible={isBalanceVisible} />
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 border-t border-slate-700 pt-3">
                <Stat label="Montant Restant"><BalanceDisplay value={remainingAmount} isVisible={isBalanceVisible} /></Stat>
                <Stat label="Taux d'intérêt">{loan.interestRate}%</Stat>
                <Stat label="Mensualité"><BalanceDisplay value={loan.monthlyPayment} isVisible={isBalanceVisible} /></Stat>
                <Stat label="Date de début">{new Date(loan.startDate).toLocaleDateString('fr-FR')}</Stat>
                <Stat label="Date de fin">{new Date(loan.endDate).toLocaleDateString('fr-FR')}</Stat>
                <Stat label="Prochaine échéance">{new Date(loan.nextDueDate).toLocaleDateString('fr-FR')}</Stat>
            </div>
        </div>
    );
};

export const LoanList: React.FC<LoanListProps> = ({ loans, isBalanceVisible, onDelete }) => {
    if (loans.length === 0) {
        return (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md flex flex-col items-center justify-center min-h-[200px]">
                <DocumentChartBarIcon className="w-8 h-8 text-slate-500 mb-2" />
                <h3 className="text-lg font-semibold text-white">Suivi des Emprunts</h3>
                <p className="text-gray-400 mt-2">Aucun emprunt enregistré.</p>
            </div>
        );
    }

  return (
     <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-white">Suivi des Emprunts</h3>
       <div className="space-y-4">
        {loans.map(loan => (
            <LoanCard key={loan.id} loan={loan} isBalanceVisible={isBalanceVisible} onDelete={onDelete} />
        ))}
      </div>
     </div>
  );
};