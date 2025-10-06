
import React from 'react';
import { Debt, DebtStatus, DebtType } from '../types';
import { BalanceDisplay } from './BalanceDisplay';
import { TrashIcon } from './icons/TrashIcon';

interface DebtListProps {
  debts: Debt[];
  isBalanceVisible: boolean;
  onDelete: (debtId: string) => void;
}

const StatusIndicator: React.FC<{ status: DebtStatus }> = ({ status }) => {
  const styles = {
    [DebtStatus.IN_PROGRESS]: 'bg-blue-900 text-blue-300',
    [DebtStatus.LATE]: 'bg-red-900 text-red-300',
    [DebtStatus.PAID]: 'bg-green-900 text-green-300',
  };
  return <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}>{status}</span>;
}


export const DebtList: React.FC<DebtListProps> = ({ debts, isBalanceVisible, onDelete }) => {
  if (debts.length === 0) {
    return <div className="text-center py-10 text-gray-400">Aucune dette ou créance enregistrée.</div>;
  }
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-white">Suivi des Dettes & Créances</h3>
      <ul className="divide-y divide-slate-700">
        {debts.map(debt => (
          <li key={debt.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className={`font-semibold ${debt.type === DebtType.DEBT ? 'text-red-500' : 'text-emerald-500'}`}>
                {debt.type}: {debt.contact}
              </p>
              <p className="text-sm text-gray-400">
                Échéance: {new Date(debt.dueDate).toLocaleDateString('fr-FR')}
              </p>
            </div>
            <div className="flex items-center space-x-4">
                <StatusIndicator status={debt.status} />
                <p className="font-semibold text-gray-100">
                    <BalanceDisplay value={debt.amount} isVisible={isBalanceVisible} />
                </p>
                <button onClick={() => onDelete(debt.id)} className="text-red-500 hover:text-red-400 p-1 rounded-full transition-colors">
                    <TrashIcon className="w-4 h-4" />
                </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};