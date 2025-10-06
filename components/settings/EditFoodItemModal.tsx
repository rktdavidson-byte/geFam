import React, { useState, useEffect } from 'react';
import { FoodItem, HealthLabel } from '../../types';

interface EditFoodItemModalProps {
    foodItem: Partial<FoodItem>;
    onSave: (foodItem: Partial<FoodItem>) => void;
    onClose: () => void;
}

export const EditFoodItemModal: React.FC<EditFoodItemModalProps> = ({ foodItem, onSave, onClose }) => {
    const [localFood, setLocalFood] = useState<Partial<FoodItem>>(foodItem);

    useEffect(() => {
        setLocalFood(foodItem);
    }, [foodItem]);
    
    const handleSave = () => {
        if (!localFood.name || !localFood.calories || localFood.calories <= 0) {
            alert("Le nom et les calories sont requis.");
            return;
        }
        onSave(localFood);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const numericFields = ['calories', 'protein', 'carbs', 'lipids', 'fiber'];
        setLocalFood(prev => ({ ...prev, [name]: numericFields.includes(name) ? Number(value) : value }));
    };

    const inputStyles = "w-full text-sm px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-bold text-white mb-4">{foodItem.id ? 'Modifier' : 'Ajouter'} un aliment</h3>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-gray-400">Nom de l'aliment</label>
                            <input type="text" name="name" value={localFood.name || ''} onChange={handleChange} className={inputStyles} autoFocus />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400">Unité (ex: 100g, unité)</label>
                            <input type="text" name="unit" value={localFood.unit || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                    </div>
                     <div className="grid grid-cols-4 gap-3">
                        <div>
                            <label className="text-xs text-gray-400">Calories (kcal)</label>
                            <input type="number" name="calories" value={localFood.calories || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                         <div>
                            <label className="text-xs text-gray-400">Protéines (g)</label>
                            <input type="number" name="protein" value={localFood.protein || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                         <div>
                            <label className="text-xs text-gray-400">Glucides (g)</label>
                            <input type="number" name="carbs" value={localFood.carbs || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                         <div>
                            <label className="text-xs text-gray-400">Lipides (g)</label>
                            <input type="number" name="lipids" value={localFood.lipids || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-gray-400">Vitamines clés (ex: A, C)</label>
                            <input type="text" name="vitamins" value={localFood.vitamins || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                         <div>
                            <label className="text-xs text-gray-400">Minéraux clés (ex: Fer)</label>
                            <input type="text" name="minerals" value={localFood.minerals || ''} onChange={handleChange} className={inputStyles} />
                        </div>
                    </div>
                     <div>
                        <label className="text-xs text-gray-400">Étiquette Santé</label>
                        <select name="healthLabel" value={localFood.healthLabel || HealthLabel.RECOMMENDED} onChange={handleChange} className={inputStyles}>
                            {Object.values(HealthLabel).map(label => <option key={label} value={label}>{label}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-gray-400">Notes</label>
                        <textarea name="notes" value={localFood.notes || ''} onChange={handleChange} className={inputStyles} rows={2}></textarea>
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