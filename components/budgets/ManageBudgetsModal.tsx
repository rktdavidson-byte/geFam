import React, { useState } from 'react';
import { AppSettings, Category } from '../../types';

interface ManageBudgetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newGoals: { [categoryId: string]: number }) => void;
}

export const ManageBudgetsModal: React.FC<ManageBudgetsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [goals, setGoals] = useState<{ [categoryId: string]: number }>(settings.budgetGoals || {});

  const handleGoalChange = (categoryId: string, value: string) => {
    setGoals(prev => ({ ...prev, [categoryId]: Number(value) || 0 }));
  };

  const handleSave = () => {
    onSave(goals);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Gérer les Budgets Mensuels</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-200 text-2xl">&times;</button>
        </div>
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Définissez des limites de dépenses mensuelles pour chaque catégorie. Laissez à 0 pour ne pas suivre.</p>
          {settings.expenseCategories.map(category => (
            <div key={category.id} className="flex items-center justify-between">
              <label htmlFor={`budget-${category.id}`} className="text-gray-200">{category.name}</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  id={`budget-${category.id}`}
                  value={goals[category.id] || ''}
                  onChange={(e) => handleGoalChange(category.id, e.target.value)}
                  className="w-32 px-3 py-1 bg-slate-800 border border-slate-600 rounded-md text-right"
                  placeholder="0"
                />
                <span className="text-gray-400">MGA</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button>
          <button type="button" onClick={handleSave} className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">Enregistrer</button>
        </div>
      </div>
    </div>
  );
};