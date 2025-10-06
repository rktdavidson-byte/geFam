import React, { useMemo } from 'react';
// Fix: Removed non-existent 'IncomeCategory' type. Transaction categories are strings.
import { Transaction, TransactionType } from '../types';
import { BalanceDisplay } from './BalanceDisplay';

interface Income3DDonutChartProps {
  transactions: Transaction[];
  isBalanceVisible: boolean;
}

const COLORS = ['#EC4899', '#F97316', '#38BDF8', '#4ADE80', '#C084FC', '#A3E635'];

export const Income3DDonutChart: React.FC<Income3DDonutChartProps> = ({ transactions, isBalanceVisible }) => {
  const { chartData, totalIncome } = useMemo(() => {
    const incomeData = new Map<string, number>();
    const incomeTransactions = transactions.filter(t => t.type === TransactionType.INCOME);
    
    incomeTransactions.forEach(t => {
      const category = t.category;
      const currentAmount = incomeData.get(category) || 0;
      incomeData.set(category, currentAmount + t.amount);
    });

    const total = Array.from(incomeData.values()).reduce((sum, value) => sum + value, 0);
    
    const data = Array.from(incomeData.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a,b) => b.value - a.value);

    return { chartData: data, totalIncome: total };
  }, [transactions]);

  const conicGradient = useMemo(() => {
    if (totalIncome === 0) return 'rgb(51 65 85)';
    let gradient = '';
    let currentPercentage = 0;
    chartData.forEach((item, index) => {
        const percentage = (item.value / totalIncome) * 100;
        gradient += `${COLORS[index % COLORS.length]} ${currentPercentage}% ${currentPercentage + percentage}%, `;
        currentPercentage += percentage;
    });
    return gradient.slice(0, -2);
  }, [chartData, totalIncome]);

  const labelData = useMemo(() => {
    if (totalIncome === 0) return [];
    
    let accumulatedPercent = 0;
    return chartData.map((item, index) => {
        const percent = (item.value / totalIncome) * 100;
        const angleRad = (accumulatedPercent + percent / 2) * 2 * Math.PI / 100 - (Math.PI / 2);
        accumulatedPercent += percent;
        
        const radius = 35;
        const x = 50 + radius * Math.cos(angleRad);
        const y = 50 + radius * Math.sin(angleRad);

        return { x: `${x}%`, y: `${y}%`, index: index + 1, percent };
    });
  }, [chartData, totalIncome]);

  if (chartData.length === 0) {
    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg flex flex-col items-center justify-center h-80">
            <h3 className="text-lg font-semibold mb-4 text-mokafi-text-light">Répartition par Source de Revenu</h3>
            <p className="text-mokafi-text-dark">Aucun revenu à afficher.</p>
        </div>
    );
  }

  return (
    <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg h-80 flex flex-col">
      <h3 className="text-lg font-semibold text-mokafi-text-light">Répartition par Source de Revenu</h3>
      <div className="flex-grow flex items-center justify-center gap-8 py-4">
        <div className="relative w-48 h-48" style={{ perspective: '1000px' }}>
            <div className="absolute inset-0 w-full h-full" style={{ transformStyle: 'preserve-3d', transform: 'rotateX(65deg) rotateZ(10deg)'}}>
                 {/* Bottom layer for 3D effect */}
                 <div
                    className="absolute inset-0 w-full h-full rounded-full"
                    style={{
                        background: `conic-gradient(${conicGradient})`,
                        transform: 'translateZ(-15px)',
                        filter: 'brightness(0.7)'
                    }}
                 />
                 {/* Top layer */}
                 <div
                    className="absolute inset-0 w-full h-full rounded-full"
                    style={{
                        background: `conic-gradient(${conicGradient})`
                    }}
                 >
                    {labelData.filter(l => l.percent > 7).map(label => (
                        <div 
                            key={label.index}
                            className="absolute -translate-x-1/2 -translate-y-1/2 text-white font-bold text-sm pointer-events-none"
                            style={{ left: label.x, top: label.y, textShadow: '0px 0px 3px rgba(0,0,0,0.5)' }}
                        >
                            {label.index}
                        </div>
                    ))}
                 </div>
                 {/* Hole */}
                 <div className="absolute top-1/2 left-1/2 w-1/2 h-1/2 bg-mokafi-slate rounded-full" style={{ transform: 'translate(-50%, -50%) translateZ(1px)' }}></div>
                 <div className="absolute top-1/2 left-1/2 w-1/2 h-1/2 bg-mokafi-black rounded-full" style={{ transform: 'translate(-50%, -50%) translateZ(-16px)', filter: 'brightness(0.7)' }}></div>
            </div>
        </div>
        
        <div className="text-sm space-y-2 max-w-[150px]">
            {chartData.slice(0, 4).map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                    <div className="font-bold text-mokafi-text-light">{index + 1}.</div>
                    <div>
                        <p className="font-semibold text-mokafi-text-light truncate">{item.name}</p>
                        <p className="text-xs text-mokafi-text-dark">
                             <BalanceDisplay value={item.value} isVisible={isBalanceVisible} options={{ style: 'decimal', maximumFractionDigits: 0 }}/>
                        </p>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};