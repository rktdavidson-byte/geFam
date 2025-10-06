import React, { useMemo, useState } from 'react';
import { Transaction, TransactionType, ExpensePriority, ExpenseKind } from '../types';
import { BalanceDisplay } from './BalanceDisplay';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { BoltIcon } from './icons/BoltIcon';
import { LockClosedIcon } from './icons/LockClosedIcon';
import { ArrowLeftRightIcon } from './icons/ArrowLeftRightIcon';
import { ScaleIcon } from './icons/ScaleIcon';

interface CollapsibleSectionProps {
  title: string;
  total: number;
  isVisible: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, total, isVisible, icon, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="bg-mokafi-black/30 rounded-lg">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-3 text-left"
            >
                <div className="flex items-center space-x-3">
                    <div className="text-mokafi-text-dark">{icon}</div>
                    <span className="font-semibold text-mokafi-text-light">{title}</span>
                </div>
                <div className="flex items-center space-x-3">
                    <BalanceDisplay value={total} isVisible={isVisible} className="font-semibold text-mokafi-text-light" />
                    <ChevronDownIcon className={`w-5 h-5 text-mokafi-text-dark transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </div>
            </button>
            {isOpen && (
                <div className="px-4 pb-3">
                    {children}
                </div>
            )}
        </div>
    );
};

const ExpenseList: React.FC<{ items: { name: string; amount: number }[], isVisible: boolean }> = ({ items, isVisible }) => {
    if (items.length === 0) {
        return <p className="text-xs text-mokafi-text-dark italic py-1 px-2">Aucune dépense dans cette catégorie.</p>;
    }

    return (
        <ul className="space-y-1">
            {items.map(item => (
                <li key={item.name} className="flex justify-between items-center text-sm p-1 bg-mokafi-slate/50 rounded">
                    <span className="text-mokafi-text-dark">{item.name}</span>
                    <BalanceDisplay value={item.amount} isVisible={isVisible} className="font-mono text-mokafi-text-light" />
                </li>
            ))}
        </ul>
    );
};


export const ExpenseStructure: React.FC<{ transactions: Transaction[], isBalanceVisible: boolean }> = ({ transactions, isBalanceVisible }) => {
    
    const { urgences, fixes, variables } = useMemo(() => {
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        const currentMonthExpenses = transactions.filter(t => 
            t.type === TransactionType.EXPENSE && new Date(t.date) >= currentMonthStart
        );
        
        const urgencesTx = currentMonthExpenses.filter(t => t.priority === ExpensePriority.URGENT);
        const otherExpenses = currentMonthExpenses.filter(t => t.priority !== ExpensePriority.URGENT);

        const fixesTx = otherExpenses.filter(t => t.kind === ExpenseKind.FIXED);
        const variablesTx = otherExpenses.filter(t => t.kind === ExpenseKind.REGULAR || t.kind === ExpenseKind.OCCASIONAL || !t.kind);
        
        return { urgences: urgencesTx, fixes: fixesTx, variables: variablesTx };
    }, [transactions]);
    
    const isEssentiel = (tx: Transaction) => tx.isObligatory || tx.priority === ExpensePriority.HIGH || tx.priority === ExpensePriority.MEDIUM;
    
    const aggregateByCategory = (txs: Transaction[]) => {
        const byCategory = new Map<string, number>();
        for (const tx of txs) {
            byCategory.set(tx.category, (byCategory.get(tx.category) || 0) + tx.amount);
        }
        return Array.from(byCategory.entries()).map(([name, amount]) => ({ name, amount })).sort((a,b) => b.amount - a.amount);
    };
    
    const { totalUrgences, aggregatedUrgences } = useMemo(() => ({
        totalUrgences: urgences.reduce((sum, tx) => sum + tx.amount, 0),
        aggregatedUrgences: aggregateByCategory(urgences),
    }), [urgences]);

    const { totalFixes, aggregatedFixesEssentiel, aggregatedFixesOptionnel } = useMemo(() => ({
        totalFixes: fixes.reduce((sum, tx) => sum + tx.amount, 0),
        aggregatedFixesEssentiel: aggregateByCategory(fixes.filter(isEssentiel)),
        aggregatedFixesOptionnel: aggregateByCategory(fixes.filter(tx => !isEssentiel(tx))),
    }), [fixes]);
    
    const { totalVariables, aggregatedVariablesEssentiel, aggregatedVariablesOptionnel } = useMemo(() => ({
        totalVariables: variables.reduce((sum, tx) => sum + tx.amount, 0),
        aggregatedVariablesEssentiel: aggregateByCategory(variables.filter(isEssentiel)),
        aggregatedVariablesOptionnel: aggregateByCategory(variables.filter(tx => !isEssentiel(tx))),
    }), [variables]);

    if ([totalUrgences, totalFixes, totalVariables].every(t => t === 0)) {
         return (
            <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg">
                 <div className="flex items-center space-x-3 mb-2">
                    <ScaleIcon className="w-5 h-5 text-mokafi-text-dark" />
                    <h3 className="text-lg font-semibold text-mokafi-text-light">Structure des Dépenses</h3>
                </div>
                <p className="text-sm text-mokafi-text-dark">Aucune dépense ce mois-ci pour analyser la structure.</p>
            </div>
        );
    }
    
    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-4 rounded-xl shadow-lg space-y-3">
             <div className="flex items-center space-x-3 px-2">
                <ScaleIcon className="w-5 h-5 text-mokafi-text-dark" />
                <h3 className="text-lg font-semibold text-mokafi-text-light">Structure des Dépenses</h3>
            </div>

            {urgences.length > 0 && (
                <CollapsibleSection title="Urgences" total={totalUrgences} isVisible={isBalanceVisible} icon={<BoltIcon className="w-5 h-5"/>} defaultOpen>
                    <ExpenseList items={aggregatedUrgences} isVisible={isBalanceVisible} />
                </CollapsibleSection>
            )}

            {fixes.length > 0 && (
                <CollapsibleSection title="Dépenses Fixes" total={totalFixes} isVisible={isBalanceVisible} icon={<LockClosedIcon className="w-5 h-5"/>}>
                    <div className="space-y-2 border-l-2 border-blue-500/50 pl-3 ml-1 py-1">
                        <h4 className="text-xs font-bold uppercase text-mokafi-text-dark">Essentielles</h4>
                        <ExpenseList items={aggregatedFixesEssentiel} isVisible={isBalanceVisible} />
                    </div>
                    <div className="space-y-2 border-l-2 border-slate-600 pl-3 ml-1 py-1 mt-2">
                        <h4 className="text-xs font-bold uppercase text-mokafi-text-dark">Optionnelles</h4>
                        <ExpenseList items={aggregatedFixesOptionnel} isVisible={isBalanceVisible} />
                    </div>
                </CollapsibleSection>
            )}

            {variables.length > 0 && (
                <CollapsibleSection title="Dépenses Variables" total={totalVariables} isVisible={isBalanceVisible} icon={<ArrowLeftRightIcon className="w-5 h-5"/>}>
                     <div className="space-y-2 border-l-2 border-blue-500/50 pl-3 ml-1 py-1">
                        <h4 className="text-xs font-bold uppercase text-mokafi-text-dark">Essentielles</h4>
                        <ExpenseList items={aggregatedVariablesEssentiel} isVisible={isBalanceVisible} />
                    </div>
                    <div className="space-y-2 border-l-2 border-slate-600 pl-3 ml-1 py-1 mt-2">
                        <h4 className="text-xs font-bold uppercase text-mokafi-text-dark">Optionnelles</h4>
                        <ExpenseList items={aggregatedVariablesOptionnel} isVisible={isBalanceVisible} />
                    </div>
                </CollapsibleSection>
            )}
        </div>
    );
};