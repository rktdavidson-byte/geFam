import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Account, Transaction, TransactionType } from '../types';

interface BalanceHistoryChartProps {
  accounts: Account[];
  transactions: Transaction[];
}

const CustomTooltipContent = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-mokafi-slate/80 backdrop-blur-sm border border-mokafi-border p-3 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-mokafi-text-light">{label}</p>
          <p className="text-lg font-bold text-mokafi-emerald">
            {payload[0].value.toLocaleString('fr-FR')} MGA
          </p>
        </div>
      );
    }
    return null;
};


export const BalanceHistoryChart: React.FC<BalanceHistoryChartProps> = ({ accounts, transactions }) => {
    const chartData = useMemo(() => {
        const now = new Date();
        const balanceData = [];
        const currentTotalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
        
        for (let i = 5; i >= 0; i--) {
            const monthEndDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
            monthEndDate.setHours(23, 59, 59, 999);
            const monthName = new Date(now.getFullYear(), now.getMonth() - i, 1).toLocaleString('fr-FR', { month: 'short' }).replace('.', '');
    
            let monthEndBalance = currentTotalBalance;
            
            // Adjust balance by transactions that happened after this month's end
            for (const tx of transactions) {
                const txDate = new Date(tx.date);
                if (txDate > monthEndDate) {
                    if (tx.type === TransactionType.EXPENSE) {
                        monthEndBalance += tx.amount;
                    } else {
                        monthEndBalance -= tx.amount;
                    }
                }
            }
            balanceData.push({ name: monthName, balance: monthEndBalance });
        }
        
        return balanceData;

    }, [accounts, transactions]);

    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-4 rounded-xl shadow-lg h-64">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={chartData}
                    margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                        </linearGradient>
                         <linearGradient id="colorLine" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="50%" stopColor="#EF4444" />
                            <stop offset="100%" stopColor="#F97316" />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} orientation="right" tickFormatter={(value) => new Intl.NumberFormat('fr-FR', { notation: 'compact', compactDisplay: 'short' }).format(value)} />
                    <Tooltip content={<CustomTooltipContent />} cursor={{ stroke: '#334155', strokeWidth: 1, strokeDasharray: "3 3" }} />
                    <Area type="monotone" dataKey="balance" stroke="url(#colorLine)" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" name="Solde" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};