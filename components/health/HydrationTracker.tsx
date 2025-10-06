import React, { useMemo } from 'react';
import { HealthProfile, AppSettings, WaterEntry, ActivityEntry } from '../../types';
import { WaterDropIcon } from '../icons/WaterDropIcon';

interface HydrationTrackerProps {
    healthProfile: HealthProfile;
    settings: AppSettings;
    waterEntries: WaterEntry[];
    activityEntries: ActivityEntry[];
}

const tips = [
    "Boire de l'eau améliore l'énergie et les fonctions cérébrales.",
    "Une bonne hydratation aide à maximiser les performances physiques.",
    "Boire de l'eau avant les repas peut aider à la gestion du poids.",
    "L'eau aide à prévenir les maux de tête et les migraines.",
    "Une hydratation adéquate est essentielle pour la santé de la peau."
];

const recommendations = [
  "Au lever : Commencez la journée avec un grand verre d'eau.",
  "Avant chaque repas : Aide à la digestion et à la satiété.",
  "Durant les activités : Buvez avant, pendant et après le sport.",
  "En cas de besoin accru : Augmentez par temps chaud ou en cas de fièvre."
];

export const HydrationTracker: React.FC<HydrationTrackerProps> = ({ healthProfile, waterEntries, activityEntries }) => {

    const dailyTip = useMemo(() => {
        const dayOfMonth = new Date().getDate();
        return tips[dayOfMonth % tips.length];
    }, []);

    const { dailyGoalMl, consumedTodayMl, progress } = useMemo(() => {
        const goalPerKg = 35; // ml per kg
        const bonusPer30MinActivity = 500; // ml

        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        const todaysActivities = activityEntries.filter(e => new Date(e.date) >= todayStart);
        const totalActivityDuration = todaysActivities.reduce((sum, entry) => sum + entry.duration, 0);
        const activityBonusMl = Math.round((totalActivityDuration / 30) * bonusPer30MinActivity);

        const baseGoal = Math.round((healthProfile.weight * goalPerKg) / 10) * 10;
        const goal = baseGoal + activityBonusMl;
        
        const todaysEntries = waterEntries.filter(e => new Date(e.date) >= todayStart);
        const consumed = todaysEntries.reduce((sum, entry) => sum + entry.amount, 0);
        
        const prog = goal > 0 ? Math.min((consumed / goal) * 100, 100) : 0;

        return { dailyGoalMl: goal, consumedTodayMl: consumed, progress: prog };
    }, [healthProfile, waterEntries, activityEntries]);

    return (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 mb-4">
                <WaterDropIcon className="w-6 h-6 text-cyan-400" />
                <h3 className="text-lg font-semibold text-white">Répartition de l'eau conseillée</h3>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-center md:space-x-8 gap-6">
                {/* Progress Circle */}
                <div className="relative w-40 h-40 flex-shrink-0">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="#293548" strokeWidth="10" />
                        <circle
                            cx="50" cy="50" r="45" fill="none" stroke="#06B6D4" strokeWidth="10"
                            strokeLinecap="round" transform="rotate(-90 50 50)"
                            strokeDasharray={`${progress * 2.83}, 283`} // 2*PI*45
                            className="transition-all duration-700 ease-in-out"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-5xl font-bold text-white">{(consumedTodayMl / 1000).toFixed(1)} L</span>
                        <span className="text-lg text-gray-400">/ {(dailyGoalMl / 1000).toFixed(1)} L</span>
                    </div>
                </div>

                {/* Recommendations */}
                <div className="w-full md:w-auto md:flex-grow">
                    <p className="text-sm text-center md:text-left text-gray-400 mb-3">Moments clés pour s'hydrater :</p>
                    <ul className="space-y-2">
                        {recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start space-x-3 p-2 bg-slate-800/50 rounded-md">
                                <WaterDropIcon className="w-4 h-4 text-cyan-400/70 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-gray-300">{rec}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="mt-6 text-center text-xs italic text-mokafi-text-dark border-t border-mokafi-border/50 pt-3">
                <p>💡 Conseil du jour : {dailyTip}</p>
            </div>
        </div>
    );
};
