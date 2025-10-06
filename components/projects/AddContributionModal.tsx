import React, { useState, useEffect } from 'react';
import { Project, Account, ContributionSource } from '../../types';

interface AddContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  accounts: Account[];
  onAddContribution: (projectId: string, accountId: string, amount: number, source: ContributionSource, date: string) => void;
}

const FormField: React.FC<{label: string, children: React.ReactNode}> = ({label, children}) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {children}
    </div>
);


export const AddContributionModal: React.FC<AddContributionModalProps> = ({ isOpen, onClose, project, accounts, onAddContribution }) => {
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState<string>(accounts.length > 0 ? accounts[0].id : '');
  const [source, setSource] = useState<ContributionSource>(ContributionSource.SAVINGS);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const maxAmount = accounts.find(a => a.id === accountId)?.balance || 0;

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setAccountId(accounts.length > 0 ? accounts[0].id : '');
      setSource(ContributionSource.SAVINGS);
      setDate(new Date().toISOString().slice(0, 10));
    }
  }, [isOpen, accounts]);

  if (!isOpen || !project) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contributionAmount = parseFloat(amount);
    if (!contributionAmount || contributionAmount <= 0 || !accountId) {
        alert("Veuillez entrer un montant valide et sélectionner un compte.");
        return;
    }
    if (contributionAmount > maxAmount) {
        alert("Le montant de la contribution ne peut pas dépasser le solde du compte sélectionné.");
        return;
    }
    onAddContribution(project.id, accountId, contributionAmount, source, new Date(date).toISOString());
    onClose();
  };
  
  const inputStyles = "w-full text-sm px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500";
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Contribuer à "{project.name}"</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-200 text-2xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Montant de la Contribution (MGA)">
                <input 
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                    min="1"
                    max={maxAmount}
                    className={inputStyles}
                    placeholder="Ex: 50000"
                />
            </FormField>

            <FormField label="Compte Source">
                <select value={accountId} onChange={e => setAccountId(e.target.value)} required className={inputStyles}>
                    {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>
                            {acc.name} ({acc.balance.toLocaleString('fr-FR')} MGA)
                        </option>
                    ))}
                </select>
            </FormField>

             <div className="grid grid-cols-2 gap-4">
                <FormField label="Source des Fonds">
                    <select value={source} onChange={e => setSource(e.target.value as ContributionSource)} required className={inputStyles}>
                        {Object.values(ContributionSource).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </FormField>
                <FormField label="Date">
                     <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputStyles} />
                </FormField>
             </div>

            <div className="mt-6 flex justify-end space-x-3">
                <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button>
                <button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">Confirmer la Contribution</button>
            </div>
        </form>
      </div>
    </div>
  );
};