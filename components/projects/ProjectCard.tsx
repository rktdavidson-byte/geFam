import React, { useState, useMemo } from 'react';
import { Project, ProjectPriority, ProjectStatus, ProjectTask, ProjectTaskStatus, ProgressCalculationMode } from '../../types';
import { BalanceDisplay } from '../BalanceDisplay';
import { BriefcaseIcon } from '../icons/BriefcaseIcon';
import { UserIcon } from '../icons/UserIcon';
import { FlagIcon } from '../icons/FlagIcon';
import { PencilIcon } from '../icons/PencilIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { PlusIcon } from '../icons/PlusIcon';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';
import { FolderIcon } from '../icons/FolderIcon';
import { PlayIcon } from '../icons/PlayIcon';
import { PauseIcon } from '../icons/PauseIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { TrophyIcon } from '../icons/TrophyIcon';
import { DollarSignIcon } from '../icons/DollarSignIcon';
import { CalendarDaysIcon } from '../icons/CalendarDaysIcon';
import { ClockIcon } from '../icons/ClockIcon';
import { ExclamationTriangleIcon } from '../icons/ExclamationTriangleIcon';
import { getCompletionStatus } from '../../pages/ProjectsPage';


interface ProjectCardProps {
  project: Project;
  isBalanceVisible: boolean;
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
  onContribute: (project: Project) => void;
  onUpdateTask: (projectId: string, taskId: string, updatedTaskData: Partial<ProjectTask>) => void;
  onUpdateManualProgress: (projectId: string, progress: number) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
}

const PriorityIndicator: React.FC<{ priority: ProjectPriority }> = ({ priority }) => {
    const styles = {
        [ProjectPriority.LOW]: 'bg-green-500/10 text-green-400',
        [ProjectPriority.MEDIUM]: 'bg-yellow-500/10 text-yellow-400',
        [ProjectPriority.HIGH]: 'bg-red-500/10 text-red-400',
    };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[priority]}`}>{priority}</span>
}

const ProjectTypeIndicator: React.FC<{ category: string, subCategory?: string }> = ({ category, subCategory }) => {
    let icon = <BriefcaseIcon className="w-4 h-4 text-cyan-500" />;
    if (category.toLowerCase().includes('personnel')) icon = <UserIcon className="w-4 h-4 text-purple-500" />;
    if (category.toLowerCase().includes('autres')) icon = <FolderIcon className="w-4 h-4 text-yellow-500" />;

    return (
        <div className="flex items-center space-x-1.5 text-sm text-mokafi-text-dark">
            {icon}
            <span>{subCategory || category}</span>
        </div>
    )
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, isBalanceVisible, onEdit, onDelete, onContribute, onUpdateTask, onUpdateManualProgress, onUpdateProjectStatus }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const { tasksCompleted, totalTasks } = useMemo(() => ({
        tasksCompleted: project.tasks?.filter(t => t.status === ProjectTaskStatus.DONE).length || 0,
        totalTasks: project.tasks?.length || 0,
    }), [project.tasks]);

    const progress = useMemo(() => {
        switch (project.progressCalculationMode) {
            case ProgressCalculationMode.MANUAL:
                return project.manualProgress || 0;
            case ProgressCalculationMode.FINANCIAL:
                 if (project.targetAmount <= 0) return 0;
                return Math.min((project.currentAmount / project.targetAmount) * 100, 100);
            case ProgressCalculationMode.UNWEIGHTED_TASKS:
                if (totalTasks === 0) return 0;
                return (tasksCompleted / totalTasks) * 100;
            case ProgressCalculationMode.WEIGHTED_TASKS:
                if (totalTasks === 0) return 0;
                const completedWeight = project.tasks
                    .filter(t => t.status === ProjectTaskStatus.DONE)
                    .reduce((sum, task) => sum + (task.weight || 0), 0);
                return Math.min(100, completedWeight);
            default:
                 return 0;
        }
    }, [project, tasksCompleted, totalTasks]);


    const daysRemaining = project.deadline ? Math.max(0, Math.ceil((new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))) : null;
    const isFunded = project.targetAmount > 0 && project.currentAmount >= project.targetAmount;
    
    const completionStatusInfo = useMemo(() => getCompletionStatus(project), [project]);

    const { actualCost, estimatedProfit, profitMargin } = useMemo(() => {
        const cost = project.tasks.reduce((sum, task) => sum + (task.actualCost || 0), 0);
        if (!project.sellingPrice || project.sellingPrice <= 0) {
            return { actualCost: cost, estimatedProfit: 0, profitMargin: 0 };
        }
        const profit = project.sellingPrice - cost;
        const margin = cost > 0 ? (profit / cost) * 100 : Infinity; // Avoid division by zero
        return { actualCost: cost, estimatedProfit: profit, profitMargin: margin };
    }, [project.tasks, project.sellingPrice]);

    const handleTaskToggle = (taskId: string, currentStatus: ProjectTaskStatus) => {
        const newStatus = currentStatus === ProjectTaskStatus.DONE ? ProjectTaskStatus.TODO : ProjectTaskStatus.DONE;
        onUpdateTask(project.id, taskId, { status: newStatus });
    };

    const handleFinishProject = () => {
        if (window.confirm("Êtes-vous sûr de vouloir marquer ce projet comme terminé ?")) {
            onUpdateProjectStatus(project.id, ProjectStatus.COMPLETED);
        }
    }

  return (
    <div className="group relative bg-gradient-to-br from-mokafi-slate to-slate-800 border border-mokafi-border p-5 rounded-xl shadow-lg flex flex-col justify-between transition-all duration-300 hover:shadow-mokafi-blue/20 hover:-translate-y-1">
      <div>
        {project.status === ProjectStatus.COMPLETED && completionStatusInfo && (
            <div className={`absolute top-3 right-3 flex items-center space-x-1.5 px-2 py-1 rounded-full text-xs font-bold z-10 ${
                completionStatusInfo.status === 'early' ? 'bg-emerald-500/10 text-emerald-400' :
                completionStatusInfo.status === 'on-time' ? 'bg-cyan-500/10 text-cyan-400' :
                'bg-red-500/10 text-red-400'
            }`}>
                {completionStatusInfo.status === 'early' && <TrophyIcon className="w-4 h-4" />}
                {completionStatusInfo.status === 'on-time' && <ClockIcon className="w-4 h-4" />}
                {completionStatusInfo.status === 'late' && <ExclamationTriangleIcon className="w-4 h-4" />}
                <span>
                    {completionStatusInfo.status === 'early' && `Fini ${completionStatusInfo.daysDiff}j en avance`}
                    {completionStatusInfo.status === 'on-time' && 'Fini à temps'}
                    {completionStatusInfo.status === 'late' && `Fini avec ${completionStatusInfo.daysDiff}j de retard`}
                </span>
            </div>
        )}
        <div className="flex justify-between items-start mb-3">
            <div>
                <h4 className="font-bold text-lg text-mokafi-text-light">{project.name}</h4>
                <ProjectTypeIndicator category={project.category} subCategory={project.subCategory}/>
            </div>
            <div className="flex items-center space-x-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEdit(project)} className="text-blue-400 hover:bg-mokafi-slate-hover p-1.5 rounded-full"><PencilIcon className="w-4 h-4" /></button>
                <button onClick={() => onDelete(project.id)} className="text-red-500 hover:bg-mokafi-slate-hover p-1.5 rounded-full"><TrashIcon className="w-4 h-4" /></button>
            </div>
        </div>

        {project.targetAmount > 0 && (
            <div className="space-y-1 mb-4">
                <div className="flex justify-between text-sm font-medium text-mokafi-text-dark">
                    <span>Progression</span>
                    <span className="text-mokafi-text-light">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-mokafi-black rounded-full h-2">
                    <div className={`h-2 rounded-full ${progress >= 100 ? 'bg-mokafi-emerald' : 'bg-mokafi-blue'}`} style={{ width: `${progress}%` }}></div>
                </div>
                {project.progressCalculationMode === ProgressCalculationMode.FINANCIAL && (
                    <div className="text-right text-xs text-mokafi-text-dark">
                        <BalanceDisplay value={project.currentAmount} isVisible={isBalanceVisible} /> / <BalanceDisplay value={project.targetAmount} isVisible={isBalanceVisible} />
                    </div>
                )}
            </div>
        )}
        
        {totalTasks > 0 && (
          <div className="text-sm text-mokafi-text-dark flex justify-between items-center my-3">
              <span>Tâches complétées</span>
              <span className="font-semibold text-mokafi-text-light">{tasksCompleted} / {totalTasks}</span>
          </div>
        )}

        {isExpanded && project.sellingPrice && (
            <div className="my-4 border-t border-mokafi-border pt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-mokafi-text-dark"><DollarSignIcon className="w-4 h-4 text-cyan-400"/><span>Prix de Vente:</span></span>
                    <span className="font-semibold text-mokafi-text-light"><BalanceDisplay value={project.sellingPrice} isVisible={isBalanceVisible}/></span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-mokafi-text-dark"><DollarSignIcon className="w-4 h-4 text-red-400"/><span>Coût Réel Actuel:</span></span>
                    <span className="font-semibold text-mokafi-text-light"><BalanceDisplay value={actualCost} isVisible={isBalanceVisible}/></span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-mokafi-text-dark"><DollarSignIcon className="w-4 h-4 text-emerald-400"/><span>Bénéfice Estimé:</span></span>
                    <span className="font-semibold text-mokafi-text-light"><BalanceDisplay value={estimatedProfit} isVisible={isBalanceVisible}/></span>
                </div>
                {isFinite(profitMargin) && (
                    <div className="flex items-center justify-between">
                        <span className="flex items-center space-x-1.5 text-mokafi-text-dark"><DollarSignIcon className="w-4 h-4 text-yellow-400"/><span>Marge Nette:</span></span>
                        <span className="font-semibold text-mokafi-text-light">{profitMargin.toFixed(1)} %</span>
                    </div>
                )}
            </div>
        )}

        {isExpanded && totalTasks > 0 && (
            <div className="my-4 border-t border-mokafi-border pt-3 space-y-2 max-h-40 overflow-y-auto pr-2">
                {project.tasks.map(task => (
                    <div key={task.id} className="flex items-center">
                        <input
                            type="checkbox"
                            id={`task-${task.id}`}
                            checked={task.status === ProjectTaskStatus.DONE}
                            onChange={() => handleTaskToggle(task.id, task.status)}
                            className="h-4 w-4 rounded border-gray-500 text-mokafi-emerald focus:ring-mokafi-emerald bg-mokafi-slate cursor-pointer"
                        />
                        <label htmlFor={`task-${task.id}`} className={`ml-3 text-sm cursor-pointer ${task.status === ProjectTaskStatus.DONE ? 'line-through text-mokafi-text-dark' : 'text-mokafi-text-light'}`}>
                            {task.name}
                        </label>
                    </div>
                ))}
            </div>
        )}
      </div>

      <div className="space-y-3">
        {project.status !== ProjectStatus.IDEA && project.status !== ProjectStatus.COMPLETED && (
            <div className="bg-mokafi-black/50 p-3 rounded-lg flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <FlagIcon className="w-5 h-5 text-red-400"/>
                    <div>
                        <div className="text-sm font-semibold text-mokafi-text-light">{daysRemaining} jours restants</div>
                        <div className="text-xs text-mokafi-text-dark">Échéance: {new Date(project.deadline).toLocaleDateString('fr-FR')}</div>
                    </div>
                </div>
                <PriorityIndicator priority={project.priority} />
            </div>
        )}

        <div className="pt-1">
            {project.status === ProjectStatus.IDEA && (
                <button onClick={() => onUpdateProjectStatus(project.id, ProjectStatus.PLANNED)} className="w-full flex items-center justify-center space-x-2 bg-mokafi-blue hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg transition-transform transform hover:scale-105">
                    <CalendarDaysIcon className="w-5 h-5"/> <span>Planifier le projet</span>
                </button>
            )}
            {project.status === ProjectStatus.PLANNED && (
                <button onClick={() => onUpdateProjectStatus(project.id, ProjectStatus.IN_PROGRESS)} className="w-full flex items-center justify-center space-x-2 bg-mokafi-emerald hover:bg-mokafi-emerald-hover text-white font-semibold py-2 px-3 rounded-lg transition-transform transform hover:scale-105">
                    <PlayIcon className="w-5 h-5"/> <span>Démarrer le projet</span>
                </button>
            )}
            {project.status === ProjectStatus.PAUSED && (
                <button onClick={() => onUpdateProjectStatus(project.id, ProjectStatus.IN_PROGRESS)} className="w-full flex items-center justify-center space-x-2 bg-mokafi-emerald hover:bg-mokafi-emerald-hover text-white font-semibold py-2 px-3 rounded-lg transition-transform transform hover:scale-105">
                    <PlayIcon className="w-5 h-5"/> <span>Reprendre le projet</span>
                </button>
            )}
             {project.status === ProjectStatus.IN_PROGRESS && (
                <div className="space-y-2">
                    {project.progressCalculationMode === ProgressCalculationMode.FINANCIAL && !isFunded && (
                         <button onClick={() => onContribute(project)} className="w-full flex items-center justify-center space-x-2 bg-mokafi-blue hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg shadow-sm transition-transform transform hover:scale-105">
                            <PlusIcon className="w-5 h-5" /> <span>Contribuer</span>
                        </button>
                    )}
                    <div className="flex space-x-2">
                         <button onClick={() => onUpdateProjectStatus(project.id, ProjectStatus.PAUSED)} className="w-full flex items-center justify-center space-x-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-3 rounded-lg">
                            <PauseIcon className="w-5 h-5"/> <span>Pause</span>
                        </button>
                         <button onClick={handleFinishProject} className="w-full flex items-center justify-center space-x-2 bg-slate-600 hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-lg">
                            <CheckCircleIcon className="w-5 h-5"/> <span>Terminer</span>
                        </button>
                    </div>
                </div>
            )}
        </div>

         {(totalTasks > 0 || project.sellingPrice) && (
            <button onClick={() => setIsExpanded(p => !p)} className="w-full flex items-center justify-center space-x-1 text-sm text-mokafi-text-dark hover:text-white transition-colors pt-2">
                <span>{isExpanded ? 'Masquer les détails' : 'Voir les détails'}</span>
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
        )}
      </div>
    </div>
  );
};