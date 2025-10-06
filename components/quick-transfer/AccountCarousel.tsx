import React, { useMemo } from 'react';
import { Account, AccountType } from '../../types';
import { getAccountIcon } from '../AccountList';
import { BalanceDisplay } from '../BalanceDisplay';

interface AccountCarouselProps {
  accounts: Account[];
  isBalanceVisible: boolean;
}

const DraggableAccountCard: React.FC<{ account: Account; isBalanceVisible: boolean }> = ({ account, isBalanceVisible }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData("application/rinvo-account-id", account.id);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="bg-mokafi-black/50 p-3 rounded-lg flex items-center space-x-3 cursor-grab active:cursor-grabbing w-64 flex-shrink-0"
    >
      {getAccountIcon(account.type, "w-8 h-8")}
      <div className="flex-grow truncate">
        <p className="font-semibold text-mokafi-text-light truncate">{account.name}</p>
        <p className="text-sm text-mokafi-text-dark">
          <BalanceDisplay value={account.balance} isVisible={isBalanceVisible} />
        </p>
      </div>
    </div>
  );
};

export const AccountCarousel: React.FC<AccountCarouselProps> = ({ accounts, isBalanceVisible }) => {
  const groupedAccounts = useMemo(() => {
    return accounts.reduce((acc, account) => {
      (acc[account.type] = acc[account.type] || []).push(account);
      return acc;
    }, {} as Record<AccountType, Account[]>);
  }, [accounts]);

  const accountTypesOrder: AccountType[] = [AccountType.BANK, AccountType.MOBILE_MONEY, AccountType.VIRTUAL_BANK, AccountType.CASH];

  return (
    <div className="space-y-4">
      {accountTypesOrder.map(type => {
        const accountsForType = groupedAccounts[type];
        if (!accountsForType || accountsForType.length === 0) return null;

        return (
          <div key={type}>
            <h4 className="text-sm font-bold text-mokafi-text-dark mb-2 ml-2">{type}</h4>
            <div className="flex space-x-4 overflow-x-auto pb-3 -mb-3">
              {accountsForType.map(account => (
                <DraggableAccountCard key={account.id} account={account} isBalanceVisible={isBalanceVisible} />
              ))}
               <div className="w-1 flex-shrink-0"></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
