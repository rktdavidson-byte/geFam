import React, { useMemo } from 'react';
import { Project } from '../../types';

interface PortfolioMetricsProps {
    projects: Project[];
}

const getStatusInfo = (project: Project): { status: 'completed' | 'in-progress' | 'planning' | 'ideas'; color: string; label: string } => {
    const isIdea = project.targetAmount === 0;
    const isCompleted = !isIdea && project.currentAmount >= project.targetAmount;
    const isInProgress = !isIdea && !isCompleted && project.contributions.length > 0;
    
    if (isCompleted) return { status: 'completed', color: 'bg-mokafi-emerald', label: 'Terminés' };
    if (isInProgress) return { status: 'in-progress', color: 'bg-mokafi-blue', label: 'En cours' };
    if (isIdea) return { status: 'ideas', color: 'bg-mokafi-purple', label: 'Idées' };
    return { status: 'planning', color: 'bg-mokafi-slate-hover', label: 'Planifiés' };
};

export const PortfolioMetrics: React.FC<PortfolioMetricsProps> = ({ projects }) => {
    const metrics = useMemo(() => {
        const stats: { [key: string]: { count: number, color: string, label: string } } = {
            'completed': { count: 0, color: 'bg-mokafi-emerald', label: 'Terminés' },
            'in-progress': { count: 0, color: 'bg-mokafi-blue', label: 'En cours' },
            'planning': { count: 0, color: 'bg-mokafi-slate-hover', label: 'Planifiés' },
            'ideas': { count: 0, color: 'bg-mokafi-purple', label: 'Idées' },
        };

        projects.forEach(p => {
            const { status } = getStatusInfo(p);
            stats[status].count++;
        });

        // Order them for display
        return [stats['in-progress'], stats['planning'], stats['ideas'], stats['completed']];
    }, [projects]);

    return (
        <div className="bg-mokafi-slate border border-mokafi-border rounded-xl p-6 mt-6">
            <h3 className="text-lg font-bold text-mokafi-text-light mb-4">Statistiques du Portefeuille</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {metrics.map(metric => (
                    <div key={metric.label} className="flex items-center space-x-3 p-3 bg-mokafi-black/50 rounded-lg">
                        <span className={`w-3 h-3 rounded-full flex-shrink-0 ${metric.color}`}></span>
                        <div>
                            <p className="text-sm text-mokafi-text-dark">{metric.label}</p>
                            <p className="text-xl font-bold text-mokafi-text-light">{metric.count}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
