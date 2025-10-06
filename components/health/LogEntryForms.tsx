

import React, { useState } from 'react';
import { WeightEntry, MealEntry, ActivityEntry, AppSettings, MealType, ActivityIntensity, HealthProfile, WaterEntry, BloodPressureEntry, GlucoseEntry } from '../../types';
import { StethoscopeIcon } from '../icons/StethoscopeIcon';
import { BloodDropIcon } from '../icons/BloodDropIcon';

type ActiveTab = 'food' | 'fruit' | 'water' | 'activity' | 'weight' | 'vitals';

interface LogEntryFormsProps {
    profile: HealthProfile;
    setProfile: React.Dispatch<React.SetStateAction<HealthProfile>>;
    setWeightEntries: React.Dispatch<React.SetStateAction<WeightEntry[]>>;
    setMealEntries: React.Dispatch<React.SetStateAction<MealEntry[]>>;
    setActivityEntries: React.Dispatch<React.SetStateAction<ActivityEntry[]>>;
    settings: AppSettings;
    addWaterEntry: (amount: number, date: string) => void;
    addBloodPressureEntry: (entry: Omit<BloodPressureEntry, 'id'>) => void;
    addGlucoseEntry: (entry: Omit<GlucoseEntry, 'id'>) => void;
}

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick}) => (
    <button onClick={onClick} className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-emerald-500 text-white shadow-sm' : 'text-gray-300 hover:bg-slate-700'}`}>
        {label}
    </button>
);


export const LogEntryForms: React.FC<LogEntryFormsProps> = (props) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('food');
  
  const defaultDate = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  // Shared date state
  const [entryDate, setEntryDate] = useState(defaultDate);

  // Food/Fruit Form State
  const [mealName, setMealName] = useState('');
  const [quantity, setQuantity] = useState<string>('1');
  const [unit, setUnit] = useState('portion');
  const [mealType, setMealType] = useState<MealType>(MealType.LUNCH);

  // Activity Form State
  const [activityName, setActivityName] = useState('');
  const [duration, setDuration] = useState<string>('');
  const [intensity, setIntensity] = useState<ActivityIntensity>(ActivityIntensity.MEDIUM);
  const [showIntensity, setShowIntensity] = useState(true);

  // Weight Form State
  const [currentWeight, setCurrentWeight] = useState<string>('');
  
  // Water Form State
  const [waterAmount, setWaterAmount] = useState<string>('');
  
  // Vitals Form State
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [glucose, setGlucose] = useState('');
  
  const handleMealNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setMealName(name);

    const foodFromDb = props.settings.foodDatabase.find(food => food.name.toLowerCase() === name.toLowerCase());
    if (foodFromDb) {
      setUnit(foodFromDb.unit);
    }
  };
  
  const resetMealForm = () => {
    setMealName('');
    setQuantity('1');
    setUnit('portion');
  }

  const handleMealSubmit = (e: React.FormEvent, type: MealType) => {
    e.preventDefault();
    if (!mealName.trim() || !quantity) {
        alert('Veuillez remplir le nom et la quantité.');
        return;
    }
    
    const foodFromDb = props.settings.foodDatabase.find(food => food.name.toLowerCase() === mealName.trim().toLowerCase());
    const calculatedCalories = foodFromDb ? foodFromDb.calories * parseFloat(quantity) : undefined;
    const calculatedProtein = foodFromDb ? foodFromDb.protein * parseFloat(quantity) : undefined;
    const calculatedCarbs = foodFromDb ? foodFromDb.carbs * parseFloat(quantity) : undefined;
    const calculatedLipids = foodFromDb ? foodFromDb.lipids * parseFloat(quantity) : undefined;

    const newMeal: MealEntry = {
        id: `meal${Date.now()}`,
        date: new Date(entryDate).toISOString(),
        name: mealName.trim(),
        quantity: parseFloat(quantity),
        unit: unit,
        calories: calculatedCalories,
        protein: calculatedProtein,
        carbs: calculatedCarbs,
        lipids: calculatedLipids,
        type: type,
    };

    props.setMealEntries(prev => [newMeal, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    resetMealForm();
  };

   const handleActivityNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setActivityName(name);
    const activityFromDb = props.settings.activityDatabase.find(act => act.name.toLowerCase() === name.toLowerCase());
    setShowIntensity(!activityFromDb);
  };

  const handleActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityName.trim() || !duration) {
      alert("Veuillez remplir le nom et la durée de l'activité.");
      return;
    }

    let caloriesBurned = 0;
    const activityFromDb = props.settings.activityDatabase.find(act => act.name.toLowerCase() === activityName.trim().toLowerCase());

    if (activityFromDb) {
      const caloriesPerMinute = (activityFromDb.caloriesPerHour / 60) * (props.profile.weight / 70);
      caloriesBurned = Math.round(caloriesPerMinute * parseInt(duration));
    } else {
      const MET_VALUES = { [ActivityIntensity.LOW]: 2.5, [ActivityIntensity.MEDIUM]: 5, [ActivityIntensity.HIGH]: 8 };
      caloriesBurned = Math.round((MET_VALUES[intensity] * 3.5 * props.profile.weight * parseInt(duration)) / 200);
    }

    const newActivity: ActivityEntry = {
        id: `act${Date.now()}`,
        date: new Date(entryDate).toISOString(),
        name: activityName.trim(),
        duration: parseInt(duration),
        intensity: showIntensity ? intensity : undefined,
        caloriesBurned: caloriesBurned,
    };
    props.setActivityEntries(prev => [newActivity, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setActivityName(''); setDuration('');
  };
  
  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!currentWeight) return;

    const newWeight: WeightEntry = {
        id: `w${Date.now()}`,
        date: new Date(entryDate).toISOString(),
        weight: parseFloat(currentWeight),
    };

    props.setWeightEntries(prev => [...prev, newWeight].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    
    const selectedDate = new Date(entryDate);
    const today = new Date();
    const isToday = selectedDate.getDate() === today.getDate() && selectedDate.getMonth() === today.getMonth() && selectedDate.getFullYear() === today.getFullYear();

    if (isToday) {
      props.setProfile(prev => ({...prev, weight: parseFloat(currentWeight)}));
    }
    setCurrentWeight('');
  };
  
  const handleWaterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waterAmount || parseFloat(waterAmount) <= 0) return;
    props.addWaterEntry(parseFloat(waterAmount), new Date(entryDate).toISOString());
    setWaterAmount('');
  };

  const handleVitalsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (systolic && diastolic) {
      props.addBloodPressureEntry({
        date: new Date(entryDate).toISOString(),
        systolic: parseInt(systolic),
        diastolic: parseInt(diastolic),
      });
      setSystolic('');
      setDiastolic('');
    }
    if (glucose) {
      props.addGlucoseEntry({
        date: new Date(entryDate).toISOString(),
        level: parseInt(glucose),
      });
      setGlucose('');
    }
  };

  const inputStyles = "block w-full text-sm px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md";
  const labelStyles = "text-xs text-gray-400";

  const mealTypes = Object.values(MealType).filter(type => type !== MealType.FRUIT);

  const renderForm = () => {
    switch(activeTab) {
        case 'food':
            return (
                <form onSubmit={(e) => handleMealSubmit(e, mealType)} className="space-y-2">
                    <label className={labelStyles}>Nom</label>
                    <input type="text" list="food-database" placeholder="Ex: Riz, poulet..." className={inputStyles} value={mealName} onChange={handleMealNameChange} required />
                    <datalist id="food-database">{props.settings.foodDatabase.map(food => <option key={food.id} value={food.name} />)}</datalist>
                    <div className="grid grid-cols-5 gap-2"><div className="col-span-3"><label className={labelStyles}>Quantité</label><input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} min="0" step="0.1" required className={inputStyles} /></div><div className="col-span-2"><label className={labelStyles}>Unité</label><select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputStyles}><option value="g">g</option><option value="portion">portion</option><option value="unité">unité</option><option value="ml">ml</option></select></div></div>
                    <label className={labelStyles}>Type de repas</label>
                    <select value={mealType} onChange={(e) => setMealType(e.target.value as MealType)} className={inputStyles}>{mealTypes.map(type => <option key={type} value={type}>{type}</option>)}</select>
                    <button type="submit" className="w-full text-sm bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg">Ajouter Repas</button>
                </form>
            );
        case 'fruit':
            return (
                <form onSubmit={(e) => handleMealSubmit(e, MealType.FRUIT)} className="space-y-2">
                     <label className={labelStyles}>Nom du Fruit</label>
                    <input type="text" list="food-database" placeholder="Ex: Banane, Pomme..." className={inputStyles} value={mealName} onChange={handleMealNameChange} required />
                    <div className="grid grid-cols-5 gap-2"><div className="col-span-3"><label className={labelStyles}>Quantité</label><input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} min="0" step="0.1" required className={inputStyles} /></div><div className="col-span-2"><label className={labelStyles}>Unité</label><select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputStyles}><option value="unité">unité</option><option value="g">g</option><option value="portion">portion</option></select></div></div>
                    <button type="submit" className="w-full text-sm bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-lg">Ajouter Fruit</button>
                </form>
            );
        case 'water':
            return (
                 <form onSubmit={handleWaterSubmit} className="space-y-2">
                    <label className={labelStyles}>Quantité (ml)</label>
                    <input type="number" value={waterAmount} onChange={e => setWaterAmount(e.target.value)} placeholder="250" className={inputStyles} required min="1" />
                    <button type="submit" className="w-full text-sm bg-sky-500 hover:bg-sky-600 text-white font-semibold py-2 px-4 rounded-lg">Ajouter Eau</button>
                </form>
            );
        case 'activity':
            return (
                 <form onSubmit={handleActivitySubmit} className="space-y-2">
                    <label className={labelStyles}>Nom de l'activité</label>
                    <input type="text" list="activity-database" value={activityName} onChange={handleActivityNameChange} placeholder="Ex: Course à pied, Musculation" className={inputStyles} required />
                    <datalist id="activity-database">{props.settings.activityDatabase.map(act => <option key={act.id} value={act.name} />)}</datalist>
                    <div className="grid grid-cols-2 gap-2"><div><label className={labelStyles}>Durée (minutes)</label><input type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="30" className={inputStyles} required min="1" /></div>{showIntensity && <div><label className={labelStyles}>Intensité</label><select value={intensity} onChange={e => setIntensity(e.target.value as ActivityIntensity)} className={inputStyles}>{Object.values(ActivityIntensity).map(i => <option key={i} value={i}>{i}</option>)}</select></div>}</div>
                    <button type="submit" className="w-full text-sm bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 px-4 rounded-lg">Ajouter Activité</button>
                </form>
            );
        case 'weight':
            return (
                <form onSubmit={handleWeightSubmit} className="space-y-2">
                    <label className={labelStyles}>Poids actuel (kg)</label>
                    <input type="number" step="0.1" value={currentWeight} onChange={e => setCurrentWeight(e.target.value)} placeholder="75.5" className={inputStyles} required />
                    <button type="submit" className="w-full text-sm bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 px-4 rounded-lg">Enregistrer Poids</button>
                </form>
            );
        case 'vitals':
            return (
                 <form onSubmit={handleVitalsSubmit} className="space-y-4">
                    <div className="p-3 bg-slate-800/50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <StethoscopeIcon className="w-5 h-5 text-red-400" />
                        <h5 className="font-semibold text-gray-200">Tension Artérielle</h5>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><label className={labelStyles}>Systolique</label><input type="number" placeholder="120" value={systolic} onChange={e => setSystolic(e.target.value)} className={inputStyles} /></div>
                        <div><label className={labelStyles}>Diastolique</label><input type="number" placeholder="80" value={diastolic} onChange={e => setDiastolic(e.target.value)} className={inputStyles} /></div>
                      </div>
                    </div>
                     <div className="p-3 bg-slate-800/50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <BloodDropIcon className="w-5 h-5 text-pink-400" />
                        <h5 className="font-semibold text-gray-200">Glycémie</h5>
                      </div>
                      <div><label className={labelStyles}>Taux (mg/dL)</label><input type="number" placeholder="90" value={glucose} onChange={e => setGlucose(e.target.value)} className={inputStyles} /></div>
                    </div>
                    <button type="submit" disabled={(!systolic && !diastolic && !glucose) || (!!systolic !== !!diastolic)} className="w-full text-sm bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg disabled:bg-indigo-800 disabled:cursor-not-allowed">Enregistrer les Données</button>
                </form>
            );
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-white mb-4">Enregistrer une Entrée</h3>
      <div className="flex flex-wrap gap-1 mb-4 p-1 bg-slate-800 rounded-lg">
        <TabButton label="Repas" isActive={activeTab === 'food'} onClick={() => setActiveTab('food')} />
        <TabButton label="Fruit" isActive={activeTab === 'fruit'} onClick={() => setActiveTab('fruit')} />
        <TabButton label="Eau" isActive={activeTab === 'water'} onClick={() => setActiveTab('water')} />
        <TabButton label="Activité" isActive={activeTab === 'activity'} onClick={() => setActiveTab('activity')} />
        <TabButton label="Poids" isActive={activeTab === 'weight'} onClick={() => setActiveTab('weight')} />
        <TabButton label="Signes Vitaux" isActive={activeTab === 'vitals'} onClick={() => setActiveTab('vitals')} />
      </div>
      <div className="space-y-2">
        <div>
            <label className={labelStyles}>Date et Heure de l'entrée</label>
            <input type="datetime-local" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className={inputStyles} />
        </div>
        <div className="pt-2">
            {renderForm()}
        </div>
      </div>
    </div>
  );
};