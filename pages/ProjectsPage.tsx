import React, { useState, useMemo } from 'react';
import { Project, ProjectStatus, ProjectTask, ProjectTaskStatus } from '../types';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectTimeline } from '../components/projects/ProjectTimeline';
import { PortfolioMetrics } from '../components/projects/PortfolioMetrics';
import { ProjectProfitabilityChart } from '../components/projects/ProjectProfitabilityChart';

interface ProjectsPageProps {
  projects: Project[];
  isBalanceVisible: boolean;
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onContribute: (project: Project) => void;
  onUpdateTask: (projectId: string, taskId: string, updatedTaskData: Partial<ProjectTask>) => void;
  onUpdateManualProgress: (projectId: string, progress: number) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
}

type ProjectStatusTab = 'in-progress' | 'planning' | 'ideas' | 'paused' | 'completed';
type CompletionFilter = 'all' | 'early' | 'on-time' | 'late';

export const getCompletionStatus = (project: Project): { status: CompletionFilter; daysDiff: number } | null => {
    if (project.status !== ProjectStatus.COMPLETED || !project.completionDate) {
        return null;
    }
    const completion = new Date(project.completionDate);
    completion.setHours(0, 0, 0, 0);
    const deadline = new Date(project.deadline);
    deadline.setHours(0, 0, 0, 0);
    const diffTime = completion.getTime() - deadline.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: 'early', daysDiff: Math.abs(diffDays) };
    if (diffDays === 0) return { status: 'on-time', daysDiff: 0 };
    return { status: 'late', daysDiff: diffDays };
};


const TabButton: React.FC<{ label: string; count: number; isActive: boolean; onClick: () => void; }> = ({ label, count, isActive, onClick }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors relative ${
        isActive
          ? 'bg-mokafi-slate text-white'
          : 'text-mokafi-text-dark hover:bg-mokafi-slate-hover hover:text-white'
      }`}
    >
      {label}
      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${isActive ? 'bg-mokafi-blue text-white' : 'bg-mokafi-black text-mokafi-text-dark'}`}>{count}</span>
    </button>
);

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ projects, ...props }) => {
  const [activeTab, setActiveTab] = useState<ProjectStatusTab>('in-progress');
  const [completionFilter, setCompletionFilter] = useState<CompletionFilter>('all');


  const categorizedProjects = useMemo(() => {
    const categories: { [key in ProjectStatusTab]: Project[] } = {
        'ideas': [],
        'planning': [],
        'in-progress': [],
        'paused': [],
        'completed': [],
    };

    projects.forEach(p => {
        if (p.status === ProjectStatus.IDEA) categories.ideas.push(p);
        else if (p.status === ProjectStatus.PLANNED) categories.planning.push(p);
        else if (p.status === ProjectStatus.IN_PROGRESS) categories['in-progress'].push(p);
        else if (p.status === ProjectStatus.PAUSED) categories.paused.push(p);
        else if (p.status === ProjectStatus.COMPLETED) categories.completed.push(p);
    });
    
    if (activeTab === 'completed' && completionFilter !== 'all') {
        categories.completed = categories.completed.filter(p => {
            const statusInfo = getCompletionStatus(p);
            return statusInfo?.status === completionFilter;
        });
    }

    const sortByDeadline = (a: Project, b: Project) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    
    categories.planning.sort(sortByDeadline);
    categories['in-progress'].sort(sortByDeadline);
    categories.paused.sort(sortByDeadline);
    categories.completed.sort((a,b) => new Date(b.completionDate || b.deadline).getTime() - new Date(a.completionDate || a.deadline).getTime());
    
    return categories;
  }, [projects, completionFilter, activeTab]);
  
  const currentProjectsForCards = categorizedProjects[activeTab];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-mokafi-text-light">Gestion des Projets</h2>
        <div className="flex items-center gap-4">
          <button 
            onClick={props.onAddProject}
            className="bg-mokafi-emerald hover:bg-mokafi-emerald-hover text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-transform transform hover:scale-105"
          >
            Ajouter un Projet / Idée
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 p-1 bg-mokafi-slate-hover rounded-lg">
        <TabButton label="En cours" count={categorizedProjects['in-progress'].length} isActive={activeTab === 'in-progress'} onClick={() => setActiveTab('in-progress')} />
        <TabButton label="Planifiés" count={categorizedProjects['planning'].length} isActive={activeTab === 'planning'} onClick={() => setActiveTab('planning')} />
        <TabButton label="En pause" count={categorizedProjects['paused'].length} isActive={activeTab === 'paused'} onClick={() => setActiveTab('paused')} />
        <TabButton label="Idées" count={categorizedProjects['ideas'].length} isActive={activeTab === 'ideas'} onClick={() => setActiveTab('ideas')} />
        <TabButton label="Terminés" count={projects.filter(p => p.status === ProjectStatus.COMPLETED).length} isActive={activeTab === 'completed'} onClick={() => setActiveTab('completed')} />
      </div>

      {activeTab === 'completed' && (
        <div className="flex flex-wrap items-center justify-center gap-2 p-1 bg-mokafi-black rounded-lg">
          <button onClick={() => setCompletionFilter('all')} className={`px-3 py-1 text-sm rounded-full ${completionFilter === 'all' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:bg-mokafi-slate-hover'}`}>Tout</button>
          <button onClick={() => setCompletionFilter('early')} className={`px-3 py-1 text-sm rounded-full ${completionFilter === 'early' ? 'bg-emerald-600 text-white' : 'text-mokafi-text-dark hover:bg-mokafi-slate-hover'}`}>En avance</button>
          <button onClick={() => setCompletionFilter('on-time')} className={`px-3 py-1 text-sm rounded-full ${completionFilter === 'on-time' ? 'bg-cyan-600 text-white' : 'text-mokafi-text-dark hover:bg-mokafi-slate-hover'}`}>À temps</button>
          <button onClick={() => setCompletionFilter('late')} className={`px-3 py-1 text-sm rounded-full ${completionFilter === 'late' ? 'bg-red-600 text-white' : 'text-mokafi-text-dark hover:bg-mokafi-slate-hover'}`}>En retard</button>
        </div>
      )}
      
      <ProjectProfitabilityChart projects={projects} isBalanceVisible={props.isBalanceVisible} />

      {/* Cards View */}
      {currentProjectsForCards.length === 0 ? (
        <div className="text-center py-12 bg-mokafi-slate border border-mokafi-border rounded-xl shadow-lg">
            <h3 className="text-lg font-semibold text-mokafi-text-light">Aucun projet dans cette catégorie.</h3>
            <p className="text-mokafi-text-dark mt-2">Ajoutez un projet ou changez d'onglet pour continuer.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentProjectsForCards.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              isBalanceVisible={props.isBalanceVisible}
              onEdit={props.onEditProject}
              onDelete={props.onDeleteProject}
              onContribute={props.onContribute}
              onUpdateTask={props.onUpdateTask}
              onUpdateManualProgress={props.onUpdateManualProgress}
              onUpdateProjectStatus={props.onUpdateProjectStatus}
            />
          ))}
        </div>
      )}

      {/* Timeline View */}
      <div className="space-y-6 mt-8">
        <ProjectTimeline projects={projects} />
        <PortfolioMetrics projects={projects} />
      </div>
    </div>
  );
};