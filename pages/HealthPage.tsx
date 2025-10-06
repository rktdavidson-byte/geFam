

import React, { useState } from 'react';
import { HealthProfile as HealthProfileType, WeightEntry, MealEntry, ActivityEntry, AppSettings, WaterEntry, BloodPressureEntry, GlucoseEntry, Transaction } from '../types';
import { HealthProfile } from '../components/health/HealthProfile';
import { LogEntryForms } from '../components/health/LogEntryForms';
import { DailyNutritionSummary } from '../components/health/DailyNutritionSummary';
import { VitalsDashboard } from '../components/health/VitalsDashboard';
import { FoodLogHistory } from '../components/health/FoodLogHistory';
import { WorkoutGuide } from '../components/health/WorkoutGuide';
import { HydrationTracker } from '../components/health/HydrationTracker';

interface HealthPageProps {
    profile: HealthProfileType;
    setProfile: React.Dispatch<React.SetStateAction<HealthProfileType>>;
    weightEntries: WeightEntry[];
    setWeightEntries: React.Dispatch<React.SetStateAction<WeightEntry[]>>;
    mealEntries: MealEntry[];
    setMealEntries: React.Dispatch<React.SetStateAction<MealEntry[]>>;
    activityEntries: ActivityEntry[];
    setActivityEntries: React.Dispatch<React.SetStateAction<ActivityEntry[]>>;
    settings: AppSettings;
    waterEntries: WaterEntry[];
    addWaterEntry: (amount: number, date: string) => void;
    bloodPressureEntries: BloodPressureEntry[];
    addBloodPressureEntry: (entry: Omit<BloodPressureEntry, 'id'>) => void;
    glucoseEntries: GlucoseEntry[];
    addGlucoseEntry: (entry: Omit<GlucoseEntry, 'id'>) => void;
    transactions: Transaction[];
}

type Period = 'day' | 'week' | 'month';

const PeriodSelector: React.FC<{ activePeriod: Period, setActivePeriod: (p: Period) => void }> = ({ activePeriod, setActivePeriod }) => (
    <div className="flex justify-center items-center gap-2 p-1 mb-6 bg-mokafi-black rounded-lg max-w-xs mx-auto">
        <button onClick={() => setActivePeriod('day')} className={`px-4 py-2 w-full text-sm font-medium rounded-md transition-colors ${activePeriod === 'day' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Jour</button>
        <button onClick={() => setActivePeriod('week')} className={`px-4 py-2 w-full text-sm font-medium rounded-md transition-colors ${activePeriod === 'week' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Semaine</button>
        <button onClick={() => setActivePeriod('month')} className={`px-4 py-2 w-full text-sm font-medium rounded-md transition-colors ${activePeriod === 'month' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Mois</button>
    </div>
);


export const HealthPage: React.FC<HealthPageProps> = (props) => {
  const [activePeriod, setActivePeriod] = useState<Period>('day');

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        {/* 1. Profil Santé */}
        <HealthProfile profile={props.profile} setProfile={props.setProfile} />
        
        {/* 2. Suivi d'hydratation */}
        <HydrationTracker 
            healthProfile={props.profile}
            settings={props.settings}
            waterEntries={props.waterEntries}
            activityEntries={props.activityEntries}
        />
        
        {/* 3. Suivi des signes vitaux & poids */}
        <VitalsDashboard 
            bloodPressureEntries={props.bloodPressureEntries}
            glucoseEntries={props.glucoseEntries}
            weightEntries={props.weightEntries}
        />

        {/* 4. Bilan et Journal */}
        <div className="bg-mokafi-slate border border-mokafi-border rounded-xl p-4 sm:p-6 space-y-6">
            <PeriodSelector activePeriod={activePeriod} setActivePeriod={setActivePeriod} />
            <DailyNutritionSummary 
                profile={props.profile}
                mealEntries={props.mealEntries}
                activityEntries={props.activityEntries}
                waterEntries={props.waterEntries}
                period={activePeriod}
            />
             <FoodLogHistory 
                mealEntries={props.mealEntries} 
                settings={props.settings}
                transactions={props.transactions}
                activityEntries={props.activityEntries}
                waterEntries={props.waterEntries}
                period={activePeriod}
            />
        </div>
        
        {/* 5. Enregistrement une entree */}
        <LogEntryForms {...props}/>
        
        {/* 6. Guide d'entraînement */}
        <WorkoutGuide settings={props.settings} />

    </div>
  );
};