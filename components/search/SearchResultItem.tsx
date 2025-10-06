import React from 'react';
import { SearchResult, TransactionType, DebtType } from '../../types';
import { BalanceDisplay } from '../BalanceDisplay';
import { ArrowLeftRightIcon } from '../icons/ArrowLeftRightIcon';
import { FolderIcon } from '../icons/FolderIcon';
import { DocumentChartBarIcon } from '../icons/DocumentChartBarIcon';
import { QuestionMarkCircleIcon } from '../icons/QuestionMarkCircleIcon';
import { ArrowUpIcon } from '../icons/ArrowUpIcon';
import { ArrowDownIcon } from '../icons/ArrowDownIcon';

interface SearchResultItemProps {
  item: SearchResult;
  isBalanceVisible: boolean;
}

const ResultIcon: React.FC<{ item: SearchResult }> = ({ item }) => {
    const iconClass = "w-5 h-5 text-mokafi-text-dark";
    switch(item.type) {
        case 'Transaction':
            const tx = item.originalItem as import('../../types').Transaction;
            if (tx.type === TransactionType.EXPENSE) {
                return <ArrowUpIcon className="w-5 h-5 text-red-500" />;
            }
            return <ArrowDownIcon className="w-5 h-5 text-emerald-500" />;
        case 'Project':
            return <FolderIcon className={iconClass} />;
        case 'Debt':
        case 'Loan':
            return <DocumentChartBarIcon className={iconClass} />;
        default:
            return <QuestionMarkCircleIcon className={iconClass} />;
    }
}

const getAmount = (item: SearchResult) => {
    switch(item.type) {
        case 'Transaction':
            const tx = item.originalItem as import('../../types').Transaction;
            return { value: tx.amount, type: tx.type };
        case 'Debt':
             const debt = item.originalItem as import('../../types').Debt;
             return { value: debt.amount, type: debt.type === DebtType.DEBT ? TransactionType.EXPENSE : TransactionType.INCOME };
        case 'Project':
            const proj = item.originalItem as import('../../types').Project;
            return { value: proj.currentAmount, type: null, target: proj.targetAmount };
        case 'Loan':
            const loan = item.originalItem as import('../../types').Loan;
            return { value: loan.amountPaid, type: null, target: loan.totalAmount };
        default:
            return null;
    }
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ item, isBalanceVisible }) => {
    const amountInfo = getAmount(item);
    
    return (
        <li>
            <a href="#" className="flex items-center justify-between p-2 hover:bg-mokafi-slate-hover rounded-lg transition-colors">
                <div className="flex items-center space-x-3 truncate">
                    <div className="flex-shrink-0">
                        <ResultIcon item={item} />
                    </div>
                    <div className="truncate">
                        <p className="text-mokafi-text-light font-semibold truncate">{item.title}</p>
                        <p className="text-xs text-mokafi-text-dark truncate">{item.details}</p>
                    </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                    {amountInfo && (
                        <p className={`text-sm font-semibold ${
                            amountInfo.type === TransactionType.EXPENSE ? 'text-red-400' :
                            amountInfo.type === TransactionType.INCOME ? 'text-emerald-400' : 'text-mokafi-text-light'
                        }`}>
                           <BalanceDisplay value={amountInfo.value} isVisible={isBalanceVisible} />
                           {amountInfo.target && isBalanceVisible ? ` / ${amountInfo.target.toLocaleString('fr-FR')}` : ''}
                        </p>
                    )}
                    <p className="text-xs text-mokafi-text-dark">{new Date(item.date).toLocaleDateString('fr-FR')}</p>
                </div>
            </a>
        </li>
    )
}
