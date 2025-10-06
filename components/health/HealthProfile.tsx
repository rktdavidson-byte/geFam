
import React, { useState, useMemo, useEffect } from 'react';
import { HealthProfile as HealthProfileType, Gender, HealthGoal } from '../../types';
import { UserCircleIcon } from '../icons/UserCircleIcon';

interface HealthProfileProps {
    profile: HealthProfileType;
    setProfile: React.Dispatch<React.SetStateAction<HealthProfileType>>;
}

export const HealthProfile: React.FC<HealthProfileProps> = ({ profile, setProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formProfile, setFormProfile] = useState(profile);

  useEffect(() => {
    if (isEditing) {
        setFormProfile(profile);
    }
  }, [isEditing, profile]);

  const { imc, idealWeight, recommendedGoal } = useMemo(() => {
    if (!profile.height || !profile.weight) return { imc: 0, idealWeight: 0, recommendedGoal: HealthGoal.MAINTAIN };

    const heightInMeters = profile.height / 100;
    const imcValue = profile.weight / (heightInMeters * heightInMeters);
    const idealWeightValue = 22 * (heightInMeters * heightInMeters);

    let goal: HealthGoal;
    if (imcValue < 18.5) {
      goal = HealthGoal.GAIN;
    } else if (imcValue >= 25) {
      goal = HealthGoal.LOSE;
    } else {
      goal = HealthGoal.MAINTAIN;
    }

    return {
      imc: Math.round(imcValue * 10) / 10,
      idealWeight: Math.round(idealWeightValue * 10) / 10,
      recommendedGoal: goal,
    };
  }, [profile]);

  useEffect(() => {
    if (profile.goal !== recommendedGoal) {
      setProfile(p => ({ ...p, goal: recommendedGoal }));
    }
  }, [profile.goal, recommendedGoal, setProfile]);
  
  const getImcStatus = (imc: number) => {
    if (imc < 18.5) return 'Maigreur';
    if (imc < 25) return 'Poids normal ✅';
    if (imc < 30) return 'Surpoids';
    return 'Obésité';
  }

  const handleSave = () => {
    const cleanedProfile = {
      ...formProfile,
      bodyFat: Number(formProfile.bodyFat) > 0 ? Number(formProfile.bodyFat) : undefined,
      muscleMass: Number(formProfile.muscleMass) > 0 ? Number(formProfile.muscleMass) : undefined,
      visceralFat: Number(formProfile.visceralFat) > 0 ? Number(formProfile.visceralFat) : undefined,
    };
    setProfile(cleanedProfile);
    setIsEditing(false);
  }
  
  const handleChangeProfile = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numericFields = ['age', 'height', 'weight', 'bodyFat', 'muscleMass', 'visceralFat'];
    setFormProfile(prev => ({...prev, [name]: numericFields.includes(name) ? parseFloat(value) || 0 : value }));
  }

  const inputStyles = "mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500";

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <UserCircleIcon className="w-6 h-6 text-emerald-500" />
          <h3 className="text-lg font-semibold text-white">Profil Santé</h3>
        </div>
        <button onClick={() => setIsEditing(!isEditing)} className="text-sm text-emerald-400 hover:underline">
          {isEditing ? 'Annuler' : 'Modifier'}
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300">Sexe</label>
              <select name="gender" value={formProfile.gender} onChange={handleChangeProfile} className={inputStyles}>
                <option value={Gender.MALE}>Homme</option>
                <option value={Gender.FEMALE}>Femme</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300">Âge</label>
                  <input type="number" name="age" value={formProfile.age} onChange={handleChangeProfile} className={inputStyles} />
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-300">Taille (cm)</label>
                  <input type="number" name="height" value={formProfile.height} onChange={handleChangeProfile} className={inputStyles} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300">Poids (kg)</label>
                  <input type="number" step="0.1" name="weight" value={formProfile.weight} onChange={handleChangeProfile} className={inputStyles} />
                </div>
            </div>

             <div className="border-t border-slate-700 pt-4">
                <h4 className="text-md font-semibold text-gray-200 mb-2">Indicateurs Corporels Avancés (Optionnel)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Taux de graisse (%)</label>
                        <input type="number" step="0.1" name="bodyFat" value={formProfile.bodyFat || ''} onChange={handleChangeProfile} className={inputStyles} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Masse musculaire (kg)</label>
                        <input type="number" step="0.1" name="muscleMass" value={formProfile.muscleMass || ''} onChange={handleChangeProfile} className={inputStyles} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Graisse viscérale (niv.)</label>
                        <input type="number" name="visceralFat" value={formProfile.visceralFat || ''} onChange={handleChangeProfile} className={inputStyles} />
                    </div>
                </div>
            </div>

            <button onClick={handleSave} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg">Enregistrer</button>
        </div>
      ) : (
        <div>
            <div className="space-y-3 text-gray-200">
              <div className="flex justify-between text-sm"><span className="text-gray-400">Objectif Recommandé</span><span className="font-semibold text-emerald-400">{profile.goal}</span></div>
              <div className="border-t border-slate-700 my-2"></div>
              <div className="flex justify-between text-sm"><span className="text-gray-400">Poids Actuel</span><span className="font-semibold">{profile.weight} kg</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-400">Poids Idéal (IMC 22)</span><span className="font-semibold">{idealWeight} kg</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-400">IMC</span><span className="font-semibold">{imc} &rarr; {getImcStatus(imc)}</span></div>
            </div>

            {(profile.bodyFat || profile.muscleMass || profile.visceralFat) && (
                 <div className="border-t border-slate-700 mt-3 pt-3">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Indicateurs Corporels Avancés</h4>
                    <div className="grid grid-cols-3 gap-4 text-center">
                        {profile.bodyFat && (
                             <div>
                                <p className="text-xs text-gray-400">Graisse Corp.</p>
                                <p className="font-semibold">{profile.bodyFat}%</p>
                            </div>
                        )}
                         {profile.muscleMass && (
                             <div>
                                <p className="text-xs text-gray-400">Masse Musc.</p>
                                <p className="font-semibold">{profile.muscleMass} kg</p>
                            </div>
                        )}
                        {profile.visceralFat && (
                            <div>
                                <p className="text-xs text-gray-400">Graisse Visc.</p>
                                <p className="font-semibold">Niv. {profile.visceralFat}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      )}
    </div>
  );
};
