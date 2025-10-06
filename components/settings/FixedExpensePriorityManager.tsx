

import React, { useState, useMemo } from 'react';
import { FixedExpense, ExpensePriority } from '../../types';
import { PencilIcon } from '../icons/PencilIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { GripVerticalIcon } from '../icons/GripVerticalIcon';
import { EditFixedExpenseModal } from './EditFixedExpenseModal';

interface FixedExpensePriorityManagerProps {
    fixedExpenses: FixedExpense[];
    onFixedExpensesChange: (updatedExpenses: FixedExpense[]) => void;
}

const priorityColumns: { priority: ExpensePriority; title: string; color: string }[] = [
    { priority: ExpensePriority.URGENT, title: 'Urgente ⚠️', color: 'border-red-500/50' },
    { priority: ExpensePriority.HIGH, title: 'Prioritaire ⭐', color: 'border-yellow-500/50' },
    { priority: ExpensePriority.MEDIUM, title: 'Nécessaire ✅', color: 'border-blue-500/50' },
    { priority: ExpensePriority.LOW, title: 'Non Essentiel ⭕', color: 'border-slate-600' },
];

export const FixedExpensePriorityManager: React.FC<FixedExpensePriorityManagerProps> = ({ fixedExpenses, onFixedExpensesChange }) => {
    const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
    const [editingExpense, setEditingExpense] = useState<Partial<FixedExpense> | null>(null);

    const expensesByPriority = useMemo(() => {
        const grouped: { [key in ExpensePriority]: FixedExpense[] } = {
            [ExpensePriority.URGENT]: [],
            [ExpensePriority.HIGH]: [],
            [ExpensePriority.MEDIUM]: [],
            [ExpensePriority.LOW]: [],
        };
        fixedExpenses.forEach(expense => {
            grouped[expense.priority]?.push(expense);
        });
        return grouped;
    }, [fixedExpenses]);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
        setDraggedItemId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newPriority: ExpensePriority) => {
        e.preventDefault();
        if (draggedItemId) {
            const updatedExpenses = fixedExpenses.map(expense => 
                expense.id === draggedItemId ? { ...expense, priority: newPriority } : expense
            );
            onFixedExpensesChange(updatedExpenses);
            setDraggedItemId(null);
        }
    };
    
    const handleAdd = (priority: ExpensePriority) => {
        setEditingExpense({ name: '', amount: 0, category: 'Non classé', priority, isEnabled: true, dayOfMonth: 1, remindersEnabled: true });
    };

    const handleEdit = (expense: FixedExpense) => {
        setEditingExpense(expense);
    };
    
    const handleDelete = (id: string) => {
        if (window.confirm("Supprimer cette dépense fixe ?")) {
            onFixedExpensesChange(fixedExpenses.filter(fe => fe.id !== id));
        }
    };
    
    const handleSave = (expenseToSave: Partial<FixedExpense>) => {
        if (expenseToSave.id) { // Update
            onFixedExpensesChange(fixedExpenses.map(fe => fe.id === expenseToSave.id ? expenseToSave as FixedExpense : fe));
        } else { // Add
            const newExpense: FixedExpense = { ...expenseToSave, id: `fix-${Date.now()}` } as FixedExpense;
            onFixedExpensesChange([...fixedExpenses, newExpense]);
        }
        setEditingExpense(null);
    };

    return (
        <>
            {editingExpense && (
                <EditFixedExpenseModal 
                    expense={editingExpense}
                    onSave={handleSave}
                    onClose={() => setEditingExpense(null)}
                />
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                {priorityColumns.map(({ priority, title, color }) => (
                    <div
                        key={priority}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, priority)}
                        className={`bg-slate-800/50 rounded-lg p-3 space-y-2 border-t-4 ${color}`}
                    >
                        <h4 className="font-bold text-center text-gray-200">{title}</h4>
                        <div className="min-h-[100px] space-y-2">
                            {(expensesByPriority[priority] || []).map(expense => (
                                <div
                                    key={expense.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, expense.id)}
                                    className="bg-slate-700 p-2 rounded-md flex items-center justify-between cursor-grab active:cursor-grabbing group"
                                >
                                    <div className="flex items-center space-x-2">
                                        <GripVerticalIcon className="w-5 h-5 text-slate-500"/>
                                        <div>
                                            <p className="text-sm font-medium text-gray-300">{expense.name}</p>
                                            <p className="text-xs text-gray-400">
                                                {expense.amount.toLocaleString('fr-FR')} MGA
                                                {expense.dayOfMonth && ` • Jour ${expense.dayOfMonth}`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit(expense)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button>
                                        <button onClick={() => handleDelete(expense.id)} className="p-1 text-red-500 hover:text-red-400"><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => handleAdd(priority)} className="w-full text-sm text-center py-2 text-emerald-400 hover:bg-slate-700/50 rounded-md transition-colors">
                            + Ajouter
                        </button>
                    </div>
                ))}
            </div>
        </>
    );
};