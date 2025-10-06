import React, { useMemo, useRef } from 'react';
import { Project, ProjectTaskStatus } from '../../types';
import { FlagIcon } from '../icons/FlagIcon';
import { DiamondIcon } from '../icons/DiamondIcon';
import { usePanAndZoom } from '../../hooks/usePanAndZoom';
import { ZoomInIcon } from '../icons/ZoomInIcon';
import { ZoomOutIcon } from '../icons/ZoomOutIcon';


interface ProjectTimelineProps {
    projects: Project[];
}

const getMonthsInRange = (minDate: Date, maxDate: Date) => {
    const months = [];
    let currentDate = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    while (currentDate <= maxDate) {
        months.push(new Date(currentDate));
        currentDate.setMonth(currentDate.getMonth() + 1);
    }
    return months;
};

const getStatusColorInfo = (project: Project) => {
    const isIdea = project.targetAmount === 0;
    const isCompleted = !isIdea && project.currentAmount >= project.targetAmount;
    const isInProgress = !isIdea && !isCompleted && project.contributions.length > 0;
    
    if (isCompleted) return { bg: 'bg-mokafi-emerald', light_bg: 'bg-mokafi-emerald/30' };
    if (isInProgress) return { bg: 'bg-mokafi-blue', light_bg: 'bg-mokafi-blue/30' };
    if (isIdea) return { bg: 'bg-mokafi-purple', light_bg: 'bg-mokafi-purple/30' };
    return { bg: 'bg-slate-700', light_bg: 'bg-slate-700/30' }; // Planning
};


export const ProjectTimeline: React.FC<ProjectTimelineProps> = ({ projects }) => {
    const timelineContainerRef = useRef<HTMLDivElement>(null);
    const { zoom, panX, handleZoomIn, handleZoomOut } = usePanAndZoom(timelineContainerRef);

    const { minDate, maxDate, totalDays, months } = useMemo(() => {
        if (projects.length === 0) {
            const now = new Date();
            const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
            const end = new Date(now.getFullYear(), now.getMonth() + 3, 0);
            return { minDate: start, maxDate: end, totalDays: (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24), months: getMonthsInRange(start, end) };
        }

        const dates = projects.flatMap(p => [new Date(p.startDate), new Date(p.deadline)]);
        const min = new Date(Math.min(...dates.map(d => d.getTime())));
        const max = new Date(Math.max(...dates.map(d => d.getTime())));
        
        min.setMonth(min.getMonth() - 1);
        max.setMonth(max.getMonth() + 2);
        min.setDate(1);

        const total = (max.getTime() - min.getTime()) / (1000 * 60 * 60 * 24);
        const monthList = getMonthsInRange(min, max);

        return { minDate: min, maxDate: max, totalDays: total, months: monthList };
    }, [projects]);

    const dateToPercent = (date: Date) => {
        const dateMs = new Date(date).getTime();
        const minMs = minDate.getTime();
        const totalMs = maxDate.getTime() - minMs;
        return ((dateMs - minMs) / totalMs) * 100;
    };

    const allMilestones = useMemo(() => {
        return projects.flatMap(p => ([
            { project: p, date: new Date(p.startDate), type: 'start' as const },
            { project: p, date: new Date(p.deadline), type: 'end' as const }
        ])).sort((a, b) => a.date.getTime() - b.date.getTime());
    }, [projects]);
    
    const todayPercent = dateToPercent(new Date());

    return (
        <div className="bg-mokafi-slate border border-mokafi-border rounded-xl p-4 relative">
            <div className="absolute top-4 right-4 z-20 flex space-x-1 bg-mokafi-black/50 p-1 rounded-lg">
                <button onClick={handleZoomOut} className="p-2 text-mokafi-text-dark hover:text-white transition-colors rounded-md" aria-label="Zoom arrière"><ZoomOutIcon className="w-5 h-5"/></button>
                <button onClick={handleZoomIn} className="p-2 text-mokafi-text-dark hover:text-white transition-colors rounded-md" aria-label="Zoom avant"><ZoomInIcon className="w-5 h-5"/></button>
            </div>
            
            <div ref={timelineContainerRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
                <div className="relative" style={{ minHeight: `${projects.length * 28 + 88}px` }}>
                    <div 
                        className="relative" 
                        style={{ 
                            width: `${100 * zoom}%`, 
                            transform: `translateX(${panX}px)`,
                        }}
                    >
                        {/* Timeline Header */}
                        <div className="h-8 flex sticky top-0 bg-mokafi-slate z-10">
                            {months.map((month, index) => {
                                const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
                                const widthPercent = (daysInMonth / totalDays) * 100;
                                return (
                                    <div key={index} style={{ width: `${widthPercent}%` }} className="text-center text-xs font-semibold text-mokafi-text-dark border-r border-mokafi-border/50 flex items-center justify-center">
                                        {String(month.getMonth() + 1).padStart(2, '0')}/{month.getFullYear().toString().slice(-2)}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Milestones Track */}
                        <div className="h-14 relative border-y border-mokafi-border/50 my-2">
                            {todayPercent >= 0 && todayPercent <= 100 && (
                                 <div className="absolute top-0 bottom-0 w-px bg-red-400 z-10" style={{ left: `${todayPercent}%` }}>
                                     <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 bg-mokafi-slate px-1 rounded text-xs font-bold text-red-400">
                                        Auj.
                                    </div>
                                 </div>
                            )}
                            {allMilestones.map(({ date, type }, index) => (
                                <div
                                    key={`${date.toISOString()}-${index}`}
                                    className="absolute"
                                    style={{ left: `${dateToPercent(date)}%`, top: '50%', transform: 'translate(-50%, -50%)' }}
                                >
                                    <div className="flex flex-col items-center">
                                        <div className="w-px h-4 bg-mokafi-border/50"></div>
                                        <div className="my-0.5">
                                            {type === 'start' ? <FlagIcon className="w-4 h-4 text-mokafi-emerald" /> : <DiamondIcon className="w-3 h-3 text-mokafi-blue" />}
                                        </div>
                                        <div className="w-px h-4 bg-mokafi-border/50"></div>
                                        <p className="text-center text-[10px] text-mokafi-text-dark font-semibold whitespace-nowrap absolute" style={{ top: '100%', marginTop: '8px' }}>
                                            {date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Project Bars */}
                        <div className="pt-2 relative space-y-1">
                            {todayPercent >= 0 && todayPercent <= 100 && <div className="absolute top-0 bottom-0 w-px bg-red-400/30" style={{ left: `${todayPercent}%` }}></div>}
                            {projects.map((project) => {
                                const leftPercent = dateToPercent(new Date(project.startDate));
                                const rightPercent = dateToPercent(new Date(project.deadline));
                                const widthPercent = rightPercent - leftPercent;
                                
                                let progress = 0;
                                const isIdea = project.targetAmount === 0;
                                if (isIdea) {
                                    const totalTasks = project.tasks?.length || 0;
                                    const completedTasks = project.tasks?.filter(t => t.status === ProjectTaskStatus.DONE).length || 0;
                                    progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
                                } else {
                                    progress = (project.currentAmount / project.targetAmount) * 100;
                                }
                                progress = Math.min(100, Math.max(0, progress));
                                const colors = getStatusColorInfo(project);
                                
                                return (
                                    <div key={project.id} className="relative" style={{ height: '26px' }}>
                                        <div
                                            className="absolute h-[22px] top-[2px] rounded"
                                            style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                                            title={`${project.name}`}
                                        >
                                            <div className={`absolute inset-0 rounded ${colors.light_bg}`}></div>
                                            <div className={`absolute h-full rounded ${colors.bg}`} style={{ width: `${progress}%` }}></div>
                                            <div className="relative h-full flex items-center justify-between px-2">
                                                <span className="text-white text-xs font-semibold truncate">{project.name}</span>
                                                <div className="flex items-center space-x-2 flex-shrink-0">
                                                    <span className="text-white text-[10px] font-mono whitespace-nowrap">
                                                        {new Date(project.startDate).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})} - {new Date(project.deadline).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})}
                                                    </span>
                                                    <span className="text-white text-xs font-bold bg-black/20 px-1.5 py-0.5 rounded">{Math.round(progress)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
