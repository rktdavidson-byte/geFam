import React, { useState } from 'react';
import { Account, AppSettings, Transaction } from '../../types';
import { EditAccountModal } from './EditAccountModal';
import { getAccountIcon } from '../AccountList';
import { BalanceDisplay } from '../BalanceDisplay';
import { PencilIcon } from '../icons/PencilIcon';
import { TrashIcon } from '../icons/TrashIcon';

interface AccountManagerProps {
    accounts: Account[];
    setAccounts: React.Dispatch<React.SetStateAction<Account[]>>;
    settings: AppSettings;
    transactions: Transaction[];
}

export const AccountManager: React.FC<AccountManagerProps> = ({ accounts, setAccounts, settings, transactions }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState<Partial<Account> | null>(null);

    const handleAddAccount = () => {
        setEditingAccount({});
        setIsModalOpen(true);
    };

    const handleEditAccount = (account: Account) => {
        setEditingAccount(account);
        setIsModalOpen(true);
    };

    const handleDeleteAccount = (accountId: string) => {
        const hasTransactions = transactions.some(t => t.accountId === accountId);
        const accountName = accounts.find(a => a.id === accountId)?.name;
        let confirmationMessage = `Êtes-vous sûr de vouloir supprimer le compte "${accountName}" ?`;
        if (hasTransactions) {
            confirmationMessage += "\n\nAVERTISSEMENT : Ce compte a des transactions associées. Leur suppression créera des incohérences. Cette action est irréversible.";
        }
        if (window.confirm(confirmationMessage)) {
            setAccounts(prev => prev.filter(acc => acc.id !== accountId));
        }
    };

    const handleSaveAccount = (accountData: Partial<Account>) => {
        if (accountData.id) { // Update existing account
            setAccounts(prev => prev.map(acc => acc.id === accountData.id ? { ...acc, name: accountData.name!, type: accountData.type!, institution: accountData.institution } as Account : acc));
        } else { // Add new account
            const newAccount: Account = {
                id: `acc${Date.now()}`,
                name: accountData.name!,
                type: accountData.type!,
                institution: accountData.institution || '',
                balance: accountData.balance || 0,
            };
            setAccounts(prev => [...prev, newAccount]);
        }
        setIsModalOpen(false);
        setEditingAccount(null);
    };

    return (
        <div>
            {isModalOpen && (
                <EditAccountModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveAccount}
                    accountToEdit={editingAccount}
                    settings={settings}
                />
            )}
            <div className="space-y-2 mb-4 max-h-80 overflow-y-auto pr-2">
                {accounts.map(account => (
                    <div key={account.id} className="flex items-center justify-between bg-slate-800 p-3 rounded-lg group">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-gray-600/20 rounded-full">
                                {getAccountIcon(account.type, "w-6 h-6")}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-200">{account.name}</p>
                                <p className="text-xs text-gray-400">{account.institution || account.type}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                             <div className="text-right">
                                <BalanceDisplay value={account.balance} isVisible={true} className="font-semibold text-gray-200 text-sm"/>
                            </div>
                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEditAccount(account)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button>
                                <button onClick={() => handleDeleteAccount(account.id)} className="p-1 text-red-500 hover:text-red-400"><TrashIcon className="w-4 h-4" /></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <button onClick={handleAddAccount} className="w-full text-sm text-center py-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/40 rounded-md transition-colors">
                + Ajouter un Compte
            </button>
        </div>
    );
};
