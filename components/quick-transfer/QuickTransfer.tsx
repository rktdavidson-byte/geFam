
import React, { useState } from 'react';
import { Account } from '../../types';
import { BalanceDisplay } from '../BalanceDisplay';
import { ArrowLeftRightIcon } from '../icons/ArrowLeftRightIcon';

interface QuickTransferProps {
  accounts: Account[];
  quickAmounts: number[];
  isBalanceVisible: boolean;
  onTransfer: (fromId: string, toId: string, amount: number) => void;
}

const AccountSelector: React.FC<{
  accounts: Account[];
  selectedValue: string;
  onChange: (value: string) => void;
  label: string;
  isBalanceVisible: boolean;
}> = ({ accounts, selectedValue, onChange, label, isBalanceVisible }) => (
  <div className="flex-1">
    <label className="block text-sm font-medium text-mokafi-text-dark mb-1">{label}</label>
    <select
      value={selectedValue}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 bg-mokafi-black border border-mokafi-border rounded-md text-white focus:outline-none focus:ring-2 focus:ring-mokafi-emerald"
    >
      <option value="" disabled>Sélectionner...</option>
      {accounts.map(acc => (
        <option key={acc.id} value={acc.id}>
          {acc.name} ({isBalanceVisible ? acc.balance.toLocaleString('fr-FR') + ' MGA' : '••••••'})
        </option>
      ))}
    </select>
  </div>
);

export const QuickTransfer: React.FC<QuickTransferProps> = ({ accounts, quickAmounts, isBalanceVisible, onTransfer }) => {
  const [fromAccountId, setFromAccountId] = useState<string>('');
  const [toAccountId, setToAccountId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [error, setError] = useState<string>('');

  const fromAccount = accounts.find(a => a.id === fromAccountId);

  const handleSwapAccounts = () => {
    const tempFrom = fromAccountId;
    setFromAccountId(toAccountId);
    setToAccountId(tempFrom);
  };

  const handleTransfer = () => {
    setError('');
    const transferAmount = parseFloat(amount);
    if (!fromAccountId || !toAccountId) {
      setError("Veuillez sélectionner les deux comptes.");
      return;
    }
    if (fromAccountId === toAccountId) {
      setError("Les comptes doivent être différents.");
      return;
    }
    if (!transferAmount || transferAmount <= 0) {
      setError("Veuillez entrer un montant valide.");
      return;
    }
    if (fromAccount && transferAmount > fromAccount.balance) {
      setError("Solde insuffisant.");
      return;
    }
    
    onTransfer(fromAccountId, toAccountId, transferAmount);
    setFromAccountId('');
    setToAccountId('');
    setAmount('');
  };
  
  const handleAmountClick = (value: number) => {
    setAmount(String(value));
  };

  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg space-y-4">
      <h3 className="text-lg font-semibold text-mokafi-text-light">Transfert Rapide</h3>
      <div className="flex items-end space-x-2">
        <AccountSelector
          accounts={accounts}
          selectedValue={fromAccountId}
          onChange={setFromAccountId}
          label="Compte source"
          isBalanceVisible={isBalanceVisible}
        />
        <button
          onClick={handleSwapAccounts}
          className="p-2 mb-1 bg-mokafi-black hover:bg-mokafi-slate-hover rounded-md text-mokafi-text-dark transition-colors"
          aria-label="Échanger les comptes"
        >
            <ArrowLeftRightIcon className="w-5 h-5" />
        </button>
        <AccountSelector
          accounts={accounts}
          selectedValue={toAccountId}
          onChange={setToAccountId}
          label="Compte de destination"
          isBalanceVisible={isBalanceVisible}
        />
      </div>
      
      <div className="flex flex-wrap justify-center gap-2">
        {quickAmounts.map(val => (
          <button
            key={val}
            onClick={() => handleAmountClick(val)}
            className="bg-mokafi-black hover:bg-mokafi-slate-hover text-mokafi-text-dark font-semibold py-1 px-3 rounded-full text-sm transition-colors"
          >
            {val.toLocaleString('fr-FR')}
          </button>
        ))}
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-1 sr-only">Montant</label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Ou montant personnalisé"
            className="w-full pl-4 pr-16 py-2 bg-mokafi-black border border-mokafi-border rounded-md text-center"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mokafi-text-dark">MGA</span>
        </div>
      </div>
      
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      
      <button
        onClick={handleTransfer}
        disabled={!fromAccountId || !toAccountId || !amount}
        className="w-full bg-mokafi-emerald hover:bg-mokafi-emerald-hover text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-mokafi-slate-hover disabled:text-mokafi-text-dark disabled:cursor-not-allowed"
      >
        Transférer
      </button>
    </div>
  );
};
