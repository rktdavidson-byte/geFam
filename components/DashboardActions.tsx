

import React, { useMemo } from 'react';
import { Debt, Loan, Project, DebtStatus, AppSettings, DebtType, ExpensePriority } from '../types';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';
import { TargetIcon } from './icons/TargetIcon';

interface DashboardActionsProps {
    debts: Debt[];
    loans: Loan[];
    projects: Project[];
    settings: AppSettings;
}

const ActionItem: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 text-mokafi-text-dark mt-1">{icon}</div>
        <div>
            <p className="text-xs text-mokafi-text-dark">{title}</p>
            <div className="text-sm font-semibold text-mokafi-text-light">{children}</div>
        </div>
    </div>
);

const PRIORITY_ORDER_FOR_DASHBOARD: ExpensePriority[] = [
    ExpensePriority.URGENT,
    ExpensePriority.HIGH,
    ExpensePriority.MEDIUM,
    ExpensePriority.LOW,
];

export const DashboardActions: React.FC<DashboardActionsProps> = ({ debts, loans, projects, settings }) => {
    const { upcomingDeadlines, nextProjectItem } = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        
        const thirtyDaysFromNow = new Date(now);
        thirtyDaysFromNow.setDate(now.getDate() + 30);
        
        const upcomingDebts = debts
            .filter(d => d.status !== DebtStatus.PAID && new Date(d.dueDate) >= now && new Date(d.dueDate) <= thirtyDaysFromNow)
            .map(d => ({ 
                date: new Date(d.dueDate), 
                name: `Dette: ${d.contact}`,
                priority: d.type === DebtType.DEBT ? ExpensePriority.URGENT : ExpensePriority.MEDIUM 
            }));

        const upcomingLoans = loans
            .filter(l => new Date(l.nextDueDate) >= now && new Date(l.nextDueDate) <= thirtyDaysFromNow)
            .map(l => ({ 
                date: new Date(l.nextDueDate), 
                name: `Prêt: ${l.name}`,
                priority: ExpensePriority.HIGH
            }));
        
        const upcomingFixedExpenses = settings.fixedExpenses
            .filter(fe => fe.isEnabled && fe.dayOfMonth)
            .map(fe => {
                let nextDate = new Date(now.getFullYear(), now.getMonth(), fe.dayOfMonth);
                if (nextDate < now) {
                    nextDate.setMonth(now.getMonth() + 1);
                }
                return {
                    date: nextDate,
                    name: `Fixe: ${fe.name}`,
                    priority: fe.priority
                };
            })
            .filter(fe => fe.date <= thirtyDaysFromNow);

        const allDueItems = [...upcomingDebts, ...upcomingLoans, ...upcomingFixedExpenses].sort((a, b) => a.date.getTime() - b.date.getTime());
        
        const nextProject = projects
            .filter(p => p.currentAmount < p.targetAmount && new Date(p.deadline) >= now)
            .sort((a,b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())[0];

        return { upcomingDeadlines: allDueItems, nextProjectItem: nextProject || null };
    }, [debts, loans, projects, settings]);

    const deadlinesByPriority = useMemo(() => {
        const groups: { [key in ExpensePriority]?: typeof upcomingDeadlines } = {};
        for (const item of upcomingDeadlines) {
            if (!groups[item.priority]) {
                groups[item.priority] = [];
            }
            groups[item.priority]!.push(item);
        }
        return groups;
    }, [upcomingDeadlines]);


    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg space-y-4">
            <h3 className="text-lg font-semibold text-mokafi-text-light">Aperçu & Raccourcis</h3>
            <div className="space-y-4">
                {upcomingDeadlines.length > 0 ? (
                    PRIORITY_ORDER_FOR_DASHBOARD.map(priority => {
                        const items = deadlinesByPriority[priority];
                        if (!items || items.length === 0) return null;

                        return (
                            <div key={priority}>
                                <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${
                                    priority === ExpensePriority.URGENT ? 'text-red-400' :
                                    priority === ExpensePriority.HIGH ? 'text-orange-400' :
                                    'text-mokafi-text-dark'
                                }`}>{priority}</p>
                                <div className="space-y-2">
                                    {items.map((item, index) => (
                                        <div key={`${item.name}-${index}`} className="flex items-center space-x-3">
                                            <div className="flex-shrink-0 text-mokafi-text-dark"><CalendarDaysIcon className="w-4 h-4" /></div>
                                            <div className="flex-1 flex justify-between items-center">
                                                <p className="text-sm font-medium text-mokafi-text-light">{item.name}</p>
                                                <p className="text-xs text-mokafi-text-dark font-mono">{item.date.toLocaleDateString('fr-FR', {day: '2-digit', month: 'short'})}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    })
                ) : (
                    <ActionItem icon={<CalendarDaysIcon className="w-5 h-5" />} title="Prochaine Échéance">
                        <span className="text-gray-500">Aucune échéance à venir</span>
                    </ActionItem>
                )}
                
                <div className="border-t border-mokafi-border pt-4">
                    <ActionItem icon={<TargetIcon className="w-5 h-5" />} title="Prochain Objectif">
                        {nextProjectItem ? (
                            <>
                                {nextProjectItem.name}
                                <span className="text-mokafi-text-dark ml-2">{new Date(nextProjectItem.deadline).toLocaleDateString('fr-FR')}</span>
                            </>
                        ) : (
                            <span className="text-gray-500">Aucun projet en cours</span>
                        )}
                    </ActionItem>
                </div>
            </div>
        </div>
    );
};