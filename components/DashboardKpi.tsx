import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Transaction, TransactionType } from '../types';
import { TrendingUpIcon } from './icons/TrendingUpIcon';
import { TrendingDownIcon } from './icons/TrendingDownIcon';
import { ArrowLeftRightIcon } from './icons/ArrowLeftRightIcon';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';

interface DashboardKpiProps {
    transactions: Transaction[];
}

interface KpiProps {
    title: string;
    value: string;
    rawValue: number;
    change: number;
    icon: React.ReactElement<any>;
    chartProgress: number;
}

const Kpi: React.FC<KpiProps> = ({ title, value, rawValue, change, icon, chartProgress }) => {
    const isFiniteChange = isFinite(change);

    const { textColor, gradient } = useMemo(() => {
        const id = `gradient-${title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
        
        if (!isFiniteChange) {
            return {
                textColor: 'text-mokafi-text-dark',
                gradient: { id, from: '#334155', to: '#475569' } // slate
            };
        }

        if (change < 0) {
            return { // Red
                textColor: 'text-red-400',
                gradient: { id, from: '#F87171', to: '#EF4444' }
            };
        } else if (change >= 0 && change <= 50) {
            return { // Orange
                textColor: 'text-orange-400',
                gradient: { id, from: '#FBBF24', to: '#F97316' }
            };
        } else if (change > 50 && change <= 100) {
            return { // Purple
                textColor: 'text-purple-400',
                gradient: { id, from: '#A78BFA', to: '#8B5CF6' }
            };
        } else { // > 100, Green
            return {
                textColor: 'text-emerald-400',
                gradient: { id, from: '#34D399', to: '#10B981' }
            };
        }
    }, [change, isFiniteChange, title]);
    
    const iconColorClass = rawValue < 0 ? 'text-red-400' : 'text-emerald-400';

    const strokeDasharray = `${Math.max(0, Math.min(100, chartProgress))}, 100`;

    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-4 rounded-xl shadow-lg flex items-center justify-between min-h-[124px]">
            {/* Left side: Icon */}
            <div className="flex-shrink-0 p-3 bg-mokafi-black/50 rounded-full">
                 {React.cloneElement(icon, { className: `w-10 h-10 ${iconColorClass}` })}
            </div>

            {/* Center: Text */}
            <div className="flex-grow px-4">
                <p className="text-sm text-mokafi-text-dark font-medium">{title}</p>
                <p className="text-3xl font-bold text-mokafi-text-light">{value}</p>
            </div>

            {/* Right side: Chart */}
            <div className="flex-shrink-0 flex flex-col items-center z-10 w-24">
                <div className="relative w-20 h-20">
                    <svg className="w-full h-full" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                        <defs>
                            <linearGradient id={gradient.id} x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor={gradient.from} />
                                <stop offset="100%" stopColor={gradient.to} />
                            </linearGradient>
                        </defs>
                        <path
                            className="text-mokafi-black"
                            strokeWidth="3"
                            fill="none"
                            stroke="currentColor"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                            strokeWidth="3"
                            fill="none"
                            strokeLinecap="round"
                            stroke={`url(#${gradient.id})`}
                            strokeDasharray={strokeDasharray}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-lg font-normal ${textColor}`}>
                            {isFiniteChange ? `${change > 0 ? '+' : ''}${change.toFixed(0)}%` : '--'}
                        </span>
                    </div>
                </div>
                <p className="text-xs text-mokafi-text-dark mt-1">vs mois dernier</p>
            </div>
        </div>
    );
};


export const DashboardKpi: React.FC<DashboardKpiProps> = ({ transactions }) => {
    const stats = useMemo(() => {
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        const currentMonthTx = transactions.filter(t => new Date(t.date) >= currentMonthStart);
        const prevMonthTx = transactions.filter(t => new Date(t.date) >= prevMonthStart && new Date(t.date) <= prevMonthEnd);

        const currentIncome = currentMonthTx.filter(t => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
        const currentExpenses = currentMonthTx.filter(t => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
        
        const previousIncome = prevMonthTx.filter(t => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
        const previousExpenses = prevMonthTx.filter(t => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
        
        const currentNet = currentIncome - currentExpenses;
        const previousNet = previousIncome - previousExpenses;
        
        const currentSavingsRate = currentIncome > 0 ? (currentNet / currentIncome) * 100 : 0;
        const previousSavingsRate = previousIncome > 0 ? (previousNet / previousIncome) * 100 : 0;
        
        const calcChange = (currentVal: number, previousVal: number) => {
            if (previousVal === 0) {
                if (currentVal > 0) return 100;
                if (currentVal < 0) return -100;
                return 0;
            }
            return ((currentVal - previousVal) / Math.abs(previousVal)) * 100;
        };

        return {
            income: { value: currentIncome, change: calcChange(currentIncome, previousIncome) },
            expenses: { value: currentExpenses, change: calcChange(currentExpenses, previousExpenses) * -1 }, // Inverted for display
            netFlow: { value: currentNet, change: calcChange(currentNet, previousNet) },
            savingsRate: { value: currentSavingsRate, change: calcChange(currentSavingsRate, previousSavingsRate) },
        };
    }, [transactions]);

    const formatValue = (val: number, isPercent = false) => {
      if (isPercent) return `${val.toFixed(1)}%`;
      if (Math.abs(val) >= 1000000) return `${(val / 1000000).toFixed(1)}M MGA`;
      return `${val.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} MGA`;
    };
    
    const kpiData = useMemo(() => [
        { 
            key: 'savingsRate', 
            title: 'Taux d\'Épargne', 
            value: stats.netFlow.value, 
            formatAsPercentage: false, 
            change: stats.savingsRate.change, 
            icon: <CalendarDaysIcon />, 
            chartProgress: stats.savingsRate.value 
        },
        { 
            key: 'income', 
            title: 'Revenus', 
            value: stats.income.value, 
            formatAsPercentage: false, 
            change: stats.income.change, 
            icon: <TrendingUpIcon />, 
            chartProgress: Math.min(100, Math.abs(stats.income.change)) 
        },
        { 
            key: 'expenses', 
            title: 'Dépenses', 
            value: stats.expenses.value, 
            formatAsPercentage: false, 
            change: stats.expenses.change, 
            icon: <TrendingDownIcon />, 
            chartProgress: Math.min(100, Math.abs(stats.expenses.change)) 
        },
        { 
            key: 'netFlow', 
            title: 'Flux Net', 
            value: stats.netFlow.value, 
            formatAsPercentage: false, 
            change: stats.netFlow.change, 
            icon: <ArrowLeftRightIcon />, 
            chartProgress: Math.min(100, Math.abs(stats.netFlow.change)) 
        },
    ], [stats]);

    const [activeIndex, setActiveIndex] = useState(0);

    const handleNext = useCallback(() => {
        setActiveIndex((prevIndex) => (prevIndex + 1) % kpiData.length);
    }, [kpiData.length]);

    useEffect(() => {
        const interval = setInterval(handleNext, 5000); // Auto-slide every 5 seconds
        return () => clearInterval(interval);
    }, [handleNext]);

    const handleDotClick = (index: number) => {
        setActiveIndex(index);
    };

    return (
        <div className="relative">
            <div className="relative min-h-[140px]">
                {kpiData.map((kpi, index) => (
                    <div
                        key={kpi.key}
                        aria-hidden={activeIndex !== index}
                        className={`transition-opacity duration-500 ease-in-out ${activeIndex === index ? 'opacity-100' : 'opacity-0'}`}
                        style={{
                            position: activeIndex === index ? 'relative' : 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                        }}
                    >
                        <Kpi 
                            title={kpi.title} 
                            value={formatValue(kpi.value, kpi.formatAsPercentage)}
                            rawValue={kpi.value}
                            change={kpi.change}
                            icon={kpi.icon}
                            chartProgress={kpi.chartProgress}
                        />
                    </div>
                ))}
            </div>

            <div className="absolute bottom-[-16px] w-full flex justify-center space-x-2">
                {kpiData.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${activeIndex === index ? 'bg-mokafi-blue scale-125' : 'bg-mokafi-text-dark/50 hover:bg-mokafi-text-dark'}`}
                        aria-label={`Aller à la diapositive ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
};