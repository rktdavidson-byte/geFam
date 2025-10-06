import React, { useState, useMemo, useEffect } from 'react';
import { Project, AppSettings, Loan } from '../../types';
import { BalanceDisplay } from '../BalanceDisplay';
import { LockClosedIcon } from '../icons/LockClosedIcon';
import { LockOpenIcon } from '../icons/LockOpenIcon';


interface ProjectSimulatorProps {
    projects: Project[];
    settings: AppSettings;
    loans: Loan[];
}

const Slider: React.FC<{
    label: string;
    unit: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    displayValue: string;
    isLocked?: boolean;
    onLockToggle?: () => void;
}> = ({ label, unit, value, min, max, step, onChange, displayValue, isLocked, onLockToggle }) => (
    <div className="space-y-2">
        <div className="flex justify-between items-center text-white font-semibold">
            <div className="flex items-center space-x-2">
                 {onLockToggle && (
                    <button onClick={onLockToggle} className="text-mokafi-text-dark hover:text-white transition-colors" aria-label={isLocked ? 'Déverrouiller' : 'Verrouiller'}>
                        {isLocked ? <LockClosedIcon className="w-4 h-4" /> : <LockOpenIcon className="w-4 h-4" />}
                    </button>
                )}
                <label className={isLocked ? 'text-mokafi-text-dark' : ''}>{label}</label>
            </div>
            <span className={`bg-mokafi-black/50 text-white px-3 py-1 rounded-md text-sm font-bold ${isLocked ? 'opacity-60' : ''}`}>{displayValue} {unit}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={onChange}
            disabled={isLocked}
            className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider-thumb disabled:opacity-50 disabled:cursor-not-allowed"
        />
    </div>
);


export const ProjectSimulator: React.FC<ProjectSimulatorProps> = ({ projects, settings, loans }) => {
    const [mode, setMode] = useState<'existing' | 'new'>('existing');
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');
    
    // State for New Project simulation
    const [newProjectAmount, setNewProjectAmount] = useState(1000000);
    const [newProjectDuration, setNewProjectDuration] = useState(12); // in months
    
    // State for Both simulations
    const [monthlyContribution, setMonthlyContribution] = useState(50000);

    // State to control which variable is calculated in 'new' mode
    const [lockedVar, setLockedVar] = useState<'duration' | 'contribution'>('duration');

    useEffect(() => {
        const unfundedProjects = projects.filter(p => p.currentAmount < p.targetAmount);
        if (unfundedProjects.length > 0) {
            setSelectedProjectId(unfundedProjects[0].id);
        }
    }, [projects]);
    
    const {
        targetAmount,
        remainingAmount,
        completionDate,
        monthsToComplete,
        requiredContribution,
        feasibility,
    } = useMemo(() => {
        const totalIncome = (settings.userStatus.isEmployed ? settings.userStatus.monthlyIncome : 0) +
                            (settings.partnerStatus.isEmployed ? settings.partnerStatus.monthlyIncome : 0) +
                            (settings.incomeSources || []).filter(s => s.isEnabled).reduce((sum, s) => sum + s.amount, 0);
        const totalFixedCharges = (settings.fixedExpenses || []).reduce((sum, fe) => sum + fe.amount, 0);
        const totalLoanRepayments = loans.reduce((sum, l) => sum + l.monthlyPayment, 0);
        const availableSavingsCapacity = Math.max(0, totalIncome - totalFixedCharges - totalLoanRepayments);

        let finalTargetAmount = 0;
        let finalRemainingAmount = 0;
        let finalMonthsToComplete = 0;
        let finalRequiredContribution = 0;

        if (mode === 'existing') {
            const project = projects.find(p => p.id === selectedProjectId);
            if (project) {
                finalTargetAmount = project.targetAmount;
                finalRemainingAmount = Math.max(0, project.targetAmount - project.currentAmount);
                finalMonthsToComplete = finalRemainingAmount > 0 && monthlyContribution > 0 ? finalRemainingAmount / monthlyContribution : 0;
                finalRequiredContribution = monthlyContribution;
            }
        } else { // 'new' mode
            finalTargetAmount = newProjectAmount;
            finalRemainingAmount = newProjectAmount;
            if (lockedVar === 'duration') {
                finalRequiredContribution = newProjectDuration > 0 ? newProjectAmount / newProjectDuration : 0;
                finalMonthsToComplete = newProjectDuration;
            } else {
                finalMonthsToComplete = monthlyContribution > 0 ? newProjectAmount / monthlyContribution : 0;
                finalRequiredContribution = monthlyContribution;
            }
        }

        const completion = new Date();
        if (isFinite(finalMonthsToComplete) && finalMonthsToComplete > 0) {
            completion.setMonth(completion.getMonth() + Math.ceil(finalMonthsToComplete));
        }

        let feasibilityStatus: { status: 'green' | 'orange' | 'red'; message: string };
        if (finalRequiredContribution <= 0) {
            feasibilityStatus = { status: 'red', message: 'Contribution invalide.' };
        } else if (finalRequiredContribution > availableSavingsCapacity) {
            feasibilityStatus = { status: 'red', message: "Impossible. Dépasse votre capacité d'épargne." };
        } else if (finalRequiredContribution > availableSavingsCapacity * 0.75) {
            feasibilityStatus = { status: 'orange', message: "Tendu. Utilise une grande partie de votre capacité d'épargne." };
        } else {
            feasibilityStatus = { status: 'green', message: 'Réalisable avec votre budget actuel.' };
        }

        return {
            targetAmount: finalTargetAmount,
            remainingAmount: finalRemainingAmount,
            completionDate: finalMonthsToComplete > 0 && isFinite(finalMonthsToComplete) ? completion : null,
            monthsToComplete: finalMonthsToComplete,
            requiredContribution: finalRequiredContribution,
            feasibility: feasibilityStatus,
        };
    }, [mode, selectedProjectId, projects, monthlyContribution, newProjectAmount, newProjectDuration, lockedVar, settings, loans]);

    const FeasibilityIndicator = () => (
        <div className={`flex items-center space-x-2 p-3 rounded-lg ${
            feasibility.status === 'green' ? 'bg-emerald-500/10' :
            feasibility.status === 'orange' ? 'bg-yellow-500/10' : 'bg-red-500/10'
        }`}>
            <div className={`w-3 h-3 rounded-full ${
                feasibility.status === 'green' ? 'bg-emerald-500' :
                feasibility.status === 'orange' ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
            <p className={`text-sm font-semibold ${
                 feasibility.status === 'green' ? 'text-emerald-400' :
                 feasibility.status === 'orange' ? 'text-yellow-400' : 'text-red-400'
            }`}>{feasibility.message}</p>
        </div>
    );
    
    const unfundedProjects = useMemo(() => {
        return projects.filter(p => p.currentAmount < p.targetAmount);
    }, [projects]);

    return (
        <div className="bg-mokafi-slate border border-mokafi-border rounded-xl p-6 shadow-2xl">
            <div className="flex justify-center mb-6">
                <div className="flex rounded-lg p-1 bg-mokafi-black">
                    <button onClick={() => setMode('existing')} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${mode === 'existing' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Projet Existant</button>
                    <button onClick={() => setMode('new')} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${mode === 'new' ? 'bg-mokafi-blue text-white' : 'text-mokafi-text-dark hover:text-white'}`}>Nouveau Projet</button>
                </div>
            </div>

            {mode === 'existing' ? (
                <div className="space-y-4">
                    <select
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        disabled={unfundedProjects.length === 0}
                        className="w-full px-3 py-2 bg-mokafi-slate-hover border border-mokafi-border text-white rounded-md"
                    >
                        {unfundedProjects.length === 0 ? <option>Aucun projet à simuler</option> : unfundedProjects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                     <Slider
                        label="Contribution Mensuelle" unit="MGA"
                        value={monthlyContribution} min={10000} max={Math.max(10000, Math.ceil(remainingAmount / 2), 500000)} step={10000}
                        onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                        displayValue={monthlyContribution.toLocaleString('fr-FR')}
                    />
                </div>
            ) : (
                <div className="space-y-4">
                     <Slider
                        label="Montant du Projet" unit="MGA"
                        value={newProjectAmount} min={100000} max={10000000} step={100000}
                        onChange={(e) => setNewProjectAmount(Number(e.target.value))}
                        displayValue={newProjectAmount.toLocaleString('fr-FR')}
                    />
                    <Slider
                        label="Durée" unit="Mois"
                        value={newProjectDuration} min={3} max={60} step={1}
                        onChange={(e) => setNewProjectDuration(Number(e.target.value))}
                        displayValue={Math.round(newProjectDuration).toString()}
                        isLocked={lockedVar === 'contribution'}
                        onLockToggle={() => setLockedVar('contribution')}
                    />
                     <Slider
                        label="Contribution Mensuelle" unit="MGA"
                        value={monthlyContribution} min={10000} max={1000000} step={10000}
                        onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                        displayValue={Math.round(lockedVar === 'duration' ? requiredContribution : monthlyContribution).toLocaleString('fr-FR')}
                        isLocked={lockedVar === 'duration'}
                        onLockToggle={() => setLockedVar('duration')}
                    />
                </div>
            )}
            
            <div className="border-t border-mokafi-border mt-6 pt-4 space-y-4">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-mokafi-black/30 p-3 rounded-lg">
                        <p className="text-xs text-mokafi-text-dark">Objectif</p>
                        <p className="font-bold text-white text-lg"><BalanceDisplay value={targetAmount} isVisible={true} /></p>
                    </div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg">
                        <p className="text-xs text-mokafi-text-dark">Reste à financer</p>
                        <p className="font-bold text-white text-lg"><BalanceDisplay value={remainingAmount} isVisible={true} /></p>
                    </div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg">
                        <p className="text-xs text-mokafi-text-dark">Date de fin estimée</p>
                        <p className="font-bold text-white text-lg">{completionDate ? completionDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric'}) : '--'}</p>
                    </div>
                    <div className="bg-mokafi-black/30 p-3 rounded-lg">
                        <p className="text-xs text-mokafi-text-dark">{mode === 'new' && lockedVar === 'duration' ? 'Contribution Requise' : 'Durée Estimée'}</p>
                        <p className="font-bold text-white text-lg">
                            {mode === 'new' && lockedVar === 'duration' 
                                ? <BalanceDisplay value={requiredContribution} isVisible={true} /> 
                                : `${isFinite(monthsToComplete) ? Math.ceil(monthsToComplete) : '--'} mois`
                            }
                        </p>
                    </div>
                </div>
                <FeasibilityIndicator />
            </div>
        </div>
    );
};