import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, Account, ExpensePriority, ExpenseNature } from '../types';
import { ArrowDownIcon } from './icons/ArrowDownIcon';
import { ArrowUpIcon } from './icons/ArrowUpIcon';
import { CategoryIcon } from './CategoryIcon';
import { BoltIcon } from './icons/BoltIcon';
import { ExclamationTriangleIcon } from './icons/ExclamationTriangleIcon';
import { ShoppingBagIcon } from './icons/ShoppingBagIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { PencilIcon } from './icons/PencilIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SortAscendingIcon } from './icons/SortAscendingIcon';
import { SortDescendingIcon } from './icons/SortDescendingIcon';

interface RecentTransactionsProps {
  transactions: Transaction[];
  accounts: Account[];
  isBalanceVisible: boolean;
  title?: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (txId: string) => void;
  showDateFilter?: boolean;
  isDashboardView?: boolean;
}

type FilterType = 'all' | 'expense' | 'income';
type SortKey = 'date' | 'amount';
type SortDirection = 'asc' | 'desc';


const TransactionIcon: React.FC<{ type: TransactionType }> = ({ type }) => {
    const isExpense = type === TransactionType.EXPENSE;
    return (
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isExpense ? 'bg-red-500/10' : 'bg-emerald-500/10'}`}>
            {isExpense 
                ? <ArrowUpIcon className="w-5 h-5 text-red-500" /> 
                : <ArrowDownIcon className="w-5 h-5 text-emerald-500" />}
        </div>
    );
}

const ExpenseIndicators: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
    if (transaction.type !== TransactionType.EXPENSE) return null;

    return (
        <div className="flex items-center space-x-3 text-xs text-mokafi-text-dark mt-1.5">
            <span>{new Date(transaction.date).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}</span>
            <div className="flex items-center space-x-2">
                {transaction.isObligatory && <span title="Dépense Obligatoire"><ShieldCheckIcon className="w-3.5 h-3.5 text-cyan-400" /></span>}
                {transaction.nature === ExpenseNature.PASSIVE && <span title="Dépense Passive"><ShoppingBagIcon className="w-3.5 h-3.5 text-purple-400" /></span>}
                {transaction.nature === ExpenseNature.ACTIVE && <span title="Dépense Active"><BriefcaseIcon className="w-3.5 h-3.5 text-blue-400" /></span>}
                {transaction.priority === ExpensePriority.URGENT && <span title="Urgent"><BoltIcon className="w-3.5 h-3.5 text-red-400" /></span>}
                {transaction.priority === ExpensePriority.HIGH && <span title="Prioritaire"><ExclamationTriangleIcon className="w-3.5 h-3.5 text-orange-400" /></span>}
            </div>
        </div>
    )
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({ transactions, accounts, isBalanceVisible, title, onEdit, onDelete, showDateFilter = false, isDashboardView = false }) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'date', direction: 'desc' });
  
  const thirtyDaysAgo = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().slice(0, 10);
  }, []);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [startDate, setStartDate] = useState(thirtyDaysAgo);
  const [endDate, setEndDate] = useState(today);

  const getAccountName = (accountId: string) => {
    return accounts.find(acc => acc.id === accountId)?.name || 'Compte inconnu';
  }
  
  const availableCategories = useMemo(() => {
    const allCats = transactions.map(t => t.category);
    return ['all', ...Array.from(new Set(allCats)).sort()];
  }, [transactions]);

  const processedTransactions = useMemo(() => {
    let items = [...transactions];

    if (showDateFilter) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      
      items = items.filter(t => {
        const txDate = new Date(t.date);
        return txDate >= start && txDate <= end;
      });
    }

    if (filter !== 'all') {
      const typeToFilter = filter === 'expense' ? TransactionType.EXPENSE : TransactionType.INCOME;
      items = items.filter(t => t.type === typeToFilter);
    }
    
    if (!isDashboardView && categoryFilter !== 'all') {
      items = items.filter(t => t.category === categoryFilter);
    }

    items.sort((a, b) => {
      if (!isDashboardView && sortConfig.key === 'amount') {
        const comparison = a.amount - b.amount;
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      }
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      const comparison = dateA - dateB;
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
    
    if (isDashboardView) {
      return items.slice(0, 6);
    }
    
    return items;
  }, [transactions, filter, categoryFilter, sortConfig, showDateFilter, startDate, endDate, isDashboardView]);
  
  const handleSort = (key: SortKey) => {
    if (isDashboardView) return;
    setSortConfig(prev => {
        if (prev.key === key) {
            return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
        }
        return { key, direction: 'desc' };
    });
  };

  const FilterButton: React.FC<{ filterType: FilterType; children: React.ReactNode }> = ({ filterType, children }) => (
    <button
      onClick={() => setFilter(filterType)}
      className={`px-3 py-1 text-sm rounded-full transition-colors ${
        filter === filterType
          ? 'bg-mokafi-emerald text-white font-semibold'
          : 'bg-transparent text-mokafi-text-dark hover:bg-mokafi-slate-hover hover:text-white'
      }`}
    >
      {children}
    </button>
  );
  
  const SortButton: React.FC<{ sortKey: SortKey; children: React.ReactNode }> = ({ sortKey, children }) => (
    <button
        onClick={() => handleSort(sortKey)}
        className="flex items-center space-x-1 px-3 py-1 text-sm bg-mokafi-black text-mokafi-text-dark hover:text-white rounded-full"
    >
        <span>{children}</span>
        {sortConfig.key === sortKey && (
            sortConfig.direction === 'asc' 
                ? <SortAscendingIcon className="w-4 h-4 text-mokafi-emerald" /> 
                : <SortDescendingIcon className="w-4 h-4 text-mokafi-emerald" />
        )}
    </button>
  );

  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <h3 className="text-lg font-semibold text-mokafi-text-light">{title || 'Transactions Récentes'}</h3>
      </div>
      
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2 mb-4 border-b border-mokafi-border pb-4">
          {showDateFilter && (
            <>
              <div>
                <label className="block text-xs font-medium text-mokafi-text-dark mb-1">Du</label>
                <input 
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-1.5 text-sm bg-mokafi-slate-hover text-mokafi-text-light rounded-md border-none focus:ring-2 focus:ring-mokafi-emerald"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-mokafi-text-dark mb-1">Au</label>
                <input 
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-1.5 text-sm bg-mokafi-slate-hover text-mokafi-text-light rounded-md border-none focus:ring-2 focus:ring-mokafi-emerald"
                />
              </div>
            </>
          )}
          <div className="flex items-center space-x-1 bg-mokafi-black p-1 rounded-full">
                <FilterButton filterType="all">Tout</FilterButton>
                <FilterButton filterType="expense">Dépenses</FilterButton>
                <FilterButton filterType="income">Revenus</FilterButton>
            </div>
            {!isDashboardView && (
              <>
                <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="px-3 py-1.5 text-sm bg-mokafi-black text-mokafi-text-dark hover:text-white rounded-full border-none focus:ring-2 focus:ring-mokafi-emerald"
                >
                    {availableCategories.map(cat => (
                        <option key={cat} value={cat}>{cat === 'all' ? 'Toutes les catégories' : cat}</option>
                    ))}
                </select>
                <div className="flex items-center space-x-1 p-1 rounded-full">
                    <SortButton sortKey="date">Date</SortButton>
                    <SortButton sortKey="amount">Montant</SortButton>
                </div>
              </>
            )}
      </div>

      <ul className="divide-y divide-mokafi-border">
        {processedTransactions.map(tx => (
          <li key={tx.id} className="py-4 flex items-center justify-between group">
            <div className="flex items-center space-x-4">
              <TransactionIcon type={tx.type} />
              <div>
                <p className="font-semibold text-mokafi-text-light">{tx.description}</p>
                <div className="flex items-center text-sm text-mokafi-text-dark">
                    <CategoryIcon category={tx.category} className="w-4 h-4 mr-1.5" />
                    <span>{tx.category}{tx.subCategory ? ` > ${tx.subCategory}` : ''} &bull; {getAccountName(tx.accountId)}</span>
                </div>
                <ExpenseIndicators transaction={tx} />
              </div>
            </div>
            <div className="flex items-center space-x-3">
                <div className="text-right flex-shrink-0">
                    <p className={`font-semibold ${tx.type === TransactionType.EXPENSE ? 'text-red-500' : 'text-emerald-500'}`}>
                    {tx.type === TransactionType.EXPENSE ? '-' : '+'}
                    {isBalanceVisible ? tx.amount.toLocaleString('fr-FR') : '••••••'} MGA
                    </p>
                    <p className="text-xs text-mokafi-text-dark mt-1">
                        {new Date(tx.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </p>
                </div>
                <div className="flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={() => onEdit(tx)} className="p-1.5 text-blue-400 hover:bg-mokafi-slate-hover rounded-full" aria-label="Modifier"><PencilIcon className="w-4 h-4" /></button>
                     <button onClick={() => onDelete(tx.id)} className="p-1.5 text-red-500 hover:bg-mokafi-slate-hover rounded-full" aria-label="Supprimer"><TrashIcon className="w-4 h-4" /></button>
                </div>
            </div>
          </li>
        ))}
         {processedTransactions.length === 0 && (
          <li className="py-8 text-center text-mokafi-text-dark">Aucune transaction à afficher pour les filtres actuels.</li>
        )}
      </ul>
    </div>
  );
};