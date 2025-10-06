

import React, { useState, useEffect } from 'react';
import { FixedExpense } from '../../types';

interface EditFixedExpenseModalProps {
    expense: Partial<FixedExpense>;
    onSave: (expense: Partial<FixedExpense>) => void;
    onClose: () => void;
}

export const EditFixedExpenseModal: React.FC<EditFixedExpenseModalProps> = ({ expense, onSave, onClose }) => {
    const [localExpense, setLocalExpense] = useState<Partial<FixedExpense>>(expense);

    useEffect(() => {
        setLocalExpense(expense);
    }, [expense]);

    const handleSave = () => {
        if (!localExpense.name || !localExpense.amount || localExpense.amount <= 0 || !localExpense.dayOfMonth || localExpense.dayOfMonth < 1 || localExpense.dayOfMonth > 31) {
            alert("Nom, montant et un jour valide (1-31) sont requis.");
            return;
        }
        onSave(localExpense);
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setLocalExpense(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
        }));
    };

    const inputStyles = "w-full px-3 py-2 text-sm bg-slate-800 border border-slate-600 rounded-md text-white";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-white mb-4">{expense.id ? 'Modifier' : 'Ajouter'} une Dépense Fixe</h3>
                <div className="space-y-4">
                    <input
                        type="text"
                        name="name"
                        placeholder="Nom"
                        value={localExpense.name || ''}
                        onChange={handleChange}
                        className={inputStyles}
                        autoFocus
                    />
                    <input
                        type="number"
                        name="amount"
                        placeholder="Montant"
                        value={localExpense.amount || ''}
                        onChange={handleChange}
                        className={inputStyles}
                    />
                     <input
                        type="number"
                        name="dayOfMonth"
                        min="1"
                        max="31"
                        placeholder="Jour du mois (1-31)"
                        value={localExpense.dayOfMonth || ''}
                        onChange={handleChange}
                        className={inputStyles}
                    />
                    <div className="flex items-center">
                        <input
                            id="remindersEnabled"
                            type="checkbox"
                            name="remindersEnabled"
                            checked={localExpense.remindersEnabled || false}
                            onChange={handleChange}
                            className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 bg-slate-700"
                        />
                        <label htmlFor="remindersEnabled" className="ml-2 block text-sm text-gray-300">
                            Activer les rappels pour cette dépense
                        </label>
                    </div>
                </div>
                 <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="py-2 px-4 bg-slate-600 rounded-md">Annuler</button>
                    <button onClick={handleSave} className="py-2 px-4 bg-emerald-500 text-white rounded-md">Enregistrer</button>
                </div>
            </div>
        </div>
    );
};