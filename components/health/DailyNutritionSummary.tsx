
import React, { useMemo } from 'react';
import { HealthProfile, MealEntry, ActivityEntry, Gender, HealthGoal, WaterEntry } from '../../types';
import { FlameIcon } from '../icons/FlameIcon';
import { ProteinIcon } from '../icons/ProteinIcon';
import { CarbsIcon } from '../icons/CarbsIcon';
import { FatIcon } from '../icons/FatIcon';
import { WaterDropIcon } from '../icons/WaterDropIcon';

interface DailyNutritionSummaryProps {
  profile: HealthProfile;
  mealEntries: MealEntry[];
  activityEntries: ActivityEntry[];
  waterEntries: WaterEntry[];
  period: 'day' | 'week' | 'month';
}

const MacroTracker: React.FC<{icon: React.ReactNode, label: string, consumed: number, goal: number, unit: string, barColor: string}> = ({ icon, label, consumed, goal, unit, barColor }) => {
    const progress = goal > 0 ? (consumed / goal) * 100 : 0;
    const isExceeded = consumed >= goal;

    const displayConsumed = unit === 'L' ? consumed.toFixed(1) : Math.round(consumed);
    const displayGoal = unit === 'L' ? goal.toFixed(1) : Math.round(goal);

    return (
        <div className="text-sm">
            <div className="flex items-center space-x-2 mb-1">
                <div>{icon}</div>
                <span className="font-semibold text-gray-300">{label}</span>
                <span className={`ml-auto ${isExceeded ? 'font-bold text-emerald-400' : 'text-gray-400'}`}>
                    {displayConsumed}{unit} / {displayGoal}{unit}
                </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full ${barColor}`} style={{ width: `${Math.min(progress, 100)}%` }}></div>
            </div>
        </div>
    )
}

export const DailyNutritionSummary: React.FC<DailyNutritionSummaryProps> = ({ profile, mealEntries, activityEntries, waterEntries, period }) => {
    const { title, calorieGoal, macroGoals, caloriesConsumed, waterConsumed, waterGoalLiters, caloriesBurned, macrosConsumed } = useMemo(() => {
        const now = new Date();
        const startOfPeriod = new Date(now);
        startOfPeriod.setHours(0, 0, 0, 0);
        let daysInPeriod = 1;
        let dynamicTitle = "Bilan du Jour";

        if (period === 'week') {
            const dayOfWeek = now.getDay();
            startOfPeriod.setDate(now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)); // Start on Monday
            daysInPeriod = 7;
            dynamicTitle = "Bilan de la Semaine";
        } else if (period === 'month') {
            startOfPeriod.setDate(1);
            daysInPeriod = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            dynamicTitle = "Bilan du Mois";
        }

        const periodMeals = mealEntries.filter(m => new Date(m.date) >= startOfPeriod);
        const periodActivities = activityEntries.filter(a => new Date(a.date) >= startOfPeriod);
        const periodWater = waterEntries.filter(w => new Date(w.date) >= startOfPeriod);
        
        const cConsumed = periodMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
        const mConsumed = {
            protein: periodMeals.reduce((sum, meal) => sum + (meal.protein || 0), 0),
            carbs: periodMeals.reduce((sum, meal) => sum + (meal.carbs || 0), 0),
            lipids: periodMeals.reduce((sum, meal) => sum + (meal.lipids || 0), 0),
        };
        const cBurned = periodActivities.reduce((sum, activity) => sum + activity.caloriesBurned, 0);
        const wConsumed = periodWater.reduce((sum, w) => sum + w.amount, 0);
        
        // --- Calculate Goals ---
        let bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age);
        bmr += (profile.gender === Gender.MALE ? 5 : -161);
        const tdee = Math.round(bmr * 1.55); // Daily goal

        let dailyCGoal = tdee;
        if (profile.goal === HealthGoal.LOSE) dailyCGoal -= 500;
        else if (profile.goal === HealthGoal.GAIN) dailyCGoal += 300;

        const cGoal = dailyCGoal * daysInPeriod;

        const mGoals = {
            protein: ((dailyCGoal * 0.30) / 4) * daysInPeriod,
            carbs:   ((dailyCGoal * 0.40) / 4) * daysInPeriod,
            lipids:  ((dailyCGoal * 0.30) / 9) * daysInPeriod,
        };
        const wGoal = ((profile.weight * 35) / 1000) * daysInPeriod;

        return {
            title: dynamicTitle,
            calorieGoal: cGoal,
            macroGoals: mGoals,
            caloriesConsumed: cConsumed,
            macrosConsumed: mConsumed,
            waterConsumed: wConsumed,
            waterGoalLiters: wGoal,
            caloriesBurned: cBurned
        }
    }, [profile, mealEntries, activityEntries, waterEntries, period]);
  
  const netCalories = caloriesConsumed - caloriesBurned;
  const remainingCalories = calorieGoal - caloriesConsumed;

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <div className="flex items-center space-x-2 mb-4">
        <FlameIcon className="w-6 h-6 text-orange-500" />
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="text-center">
            <div className="text-4xl font-bold text-emerald-400">{Math.round(remainingCalories)}</div>
            <div className="text-sm text-gray-400">calories restantes</div>
            <div className="text-xs text-gray-500 mt-1">
                Objectif: {Math.round(calorieGoal)} kcal
            </div>
            <p className="text-xs text-gray-400 mt-2">Calories Nettes (consommées - brûlées): <span className="font-semibold text-white">{Math.round(netCalories)} kcal</span></p>
        </div>
        
        <div className="space-y-3">
            <MacroTracker 
                icon={<ProteinIcon className="w-4 h-4 text-red-500" />}
                label="Protéines"
                consumed={macrosConsumed.protein}
                goal={macroGoals.protein}
                unit="g"
                barColor="bg-red-500"
            />
            <MacroTracker 
                icon={<CarbsIcon className="w-4 h-4 text-orange-500" />}
                label="Glucides"
                consumed={macrosConsumed.carbs}
                goal={macroGoals.carbs}
                unit="g"
                barColor="bg-orange-500"
            />
            <MacroTracker 
                icon={<FatIcon className="w-4 h-4 text-yellow-500" />}
                label="Lipides"
                consumed={macrosConsumed.lipids}
                goal={macroGoals.lipids}
                unit="g"
                barColor="bg-yellow-500"
            />
            <MacroTracker 
                icon={<WaterDropIcon className="w-4 h-4 text-cyan-400" />}
                label="Hydratation"
                consumed={waterConsumed / 1000}
                goal={waterGoalLiters}
                unit="L"
                barColor="bg-cyan-400"
            />
        </div>
      </div>
    </div>
  );
};
