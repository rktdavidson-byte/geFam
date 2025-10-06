import React from 'react';
import { Account, AccountType } from '../types';
import { BankIcon } from './icons/BankIcon';
import { CashIcon } from './icons/CashIcon';
import { MobileIcon } from './icons/MobileIcon';
import { BalanceDisplay } from './BalanceDisplay';
import { GlobeIcon } from './icons/GlobeIcon';

interface AccountListProps {
  accounts: Account[];
  isBalanceVisible: boolean;
}

export const getAccountIcon = (type: AccountType, className?: string) => {
    const finalClassName = className || "w-8 h-8";
    switch (type) {
        case AccountType.BANK:
            return <BankIcon className={`${finalClassName} text-blue-500`} />;
        case AccountType.MOBILE_MONEY:
            return <MobileIcon className={`${finalClassName} text-orange-500`} />;
        case AccountType.VIRTUAL_BANK:
            return <GlobeIcon className={`${finalClassName} text-purple-500`} />;
        case AccountType.CASH:
            return <CashIcon className={`${finalClassName} text-green-500`} />;
        default:
            return null;
    }
}

export const AccountList: React.FC<AccountListProps> = ({ accounts, isBalanceVisible }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Mes Comptes</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {accounts.map(account => (
          <div key={account.id} className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="p-3 bg-gray-200 dark:bg-gray-600 rounded-full mr-4">
                {getAccountIcon(account.type, "w-8 h-8")}
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">{account.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{account.type}</p>
              <p className="text-md font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                <BalanceDisplay value={account.balance} isVisible={isBalanceVisible} />
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};