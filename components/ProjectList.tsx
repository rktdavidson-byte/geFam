import React from 'react';
import { Project } from '../types';
import { TargetIcon } from './icons/TargetIcon';
import { BalanceDisplay } from './BalanceDisplay';

interface ProjectListProps {
  projects: Project[];
  isBalanceVisible: boolean;
}

export const ProjectList: React.FC<ProjectListProps> = ({ projects, isBalanceVisible }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Aperçu des Projets</h3>
      <div className="space-y-4">
        {projects.map(project => {
          const progress = project.targetAmount > 0 ? Math.min((project.currentAmount / project.targetAmount) * 100, 100) : 0;
          return (
            <div key={project.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-2">
                    <TargetIcon className="w-5 h-5 text-indigo-500"/>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{project.name}</span>
                </div>
                <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
                <div 
                  className="bg-indigo-500 h-2.5 rounded-full" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <div className="text-right text-xs text-gray-500 dark:text-gray-400 mt-1">
                <BalanceDisplay value={project.currentAmount} isVisible={isBalanceVisible} options={{ style: 'decimal' }} />
                {' / '}
                <BalanceDisplay value={project.targetAmount} isVisible={isBalanceVisible} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};