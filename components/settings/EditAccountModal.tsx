import React, { useState, useEffect, useMemo } from 'react';
import { Account, AccountType, AppSettings } from '../../types';

interface EditAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (account: Partial<Account>) => void;
    accountToEdit: Partial<Account> | null;
    settings: AppSettings;
}

export const EditAccountModal: React.FC<EditAccountModalProps> = ({ isOpen, onClose, onSave, accountToEdit, settings }) => {
    const [account, setAccount] = useState<Partial<Account>>({});
    const isNew = !accountToEdit?.id;

    useEffect(() => {
        setAccount(accountToEdit || {});
    }, [accountToEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setAccount(prev => ({ ...prev, [name]: name === 'balance' ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!account.name || !account.type) {
            alert("Le nom et le type de compte sont obligatoires.");
            return;
        }
        onSave(account);
    };

    const institutionSuggestions = useMemo(() => {
        switch(account.type) {
            case AccountType.BANK: return settings.localBanks;
            case AccountType.MOBILE_MONEY: return settings.mobileMoney;
            case AccountType.VIRTUAL_BANK: return settings.virtualBanks;
            default: return [];
        }
    }, [account.type, settings]);

    if (!isOpen) return null;

    const inputStyles = "w-full text-sm px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-white mb-4">{isNew ? 'Ajouter un Compte' : 'Modifier le Compte'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-xs text-gray-400">Nom du Compte</label>
                        <input type="text" name="name" value={account.name || ''} onChange={handleChange} className={inputStyles} required autoFocus />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-gray-400">Type de Compte</label>
                            <select name="type" value={account.type || ''} onChange={handleChange} className={inputStyles} required>
                                <option value="" disabled>Sélectionner...</option>
                                {Object.values(AccountType).map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-gray-400">Institution</label>
                            <input list="institutions" type="text" name="institution" value={account.institution || ''} onChange={handleChange} className={inputStyles} placeholder="Ex: BNI, Telma..." />
                            <datalist id="institutions">
                                {institutionSuggestions.map(inst => <option key={inst} value={inst} />)}
                            </datalist>
                        </div>
                    </div>
                    {isNew && (
                        <div>
                            <label className="text-xs text-gray-400">Solde Initial</label>
                            <input type="number" step="any" name="balance" value={account.balance || ''} onChange={handleChange} className={inputStyles} placeholder="0" />
                        </div>
                    )}
                     {!isNew && (
                        <p className="text-xs text-yellow-400/80">Le solde d'un compte existant ne peut être modifié ici. Il est calculé automatiquement à partir des transactions.</p>
                    )}
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 rounded-md">Annuler</button>
                        <button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md">Enregistrer</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
