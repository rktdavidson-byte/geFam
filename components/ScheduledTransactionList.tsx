
import React from 'react';
import { ScheduledTransaction, ScheduledTransactionStatus } from '../types';
import { BalanceDisplay } from './BalanceDisplay';
import { TrashIcon } from './icons/TrashIcon';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';

interface ScheduledTransactionListProps {
  scheduledTransactions: ScheduledTransaction[];
  isBalanceVisible: boolean;
  onDelete: (id: string) => void;
}

export const ScheduledTransactionList: React.FC<ScheduledTransactionListProps> = ({ scheduledTransactions, isBalanceVisible, onDelete }) => {
  const pendingTransactions = scheduledTransactions.filter(
    t => t.status === ScheduledTransactionStatus.PENDING
  );

  if (pendingTransactions.length === 0) {
    return null;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-white">Dépenses Programmées en Attente</h3>
      <ul className="divide-y divide-slate-700">
        {pendingTransactions.map(st => (
          <li key={st.id} className="py-3 flex flex-wrap items-center justify-between gap-4 group">
            <div className="flex items-center space-x-3">
              <CalendarDaysIcon className="w-5 h-5 text-mokafi-purple" />
              <div>
                <p className="font-semibold text-gray-100">{st.description}</p>
                <p className="text-sm text-gray-400">
                  Prévu pour le: {new Date(st.executionDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <p className="font-semibold text-red-400">
                <BalanceDisplay value={st.amount} isVisible={isBalanceVisible} />
              </p>
              <button
                onClick={() => onDelete(st.id)}
                className="text-red-500 hover:text-red-400 p-1 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Annuler la dépense programmée"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
