import React, { useState } from 'react';
import { AppSettings } from '../../types';
import { DumbbellIcon } from '../icons/DumbbellIcon';

interface WorkoutGuideProps {
    settings: AppSettings;
}

type ActiveTab = 'muscles' | 'programs';

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick}) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-mokafi-blue text-white' : 'bg-slate-800 hover:bg-slate-700'}`}>
        {label}
    </button>
);

export const WorkoutGuide: React.FC<WorkoutGuideProps> = ({ settings }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('muscles');
    const { workoutGuide } = settings;
    
    return (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 mb-4">
                <DumbbellIcon className="w-6 h-6 text-mokafi-blue" />
                <h3 className="text-lg font-semibold text-white">Guide d'Entraînement</h3>
            </div>
            
            <div className="flex justify-center mb-4 p-1 bg-slate-800/50 rounded-lg">
                <TabButton label="Groupes Musculaires" isActive={activeTab === 'muscles'} onClick={() => setActiveTab('muscles')} />
                <TabButton label="Programmes" isActive={activeTab === 'programs'} onClick={() => setActiveTab('programs')} />
            </div>

            <div className="max-h-80 overflow-y-auto pr-2">
                {activeTab === 'muscles' && (
                    <div className="space-y-3">
                        {Object.entries(workoutGuide.muscleGroups).map(([group, exercises]) => (
                            <div key={group} className="bg-slate-800/50 p-3 rounded-lg">
                                <h4 className="font-bold text-mokafi-text-light">{group}</h4>
                                <p className="text-sm text-mokafi-text-dark">{exercises}</p>
                            </div>
                        ))}
                    </div>
                )}
                 {activeTab === 'programs' && (
                    <div className="space-y-4">
                        {Object.entries(workoutGuide.programs).map(([programName, days]) => (
                            <div key={programName} className="bg-slate-800/50 p-3 rounded-lg">
                                <h4 className="font-bold text-mokafi-text-light mb-2">{programName}</h4>
                                <div className="space-y-1 text-sm">
                                    {Object.entries(days).map(([day, workout]) => (
                                        <div key={day} className="flex">
                                            <span className="font-semibold text-mokafi-text-dark w-28 flex-shrink-0">{day}:</span>
                                            <span className="text-mokafi-text-light">{workout}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};