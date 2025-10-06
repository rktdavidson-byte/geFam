import React, { useMemo } from 'react';
import { Transaction, TransactionType, ExpensePriority, Category } from '../types';
import { BalanceDisplay } from './BalanceDisplay';

interface TransactionHeatmapProps {
  transactions: Transaction[];
  isBalanceVisible: boolean;
  expenseCategories: Category[];
}

// Order priorities logically for display
const PRIORITY_ORDER: ExpensePriority[] = [
    ExpensePriority.URGENT,
    ExpensePriority.HIGH,
    ExpensePriority.MEDIUM,
    ExpensePriority.LOW,
];

// Short names for headers
const PRIORITY_SHORT_NAMES: { [key in ExpensePriority]: string } = {
    [ExpensePriority.URGENT]: 'Urg.',
    [ExpensePriority.HIGH]: 'Prio.',
    [ExpensePriority.MEDIUM]: 'Néc.',
    [ExpensePriority.LOW]: 'N.Ess.',
};


export const TransactionHeatmap: React.FC<TransactionHeatmapProps> = ({ transactions, isBalanceVisible, expenseCategories }) => {
    
    const { matrix, rowTotals, colTotals, grandTotal, maxValue, sortedCategories } = useMemo(() => {
        const expenseTransactions = transactions.filter(t => t.type === TransactionType.EXPENSE);
        const dataMatrix: { [cat: string]: { [pri in ExpensePriority]?: number } } = {};
        let maxVal = 0;

        const allCategoryNames = expenseCategories.map(c => c.name);

        for (const tx of expenseTransactions) {
            const category = tx.category;
            const priority = tx.priority || ExpensePriority.MEDIUM; // Default priority if not set

            if (!dataMatrix[category]) {
                dataMatrix[category] = {};
            }
            if (!dataMatrix[category]![priority]) {
                dataMatrix[category]![priority] = 0;
            }
            dataMatrix[category]![priority]! += tx.amount;
            if (dataMatrix[category]![priority]! > maxVal) {
                maxVal = dataMatrix[category]![priority]!;
            }
        }
        
        const rTotals: { [cat: string]: number } = {};
        for (const category of allCategoryNames) {
            rTotals[category] = PRIORITY_ORDER.reduce((sum, priority) => sum + (dataMatrix[category]?.[priority] || 0), 0);
        }

        const sCategories = [...allCategoryNames].sort((a, b) => (rTotals[b] || 0) - (rTotals[a] || 0));

        const cTotals: { [pri in ExpensePriority]?: number } = {};
        for (const priority of PRIORITY_ORDER) {
            cTotals[priority] = allCategoryNames.reduce((sum, category) => sum + (dataMatrix[category]?.[priority] || 0), 0);
        }

        const gTotal = Object.values(rTotals).reduce((sum, val) => (sum || 0) + (val || 0), 0) || 0;

        return { matrix: dataMatrix, rowTotals: rTotals, colTotals: cTotals, grandTotal: gTotal, maxValue: maxVal, sortedCategories: sCategories };
    }, [transactions, expenseCategories]);
    
    const getCellOpacity = (value: number) => {
        if (maxValue === 0 || value === 0) return 0;
        // Use a non-linear scale to make smaller values more visible
        return Math.max(0.15, Math.pow(value / maxValue, 0.7));
    };
    
    const formatAmount = (value: number) => {
        if (value === 0) return '0';
        if (value < 1000) return value.toLocaleString('fr-FR', {maximumFractionDigits: 0});
        return `${(value / 1000).toFixed(1)}k`;
    };

    if (grandTotal === 0) {
        return (
            <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
                <h3 className="text-lg font-semibold text-mokafi-text-light mb-2">Matrice des Dépenses</h3>
                <p className="text-sm text-mokafi-text-dark">Aucune dépense à analyser pour le moment.</p>
            </div>
        );
    }

    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-4 rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold text-mokafi-text-light mb-4 px-2">Matrice des Dépenses</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                    <thead className="text-xs text-mokafi-text-dark uppercase">
                        <tr>
                            <th scope="col" className="p-2 font-medium">Catégorie</th>
                            {PRIORITY_ORDER.map(p => <th key={p} scope="col" className="p-2 text-center font-medium">{PRIORITY_SHORT_NAMES[p]}</th>)}
                            <th scope="col" className="p-2 text-right font-medium">Total</th>
                        </tr>
                    </thead>
                    <tbody className="text-mokafi-text-light">
                        {sortedCategories.map(category => {
                            const total = rowTotals[category] || 0;
                            if (total === 0) return null; // Hide categories with no expenses
                            return (
                                <tr key={category} className="border-b border-mokafi-border last:border-b-0">
                                    <th scope="row" className="p-2 font-medium whitespace-nowrap">{category}</th>
                                    {PRIORITY_ORDER.map(priority => {
                                        const value = matrix[category]?.[priority] || 0;
                                        return (
                                            <td key={priority} className="p-1 text-center transition-colors duration-300" style={{ backgroundColor: `rgba(16, 185, 129, ${getCellOpacity(value)})`, borderRadius: '4px' }}>
                                                <div className="font-mono text-xs font-semibold">{isBalanceVisible ? formatAmount(value) : '•'}</div>
                                                {isBalanceVisible && value > 0 && total > 0 && (
                                                    <div className="text-[10px] text-gray-300 leading-tight">{((value / total) * 100).toFixed(0)}%</div>
                                                )}
                                            </td>
                                        )
                                    })}
                                    <td className="p-2 text-right font-semibold bg-mokafi-slate-hover/50">
                                        <div className="flex flex-col items-end">
                                            <span>{isBalanceVisible ? total.toLocaleString('fr-FR') : '••••'}</span>
                                            <span className="text-xs font-normal text-mokafi-text-dark">{((total / grandTotal) * 100).toFixed(0)}%</span>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                    <tfoot className="text-mokafi-text-light font-semibold">
                         <tr className="border-t-2 border-mokafi-border">
                            <th scope="row" className="p-2 pt-3">Total</th>
                            {PRIORITY_ORDER.map(priority => {
                                const total = colTotals[priority] || 0;
                                return (
                                    <td key={priority} className="p-2 pt-3 text-center bg-mokafi-slate-hover/50">
                                         <div className="flex flex-col items-center">
                                            <span>{isBalanceVisible ? total.toLocaleString('fr-FR') : '••••'}</span>
                                            <span className="text-xs font-normal text-mokafi-text-dark">{grandTotal > 0 ? ((total / grandTotal) * 100).toFixed(0) : 0}%</span>
                                        </div>
                                    </td>
                                )
                            })}
                            <td className="p-2 pt-3 text-right bg-mokafi-slate-hover/50">
                                <div className="flex flex-col items-end">
                                    <BalanceDisplay value={grandTotal} isVisible={isBalanceVisible} />
                                    <span className="text-xs font-normal text-mokafi-text-dark">100%</span>
                                </div>
                            </td>
                         </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};