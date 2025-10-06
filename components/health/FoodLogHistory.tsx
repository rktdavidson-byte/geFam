import React, { useState, useMemo } from 'react';
import { MealEntry, AppSettings, HealthLabel, ActivityEntry, Transaction, TransactionType, WaterEntry } from '../../types';
import { DumbbellIcon } from '../icons/DumbbellIcon';
import { WaterDropIcon } from '../icons/WaterDropIcon';

type Period = 'day' | 'week' | 'month';
type SortKey = 'date' | 'calories' | 'protein' | 'carbs' | 'lipids';

interface FoodLogHistoryProps {
  mealEntries: MealEntry[];
  settings: AppSettings;
  activityEntries: ActivityEntry[];
  transactions: Transaction[];
  waterEntries: WaterEntry[];
  period: Period;
}

const HealthLabelIcon: React.FC<{ label: HealthLabel }> = ({ label }) => {
    const styles = {
        [HealthLabel.RECOMMENDED]: { color: 'bg-green-500', title: 'Recommandé' },
        [HealthLabel.MODERATE]: { color: 'bg-yellow-500', title: 'À consommer avec modération' },
        [HealthLabel.LIMIT]: { color: 'bg-red-500', title: 'À limiter' },
    };
    const { color, title } = styles[label] || { color: 'bg-gray-500', title: 'Non défini' };
    return <span className={`w-3 h-3 rounded-full inline-block ${color}`} title={title}></span>;
}

type JournalEntry = (MealEntry & { itemType: 'meal' }) | (ActivityEntry & { itemType: 'activity' }) | (WaterEntry & { itemType: 'water' });


export const FoodLogHistory: React.FC<FoodLogHistoryProps> = ({ mealEntries, settings, activityEntries, transactions, waterEntries, period }) => {
  const [sortKey, setSortKey] = useState<SortKey>('date');

  const { filteredAndSortedEntries, summary } = useMemo(() => {
    const now = new Date();
    const startOfPeriod = new Date(now);
    startOfPeriod.setHours(0, 0, 0, 0);

    if (period === 'week') {
      const dayOfWeek = now.getDay();
      startOfPeriod.setDate(now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)); // Start on Monday
    } else if (period === 'month') {
      startOfPeriod.setDate(1);
    }
    
    const meals: JournalEntry[] = mealEntries
        .filter(entry => new Date(entry.date) >= startOfPeriod)
        .map(e => ({ ...e, itemType: 'meal' }));
    const activities: JournalEntry[] = activityEntries
        .filter(entry => new Date(entry.date) >= startOfPeriod)
        .map(e => ({ ...e, itemType: 'activity' }));
    const water: JournalEntry[] = waterEntries
        .filter(entry => new Date(entry.date) >= startOfPeriod)
        .map(e => ({ ...e, itemType: 'water' }));
        
    let combinedEntries: JournalEntry[] = [...meals, ...activities, ...water];
    
    combinedEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const relevantMeals = mealEntries.filter(entry => new Date(entry.date) >= startOfPeriod);
    const relevantActivities = activityEntries.filter(entry => new Date(entry.date) >= startOfPeriod);
    const relevantTransactions = transactions.filter(entry => 
        new Date(entry.date) >= startOfPeriod && 
        entry.category === 'Alimentation' && 
        entry.type === TransactionType.EXPENSE
    );
    
    const calcSummary = {
        totalKcal: relevantMeals.reduce((sum, entry) => sum + (entry.calories || 0), 0),
        totalProtein: relevantMeals.reduce((sum, entry) => sum + (entry.protein || 0), 0),
        totalCarbs: relevantMeals.reduce((sum, entry) => sum + (entry.carbs || 0), 0),
        totalLipids: relevantMeals.reduce((sum, entry) => sum + (entry.lipids || 0), 0),
        totalCaloriesBurned: relevantActivities.reduce((sum, entry) => sum + entry.caloriesBurned, 0),
        totalFoodExpense: relevantTransactions.reduce((sum, entry) => sum + entry.amount, 0),
    };

    return { filteredAndSortedEntries: combinedEntries, summary: calcSummary };
  }, [mealEntries, activityEntries, waterEntries, transactions, period, sortKey]);
  
  const getFoodDetails = (name: string) => {
    return settings.foodDatabase.find(food => food.name.toLowerCase() === name.toLowerCase());
  }

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <div className="flex flex-wrap justify-between items-center mb-2 gap-2">
        <h3 className="text-lg font-semibold text-white">Journal Quotidien</h3>
      </div>
       <div className="flex flex-wrap justify-between items-center mb-3 gap-4">
          <div>
            <label htmlFor="sort-select" className="text-xs text-gray-400 mr-2">Trier par:</label>
            <select 
              id="sort-select"
              value={sortKey} 
              onChange={e => setSortKey(e.target.value as SortKey)}
              className="text-sm bg-slate-800 border border-slate-700 rounded-md p-1"
             >
              <option value="date">Date</option>
              <option value="calories">Calories</option>
              <option value="protein">Protéines</option>
              <option value="carbs">Glucides</option>
              <option value="lipids">Lipides</option>
            </select>
          </div>
          <div className="flex items-center space-x-4 text-xs text-gray-400">
              <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  <span>Recommandé</span>
              </div>
              <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                  <span>Modéré</span>
              </div>
              <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  <span>À limiter</span>
              </div>
          </div>
        </div>

      <div className="max-h-96 overflow-y-auto">
        {filteredAndSortedEntries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-400 uppercase bg-slate-800/50 sticky top-0">
                <tr>
                  <th className="p-2">ALIMENT / ACTIVITÉ</th>
                  <th className="p-2 text-center">KCAL / VALEUR</th>
                  <th className="p-2 text-center">P(g)</th>
                  <th className="p-2 text-center">G(g)</th>
                  <th className="p-2 text-center">L(g)</th>
                  <th className="p-2">NUTIMENTS CLÉS</th>
                  <th className="p-2 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredAndSortedEntries.map(entry => {
                  if (entry.itemType === 'meal') {
                      const foodDetails = getFoodDetails(entry.name);
                      return (
                        <tr key={entry.id} className="hover:bg-slate-800/50">
                          <td className="p-2">
                            <p className="font-semibold text-gray-200">{entry.name}</p>
                            <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {entry.type}</p>
                          </td>
                          <td className="p-2 text-center font-semibold text-orange-400">{entry.calories ? Math.round(entry.calories) : '-'}</td>
                          <td className="p-2 text-center text-gray-300">{entry.protein ? Math.round(entry.protein) : '-'}</td>
                          <td className="p-2 text-center text-gray-300">{entry.carbs ? Math.round(entry.carbs) : '-'}</td>
                          <td className="p-2 text-center text-gray-300">{entry.lipids ? Math.round(entry.lipids) : '-'}</td>
                          <td className="p-2 text-xs text-gray-400">
                            {foodDetails?.vitamins && `Vit: ${foodDetails.vitamins}`} {foodDetails?.minerals && `Min: ${foodDetails.minerals}`}
                          </td>
                          <td className="p-2 text-center">
                            {foodDetails && <HealthLabelIcon label={foodDetails.healthLabel} />}
                          </td>
                        </tr>
                      )
                  }
                  if (entry.itemType === 'activity') {
                      return (
                          <tr key={entry.id} className="hover:bg-slate-800/50">
                              <td className="p-2">
                                  <div className="flex items-center space-x-2">
                                      <DumbbellIcon className="w-4 h-4 text-purple-400"/>
                                      <div>
                                          <p className="font-semibold text-gray-200">{entry.name}</p>
                                          <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {entry.duration} min</p>
                                      </div>
                                  </div>
                              </td>
                              <td className="p-2 text-center font-semibold text-blue-400">-{Math.round(entry.caloriesBurned)}</td>
                              <td className="p-2 text-center text-gray-500">-</td>
                              <td className="p-2 text-center text-gray-500">-</td>
                              <td className="p-2 text-center text-gray-500">-</td>
                              <td className="p-2 text-xs text-gray-400" colSpan={2}>Activité Physique</td>
                          </tr>
                      )
                  }
                   if (entry.itemType === 'water') {
                      return (
                          <tr key={entry.id} className="hover:bg-slate-800/50">
                              <td className="p-2">
                                  <div className="flex items-center space-x-2">
                                      <WaterDropIcon className="w-4 h-4 text-cyan-400"/>
                                      <div>
                                          <p className="font-semibold text-gray-200">Eau</p>
                                          <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                                      </div>
                                  </div>
                              </td>
                              <td className="p-2 text-center font-semibold text-gray-300">{entry.amount} ml</td>
                              <td className="p-2 text-center text-gray-500" colSpan={5}>Hydratation</td>
                          </tr>
                      )
                  }
                  return null;
                })}
              </tbody>
              <tfoot className="border-t-2 border-slate-700">
                <tr className="bg-slate-800/50 font-semibold text-white">
                    <td className="p-2">Total Consommé</td>
                    <td className="p-2 text-center text-orange-400">{Math.round(summary.totalKcal)}</td>
                    <td className="p-2 text-center">{Math.round(summary.totalProtein)}g</td>
                    <td className="p-2 text-center">{Math.round(summary.totalCarbs)}g</td>
                    <td className="p-2 text-center">{Math.round(summary.totalLipids)}g</td>
                    <td className="p-2 text-left text-xs" colSpan={2}>
                        <p>Dépenses Alim.: <span className="font-mono">{summary.totalFoodExpense.toLocaleString('fr-FR')} MGA</span></p>
                        <p>Activités: <span className="font-mono">{Math.round(summary.totalCaloriesBurned)} kcal brûlées</span></p>
                    </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">Aucune entrée enregistrée pour cette période.</p>
        )}
      </div>
    </div>
  );
};