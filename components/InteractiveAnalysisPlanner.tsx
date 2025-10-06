import React, { useState, useMemo, useEffect } from 'react';
// Fix: Import ExpensePriority to use the enum for type safety.
import { AppSettings, Loan, Project, FixedExpense, ExpensePriority } from '../types';
import { BalanceDisplay } from './BalanceDisplay';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { HeartIcon } from './icons/HeartIcon';

interface PlannerProps {
  settings: AppSettings;
  loans: Loan[];
  projects: Project[];
  totalBalance: number;
  isBalanceVisible: boolean;
}

const CheckboxItem: React.FC<{ id: string; label: string; amount: number; isVisible: boolean; checked: boolean; onChange: (id: string) => void; subLabel?: string }> = 
({ id, label, amount, isVisible, checked, onChange, subLabel }) => (
    <div className="flex items-center justify-between p-2 bg-mokafi-black/30 rounded-md">
        <div className="flex items-center space-x-3">
            <input 
                type="checkbox"
                id={id}
                checked={checked}
                onChange={() => onChange(id)}
                className="h-4 w-4 rounded border-gray-500 text-mokafi-emerald focus:ring-mokafi-emerald bg-mokafi-slate flex-shrink-0"
            />
            <label htmlFor={id} className="text-sm text-mokafi-text-light cursor-pointer truncate" title={label}>
                {label}
                {subLabel && <span className="block text-xs text-mokafi-text-dark">{subLabel}</span>}
            </label>
        </div>
        <span className="text-sm font-semibold text-mokafi-text-light whitespace-nowrap ml-2">
             <BalanceDisplay value={amount} isVisible={isVisible} options={{style: 'decimal', maximumFractionDigits: 0}} />
        </span>
    </div>
);

const PlannerColumn: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-mokafi-slate p-4 rounded-lg flex-1 min-w-[280px] flex flex-col ${className}`}>
        <h3 className="font-bold text-lg mb-3 text-center text-mokafi-emerald">{title}</h3>
        <div className="space-y-2 overflow-y-auto pr-2 flex-grow">{children}</div>
    </div>
);

const ComparisonChart: React.FC<{ workTotal: number; personalTotal: number; isVisible: boolean }> = ({ workTotal, personalTotal, isVisible }) => {
    const workCost = Math.max(0, workTotal - personalTotal);

    return (
        <div className="mt-6 border-t border-mokafi-border pt-4">
            <h4 className="text-lg font-semibold text-center text-mokafi-text-light mb-4">Impact des Dépenses Professionnelles</h4>
            <div className="grid grid-cols-2 gap-4">
                {/* Avec Travail Card */}
                <div className="bg-mokafi-black/30 p-4 rounded-lg text-center border-t-4 border-mokafi-blue">
                    <p className="text-sm text-mokafi-text-dark mb-2">Avec Travail</p>
                    <BalanceDisplay 
                        value={workTotal} 
                        isVisible={isVisible} 
                        className="text-2xl font-bold text-mokafi-blue" 
                        options={{ maximumFractionDigits: 0 }}
                    />
                </div>
                
                {/* Vie Perso Card */}
                <div className="bg-mokafi-black/30 p-4 rounded-lg text-center border-t-4 border-mokafi-emerald">
                     <p className="text-sm text-mokafi-text-dark mb-2">Vie Perso</p>
                     <BalanceDisplay 
                        value={personalTotal} 
                        isVisible={isVisible} 
                        className="text-2xl font-bold text-mokafi-emerald"
                        options={{ maximumFractionDigits: 0 }}
                    />
                </div>
            </div>

            <div className="mt-4 bg-mokafi-black/50 p-3 rounded-lg text-center">
                <p className="text-sm font-medium text-yellow-400">Coût Mensuel du Travail</p>
                <BalanceDisplay 
                    value={workCost} 
                    isVisible={isVisible} 
                    className="text-xl font-bold text-yellow-300"
                    options={{ maximumFractionDigits: 0 }}
                />
            </div>
        </div>
    );
};


export const InteractiveAnalysisPlanner: React.FC<PlannerProps> = ({ settings, loans, projects, totalBalance, isBalanceVisible }) => {
    const [scenario, setScenario] = useState<'work' | 'personal'>('work');
    const [checkedItems, setCheckedItems] = useState<{ revenus: Set<string>; charges: Set<string>; projets: Set<string> }>({
        revenus: new Set(),
        charges: new Set(),
        projets: new Set(),
    });

     const { allIncomes, workExpenses, incompressibleExpenses, projectsWithMonthlyNeeds } = useMemo(() => {
        const incomes = [
            ...(settings.fixedIncomes || []).map(i => ({ ...i, isEnabled: true })),
            ...(settings.incomeSources || []).filter(s => s.isEnabled)
        ];
        const workExp = (settings.fixedExpenses || []).filter(fe => fe.linkedTo === 'user_job' && fe.isEnabled);
        const incompressibleExp: FixedExpense[] = (settings.fixedExpenses || [])
            .filter(fe => fe.linkedTo !== 'user_job' && fe.isEnabled)
            // Fix: Add the required 'dayOfMonth' property and use the 'ExpensePriority' enum to match the 'FixedExpense' type.
            .concat(loans.map(l => ({ id: l.id, name: `Prêt: ${l.name}`, amount: l.monthlyPayment, isEnabled: true, priority: ExpensePriority.URGENT, category: 'Dettes & Emprunts', dayOfMonth: new Date(l.nextDueDate).getDate() } as FixedExpense)));
        const projectsNeeds = projects.map(p => {
            const remainingAmount = p.targetAmount - p.currentAmount;
            if (remainingAmount <= 0) return { ...p, monthlyNeed: 0 };
            const daysRemaining = Math.max(1, (new Date(p.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            const monthsRemaining = daysRemaining / 30.44;
            const monthlyNeed = monthsRemaining > 0 ? remainingAmount / monthsRemaining : 0;
            return { ...p, monthlyNeed };
        });
        return { allIncomes: incomes, workExpenses: workExp, incompressibleExpenses: incompressibleExp, projectsWithMonthlyNeeds: projectsNeeds };
    }, [settings, loans, projects]);
    
    useEffect(() => {
        if (scenario === 'work') {
            setCheckedItems({
                revenus: new Set(allIncomes.map(i => i.id)),
                charges: new Set([...workExpenses, ...incompressibleExpenses].map(c => c.id)),
                projets: new Set(projectsWithMonthlyNeeds.map(p => p.id))
            });
        } else {
            setCheckedItems({
                revenus: new Set(),
                charges: new Set(incompressibleExpenses.map(c => c.id)),
                projets: new Set(projectsWithMonthlyNeeds.map(p => p.id))
            });
        }
    }, [scenario, allIncomes, workExpenses, incompressibleExpenses, projectsWithMonthlyNeeds]);


    const handleCheckChange = (type: 'revenus' | 'charges' | 'projets', id: string) => {
        setCheckedItems(prev => {
            const newSet = new Set(prev[type]);
            if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
            return { ...prev, [type]: newSet };
        });
    };

    const { totalRevenus, totalWorkExpenses, totalIncompressible, totalProjets, netFlow, totalChargesWorkScenario, totalChargesPersonalScenario } = useMemo(() => {
        const revenus = allIncomes.filter(i => checkedItems.revenus.has(i.id)).reduce((sum, i) => sum + i.amount, 0);
        const workExp = workExpenses.filter(c => checkedItems.charges.has(c.id)).reduce((sum, c) => sum + c.amount, 0);
        const incompressible = incompressibleExpenses.filter(c => checkedItems.charges.has(c.id)).reduce((sum, c) => sum + c.amount, 0);
        const projets = projectsWithMonthlyNeeds.filter(p => checkedItems.projets.has(p.id)).reduce((sum, p) => sum + p.monthlyNeed, 0);

        const fullWorkExpenses = workExpenses.reduce((s, c) => s + c.amount, 0);
        const fullIncompressible = incompressibleExpenses.reduce((s, c) => s + c.amount, 0);
        const fullProjects = projectsWithMonthlyNeeds.reduce((s, p) => s + p.monthlyNeed, 0);

        return {
            totalRevenus: revenus,
            totalWorkExpenses: workExp,
            totalIncompressible: incompressible,
            totalProjets: projets,
            netFlow: revenus - workExp - incompressible - projets,
            totalChargesWorkScenario: fullWorkExpenses + fullIncompressible + fullProjects,
            totalChargesPersonalScenario: fullIncompressible + fullProjects
        };
    }, [checkedItems, allIncomes, workExpenses, incompressibleExpenses, projectsWithMonthlyNeeds]);
    
    return (
        <div className="space-y-6">
            <div className="flex justify-center mb-6">
                <div className="flex rounded-lg p-1 bg-mokafi-black">
                    <button onClick={() => setScenario('personal')} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${scenario === 'personal' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Vie Personnelle</button>
                    <button onClick={() => setScenario('work')} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${scenario === 'work' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Je travaille</button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                <PlannerColumn title="Revenus Mensuels">
                    {allIncomes.map(i => (
                        <CheckboxItem key={i.id} id={i.id} label={i.name} amount={i.amount} isVisible={isBalanceVisible} checked={checkedItems.revenus.has(i.id)} onChange={(id) => handleCheckChange('revenus', id)} />
                    ))}
                </PlannerColumn>
                <div className="bg-mokafi-slate p-4 rounded-lg flex-1 min-w-[280px] flex flex-col">
                    <h3 className="font-bold text-lg mb-3 text-center text-mokafi-emerald">Charges Mensuelles</h3>
                     <div className="space-y-2 overflow-y-auto pr-2 flex-grow">
                        <h4 className="text-sm font-bold text-mokafi-text-dark mb-2">Dépenses liées au travail</h4>
                        {workExpenses.map(c => <CheckboxItem key={c.id} id={c.id} label={c.name} amount={c.amount} isVisible={isBalanceVisible} checked={checkedItems.charges.has(c.id)} onChange={(id) => handleCheckChange('charges', id)} />)}
                        <h4 className="text-sm font-bold text-mokafi-text-dark mt-4 mb-2">Charges Incompressibles</h4>
                        {incompressibleExpenses.map(c => <CheckboxItem key={c.id} id={c.id} label={c.name} amount={c.amount} isVisible={isBalanceVisible} checked={checkedItems.charges.has(c.id)} onChange={(id) => handleCheckChange('charges', id)} />)}
                     </div>
                </div>
                <PlannerColumn title="Projets Mensuels">
                    {projectsWithMonthlyNeeds.map(p => (
                         <CheckboxItem key={p.id} id={p.id} label={p.name} amount={p.monthlyNeed} isVisible={isBalanceVisible} checked={checkedItems.projets.has(p.id)} onChange={(id) => handleCheckChange('projets', id)} subLabel="Contribution requise" />
                    ))}
                </PlannerColumn>
            </div>
            
            <div className="bg-mokafi-slate p-6 rounded-lg mt-6">
                <h3 className="text-xl font-bold text-center mb-4 text-mokafi-emerald">Analyse du Scénario</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                    <div className="bg-mokafi-black/30 p-3 rounded-lg"><p className="text-mokafi-text-dark text-xs">Revenus</p><BalanceDisplay value={totalRevenus} isVisible={isBalanceVisible} className="text-lg font-bold text-emerald-400" /></div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg"><p className="text-mokafi-text-dark text-xs">Dépenses Travail</p><BalanceDisplay value={totalWorkExpenses} isVisible={isBalanceVisible} className="text-lg font-bold text-red-400" /></div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg"><p className="text-mokafi-text-dark text-xs">Charges Perso</p><BalanceDisplay value={totalIncompressible} isVisible={isBalanceVisible} className="text-lg font-bold text-red-400" /></div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg"><p className="text-mokafi-text-dark text-xs">Projets</p><BalanceDisplay value={totalProjets} isVisible={isBalanceVisible} className="text-lg font-bold text-orange-400" /></div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg col-span-2 md:col-span-1"><p className="text-mokafi-text-dark text-xs">Capacité d'Épargne</p><BalanceDisplay value={netFlow} isVisible={isBalanceVisible} className={`text-lg font-bold ${netFlow >= 0 ? 'text-emerald-400' : 'text-red-400'}`} /></div>
                </div>
                <ComparisonChart workTotal={totalChargesWorkScenario} personalTotal={totalChargesPersonalScenario} isVisible={isBalanceVisible} />
            </div>
        </div>
    );
};