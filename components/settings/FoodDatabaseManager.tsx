import React, { useState, useMemo } from 'react';
import { FoodItem } from '../../types';
import { PencilIcon } from '../icons/PencilIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { DatabaseIcon } from '../icons/DatabaseIcon';
import { EditFoodItemModal } from './EditFoodItemModal';

interface FoodDatabaseManagerProps {
    foodDatabase: FoodItem[];
    onDatabaseChange: (updatedDatabase: FoodItem[]) => void;
}

export const FoodDatabaseManager: React.FC<FoodDatabaseManagerProps> = ({ foodDatabase, onDatabaseChange }) => {
    const [editingFoodItem, setEditingFoodItem] = useState<Partial<FoodItem> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    const filteredFood = useMemo(() => {
        if (!searchTerm) return foodDatabase;
        return foodDatabase.filter(food => food.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [foodDatabase, searchTerm]);

    const handleSave = (foodItemToSave: Partial<FoodItem>) => {
        if (foodItemToSave.id) { // Update
            onDatabaseChange(foodDatabase.map(fi => fi.id === foodItemToSave.id ? fi as FoodItem : fi));
        } else { // Add
            const newFoodItem: FoodItem = { 
                ...foodItemToSave, 
                id: `food-${Date.now()}`,
                unit: foodItemToSave.unit || '100g'
            } as FoodItem;
            onDatabaseChange([...foodDatabase, newFoodItem]);
        }
        setEditingFoodItem(null);
    };

    const handleDelete = (id: string) => {
        if(window.confirm("Supprimer cet aliment de la base de données ?")) {
            onDatabaseChange(foodDatabase.filter(fi => fi.id !== id));
        }
    }

    return (
        <>
            {editingFoodItem && (
                <EditFoodItemModal 
                    foodItem={editingFoodItem}
                    onSave={handleSave}
                    onClose={() => setEditingFoodItem(null)}
                />
            )}
            <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-3">
                         <DatabaseIcon className="w-6 h-6 text-gray-400"/>
                         <h3 className="text-lg font-bold text-white">Base de Données Alimentaire</h3>
                    </div>
                    <button onClick={() => setEditingFoodItem({})} className="px-4 py-2 text-sm bg-emerald-500 text-white rounded-md hover:bg-emerald-600">
                        Ajouter un aliment
                    </button>
                </div>
                <input 
                    type="text"
                    placeholder="Rechercher un aliment..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-600 text-white rounded-md mb-4"
                />
                <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                    {filteredFood.map(food => (
                        <div key={food.id} className="flex items-center justify-between bg-slate-800 p-2 rounded group">
                            <span className="text-sm font-medium text-gray-300">{food.name}</span>
                            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => setEditingFoodItem(food)} className="text-blue-400 hover:text-blue-500 p-1"><PencilIcon className="w-4 h-4" /></button>
                                <button onClick={() => handleDelete(food.id)} className="text-red-500 hover:text-red-600 p-1"><TrashIcon className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};