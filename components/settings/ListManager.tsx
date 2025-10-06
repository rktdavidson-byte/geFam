import React, { useState } from 'react';
import { TrashIcon } from '../icons/TrashIcon';

interface ListManagerProps {
    title: string;
    items: string[];
    onItemsChange: (updatedItems: string[]) => void;
    placeholder: string;
}

export const ListManager: React.FC<ListManagerProps> = ({ title, items, onItemsChange, placeholder }) => {
    const [newItem, setNewItem] = useState('');

    const handleAddItem = () => {
        if (newItem.trim() && !items.find(i => i.toLowerCase() === newItem.trim().toLowerCase())) {
            onItemsChange([...items, newItem.trim()].sort());
            setNewItem('');
        }
    };

    const handleDeleteItem = (itemToDelete: string) => {
        onItemsChange(items.filter(i => i !== itemToDelete));
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddItem();
        }
    }

    return (
        <div>
            <h4 className="text-md font-bold text-gray-200 mb-2">{title}</h4>
            <div className="flex space-x-2 mb-2">
                <input
                    type="text"
                    value={newItem}
                    onChange={e => setNewItem(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="flex-grow px-3 py-2 text-sm bg-slate-800 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                />
                <button onClick={handleAddItem} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">Ajouter</button>
            </div>
            <ul className="space-y-1 max-h-40 overflow-y-auto pr-2">
                {(items || []).map(item => (
                    <li key={item} className="flex justify-between items-center text-sm text-gray-400 bg-slate-800 p-2 rounded group">
                        <span>{item}</span>
                        <button onClick={() => handleDeleteItem(item)} className="text-red-500/70 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};
