


import React from 'react';
import { Transaction, Account, Debt, Loan, ScheduledTransaction } from '../types';
import { RecentTransactions } from '../components/RecentTransactions';
import { DebtList } from '../components/DebtList';
import { LoanList } from '../components/LoanList';
import { Income3DDonutChart } from '../components/Income3DDonutChart';
import { Expense3DBarChart } from '../components/Expense3DBarChart';
import { ScheduledTransactionList } from '../components/ScheduledTransactionList';
import { QuickTransfer } from '../components/quick-transfer/QuickTransfer';

interface TransfersPageProps {
  transactions: Transaction[];
  accounts: Account[];
  isBalanceVisible: boolean;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
  debts: Debt[];
  loans: Loan[];
  scheduledTransactions: ScheduledTransaction[];
  onDeleteDebt: (id: string) => void;
  onDeleteLoan: (id: string) => void;
  onDeleteScheduledTransaction: (id: string) => void;
  onTransfer: (fromId: string, toId: string, amount: number) => void;
  quickTransferAmounts: number[];
}


export const TransfersPage: React.FC<TransfersPageProps> = (props) => {
  return (
    <div className="space-y-6">
      <QuickTransfer
        accounts={props.accounts}
        quickAmounts={props.quickTransferAmounts}
        isBalanceVisible={props.isBalanceVisible}
        onTransfer={props.onTransfer}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Income3DDonutChart transactions={props.transactions} isBalanceVisible={props.isBalanceVisible} />
        <Expense3DBarChart transactions={props.transactions} isBalanceVisible={props.isBalanceVisible} period="currentMonth" />
      </div>
       <RecentTransactions 
        title="Historique des Transactions" 
        transactions={props.transactions} 
        accounts={props.accounts} 
        isBalanceVisible={props.isBalanceVisible} 
        onEdit={props.onEditTransaction} 
        onDelete={props.onDeleteTransaction}
        showDateFilter={true}
      />
      <ScheduledTransactionList
        scheduledTransactions={props.scheduledTransactions}
        isBalanceVisible={props.isBalanceVisible}
        onDelete={props.onDeleteScheduledTransaction}
      />
      <DebtList
        debts={props.debts}
        isBalanceVisible={props.isBalanceVisible}
        onDelete={props.onDeleteDebt}
      />
      <LoanList
        loans={props.loans}
        isBalanceVisible={props.isBalanceVisible}
        onDelete={props.onDeleteLoan}
      />
    </div>
  );
};