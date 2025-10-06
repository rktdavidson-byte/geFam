




import React, { useState, useRef } from 'react';
import { AppSettings, Account, Category, SubCategory, Transaction, Project, Debt, Loan, HealthProfile, WeightEntry, MealEntry, ActivityEntry, WaterEntry, RinVoData, FixedExpense, FixedIncome, BloodPressureEntry, GlucoseEntry, ScheduledTransaction } from '../types';
import { CogIcon } from '../components/icons/CogIcon';
import { TrashIcon } from '../components/icons/TrashIcon';
import { ExclamationTriangleIcon } from '../components/icons/ExclamationTriangleIcon';
import { MOCK_ACCOUNTS, MOCK_PROJECTS, MOCK_TRANSACTIONS, MOCK_HEALTH_PROFILE, MOCK_WEIGHT_ENTRIES, MOCK_MEAL_ENTRIES, MOCK_ACTIVITY_ENTRIES, MOCK_DEBTS, MOCK_LOANS, MOCK_WATER_ENTRIES, MOCK_BLOOD_PRESSURE_ENTRIES, MOCK_GLUCOSE_ENTRIES, MOCK_SCHEDULED_TRANSACTIONS } from '../constants';
import { DownloadIcon } from '../components/icons/DownloadIcon';
import { UploadIcon } from '../components/icons/UploadIcon';
import { FixedExpensePriorityManager } from '../components/settings/FixedExpensePriorityManager';
import { FoodDatabaseManager } from '../components/settings/FoodDatabaseManager';
import { AccountManager } from '../components/settings/AccountManager';
import { PencilIcon } from '../components/icons/PencilIcon';
import { CalculatorIcon } from '../components/icons/CalculatorIcon';
import { HeartIcon } from '../components/icons/HeartIcon';
import { ArchiveBoxIcon } from '../components/icons/ArchiveBoxIcon';
import { XCircleIcon } from '../components/icons/XCircleIcon';

interface CategoryManagerProps {
    title: string;
    categories: Category[];
    onCategoriesChange: (updatedCategories: Category[]) => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ title, categories, onCategoriesChange }) => {
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newSubCategoryNames, setNewSubCategoryNames] = useState<{[key: string]: string}>({});

    const handleAddCategory = () => {
        if (newCategoryName.trim() && !categories.find(c => c.name.toLowerCase() === newCategoryName.trim().toLowerCase())) {
            const newCategory: Category = {
                id: `cat-${Date.now()}`,
                name: newCategoryName.trim(),
                subCategories: [],
            };
            onCategoriesChange([...categories, newCategory]);
            setNewCategoryName('');
        }
    };
    
    const handleDeleteCategory = (categoryId: string) => {
        if (window.confirm("Supprimer cette catégorie ? Les transactions associées ne seront pas supprimées mais perdront cette catégorie.")) {
            onCategoriesChange(categories.filter(c => c.id !== categoryId));
        }
    };

    const handleAddSubCategory = (categoryId: string) => {
        const subCategoryName = (newSubCategoryNames[categoryId] || '').trim();
        const category = categories.find(c => c.id === categoryId);
        if (subCategoryName && category && !category.subCategories.find(sc => sc.name.toLowerCase() === subCategoryName.toLowerCase())) {
            const newSubCategory: SubCategory = {
                id: `sub-${Date.now()}`,
                name: subCategoryName,
            };
            const updatedCategories = categories.map(c => 
                c.id === categoryId 
                ? { ...c, subCategories: [...c.subCategories, newSubCategory] }
                : c
            );
            onCategoriesChange(updatedCategories);
            setNewSubCategoryNames(prev => ({ ...prev, [categoryId]: '' }));
        }
    };

    const handleDeleteSubCategory = (categoryId: string, subCategoryId: string) => {
         if (window.confirm("Supprimer cette sous-catégorie ?")) {
            const updatedCategories = categories.map(c => 
                c.id === categoryId 
                ? { ...c, subCategories: c.subCategories.filter(sc => sc.id !== subCategoryId) }
                : c
            );
            onCategoriesChange(updatedCategories);
        }
    }

    return (
        <div>
            <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
            <div className="flex space-x-2 mb-4">
                <input 
                    type="text" 
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    placeholder="Nouvelle catégorie principale..."
                    className="flex-grow px-3 py-2 text-sm bg-slate-800 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                />
                <button onClick={handleAddCategory} className="px-4 py-2 text-sm bg-emerald-500 text-white rounded-md hover:bg-emerald-600">Ajouter</button>
            </div>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {categories.map(cat => (
                    <div key={cat.id} className="bg-slate-800 p-3 rounded">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-200">{cat.name}</span>
                            <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:text-red-400"><TrashIcon className="w-4 h-4"/></button>
                        </div>
                        <ul className="pl-4 mt-2 space-y-1">
                            {cat.subCategories.map(sub => (
                                <li key={sub.id} className="flex justify-between items-center text-sm text-gray-400">
                                    <span>- {sub.name}</span>
                                    <button onClick={() => handleDeleteSubCategory(cat.id, sub.id)} className="text-red-500/70 hover:text-red-400"><TrashIcon className="w-3.5 h-3.5"/></button>
                                </li>
                            ))}
                        </ul>
                        <div className="flex space-x-2 mt-2 pl-4">
                            <input 
                                type="text"
                                value={newSubCategoryNames[cat.id] || ''}
                                onChange={e => setNewSubCategoryNames(prev => ({...prev, [cat.id]: e.target.value}))}
                                placeholder="Ajouter sous-catégorie..."
                                className="flex-grow px-2 py-1 text-xs bg-slate-700 border border-slate-600 text-white rounded-md"
                            />
                            <button onClick={() => handleAddSubCategory(cat.id)} className="px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700">OK</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

interface QuickAmountManagerProps {
    amounts: number[];
    onAmountsChange: (updatedAmounts: number[]) => void;
}

const QuickAmountManager: React.FC<QuickAmountManagerProps> = ({ amounts, onAmountsChange }) => {
    const [newAmount, setNewAmount] = useState('');

    const handleAddAmount = () => {
        const amountValue = parseInt(newAmount, 10);
        if (amountValue > 0 && !amounts.includes(amountValue)) {
            onAmountsChange([...amounts, amountValue].sort((a, b) => a - b));
            setNewAmount('');
        }
    };

    const handleDeleteAmount = (amountToDelete: number) => {
        onAmountsChange(amounts.filter(a => a !== amountToDelete));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddAmount();
        }
    }

    return (
        <div>
            <h3 className="text-lg font-bold text-white mb-2">Montants de Transfert Rapide</h3>
            <div className="flex space-x-2 mb-2">
                <input
                    type="number"
                    value={newAmount}
                    onChange={e => setNewAmount(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Nouveau montant..."
                    className="flex-grow px-3 py-2 text-sm bg-slate-800 border border-slate-600 text-white rounded-md"
                />
                <button onClick={handleAddAmount} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">Ajouter</button>
            </div>
            <div className="flex flex-wrap gap-2">
                {(amounts || []).map(amount => (
                    <div key={amount} className="flex items-center space-x-1 bg-slate-800 pl-3 pr-1 py-1 rounded-full group">
                        <span className="text-sm text-gray-300">{amount.toLocaleString('fr-FR')} MGA</span>
                        <button onClick={() => handleDeleteAmount(amount)} className="text-red-500/70 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <XCircleIcon className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};


interface SettingsPageProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  accounts: Account[];
  setAccounts: React.Dispatch<React.SetStateAction<Account[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  debts: Debt[];
  setDebts: React.Dispatch<React.SetStateAction<Debt[]>>;
  loans: Loan[];
  setLoans: React.Dispatch<React.SetStateAction<Loan[]>>;
  scheduledTransactions: ScheduledTransaction[];
  setScheduledTransactions: React.Dispatch<React.SetStateAction<ScheduledTransaction[]>>;
  healthProfile: HealthProfile;
  setHealthProfile: React.Dispatch<React.SetStateAction<HealthProfile>>;
  weightEntries: WeightEntry[];
  setWeightEntries: React.Dispatch<React.SetStateAction<WeightEntry[]>>;
  mealEntries: MealEntry[];
  setMealEntries: React.Dispatch<React.SetStateAction<MealEntry[]>>;
  activityEntries: ActivityEntry[];
  setActivityEntries: React.Dispatch<React.SetStateAction<ActivityEntry[]>>;
  waterEntries: WaterEntry[];
  setWaterEntries: React.Dispatch<React.SetStateAction<WaterEntry[]>>;
  bloodPressureEntries: BloodPressureEntry[];
  setBloodPressureEntries: React.Dispatch<React.SetStateAction<BloodPressureEntry[]>>;
  glucoseEntries: GlucoseEntry[];
  setGlucoseEntries: React.Dispatch<React.SetStateAction<GlucoseEntry[]>>;
}

type SettingsTab = 'personalization' | 'budget' | 'health' | 'app';

const TabButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex-grow sm:flex-grow-0 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
            isActive 
            ? 'bg-mokafi-blue text-white' 
            : 'text-mokafi-text-dark hover:bg-mokafi-slate-hover hover:text-white'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);


export const SettingsPage: React.FC<SettingsPageProps> = (props) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<SettingsTab>('personalization');

  const handleRestoreDemo = () => {
    if (window.confirm("Voulez-vous restaurer les données de démonstration ? Vos données actuelles seront écrasées.")) {
      props.setAccounts(MOCK_ACCOUNTS);
      props.setTransactions(MOCK_TRANSACTIONS);
      props.setProjects(MOCK_PROJECTS);
      props.setDebts(MOCK_DEBTS);
      props.setLoans(MOCK_LOANS);
      props.setScheduledTransactions(MOCK_SCHEDULED_TRANSACTIONS);
      props.setHealthProfile(MOCK_HEALTH_PROFILE);
      props.setWeightEntries(MOCK_WEIGHT_ENTRIES);
      props.setMealEntries(MOCK_MEAL_ENTRIES);
      props.setActivityEntries(MOCK_ACTIVITY_ENTRIES);
      props.setWaterEntries(MOCK_WATER_ENTRIES);
      props.setBloodPressureEntries(MOCK_BLOOD_PRESSURE_ENTRIES);
      props.setGlucoseEntries(MOCK_GLUCOSE_ENTRIES);
      alert("Données de démonstration restaurées.");
    }
  };

  const handleClearData = () => {
    if (window.confirm("Êtes-vous sûr de vouloir effacer toutes les données transactionnelles ?\n\nVos comptes et paramètres seront conservés, mais toutes les transactions, projets, dettes, etc., seront supprimés.")) {
      props.setTransactions([]);
      props.setProjects([]);
      props.setDebts([]);
      props.setLoans([]);
      props.setScheduledTransactions([]);
      props.setAccounts(prev => prev.map(acc => ({ ...acc, balance: 0 })));
      props.setWeightEntries([]);
      props.setMealEntries([]);
      props.setActivityEntries([]);
      props.setWaterEntries([]);
      props.setBloodPressureEntries([]);
      props.setGlucoseEntries([]);
      alert("Toutes les données transactionnelles ont été effacées.");
    }
  };

  const handleHardReset = () => {
    const confirmation = window.confirm(
      "Êtes-vous absolument sûr ?\n\nCette action est irréversible et supprimera TOUTES vos données et paramètres de l'application."
    );

    if (confirmation) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('rinvo-')) {
          localStorage.removeItem(key);
        }
      });
      window.location.reload();
    }
  };
  
  const downloadFile = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    const dataToExport: RinVoData = {
        accounts: props.accounts, transactions: props.transactions, projects: props.projects, debts: props.debts, loans: props.loans, scheduledTransactions: props.scheduledTransactions, healthProfile: props.healthProfile,
        weightEntries: props.weightEntries, mealEntries: props.mealEntries, activityEntries: props.activityEntries, waterEntries: props.waterEntries, settings: props.settings,
        bloodPressureEntries: props.bloodPressureEntries, glucoseEntries: props.glucoseEntries,
    };
    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const fileName = `RinVo_Export_${new Date().toISOString().slice(0, 10)}.json`;

    const file = new File([blob], fileName, { type: "application/json" });

    // Use Web Share API if available and it supports sharing files
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Exportation des données RinVo',
          text: 'Voici votre fichier de sauvegarde RinVo.',
        });
      } catch (error) {
        // Don't fallback to download if the user cancels the share dialog (AbortError)
        if ((error as DOMException)?.name !== 'AbortError') {
          console.error('Erreur lors du partage, retour au téléchargement :', error);
          downloadFile(blob, fileName);
        }
      }
    } else {
      // Fallback for desktop browsers or unsupported mobile browsers
      downloadFile(blob, fileName);
    }
  };
  
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("Le contenu du fichier n'est pas lisible.");
            const data = JSON.parse(text) as RinVoData;

            if (!data.accounts || !data.transactions || !data.settings || !data.projects) {
                throw new Error("Fichier de sauvegarde RinVo invalide ou corrompu.");
            }

            if (window.confirm("Êtes-vous sûr de vouloir importer ces données ?\n\nCette action remplacera TOUTES vos données actuelles par le contenu du fichier. Cette opération est irréversible.")) {
                props.setAccounts(data.accounts);
                props.setTransactions(data.transactions);
                props.setProjects(data.projects);
                props.setDebts(data.debts || []);
                props.setLoans(data.loans || []);
                props.setScheduledTransactions(data.scheduledTransactions || []);
                props.setHealthProfile(data.healthProfile);
                props.setWeightEntries(data.weightEntries || []);
                props.setMealEntries(data.mealEntries || []);
                props.setActivityEntries(data.activityEntries || []);
                props.setWaterEntries(data.waterEntries || []);
                props.setBloodPressureEntries(data.bloodPressureEntries || []);
                props.setGlucoseEntries(data.glucoseEntries || []);
                props.setSettings(data.settings);
                alert("Importation réussie !");
            }
        } catch (error) {
            console.error("Erreur d'importation:", error);
            alert(`Erreur lors de l'importation : ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
        } finally {
            if(fileInputRef.current) fileInputRef.current.value = "";
        }
    };
    reader.readAsText(file);
  };
  
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <CogIcon className="w-8 h-8 text-gray-400"/>
        <h2 className="text-2xl font-bold text-white">Paramètres</h2>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 p-1 bg-mokafi-slate-hover rounded-lg">
          <TabButton 
              label="Personnalisation" 
              icon={<PencilIcon className="w-5 h-5"/>} 
              isActive={activeTab === 'personalization'} 
              onClick={() => setActiveTab('personalization')} 
          />
          <TabButton 
              label="Budget & Fixes" 
              icon={<CalculatorIcon className="w-5 h-5"/>} 
              isActive={activeTab === 'budget'} 
              onClick={() => setActiveTab('budget')} 
          />
            <TabButton 
              label="Santé" 
              icon={<HeartIcon className="w-5 h-5"/>} 
              isActive={activeTab === 'health'} 
              onClick={() => setActiveTab('health')} 
          />
          <TabButton 
              label="Application" 
              icon={<ArchiveBoxIcon className="w-5 h-5"/>} 
              isActive={activeTab === 'app'} 
              onClick={() => setActiveTab('app')} 
          />
      </div>

      {/* Tab Content */}
       <div className="mt-6">
          {activeTab === 'personalization' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-md p-6">
                      <h3 className="text-xl font-bold mb-4 text-white">Gestion des Comptes</h3>
                      <AccountManager
                          accounts={props.accounts}
                          setAccounts={props.setAccounts}
                          settings={props.settings}
                          transactions={props.transactions}
                      />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-md p-6">
                      <h3 className="text-xl font-bold mb-4 text-white">Gestion des Catégories</h3>
                      <div className="space-y-6">
                          <CategoryManager 
                              title="Dépenses"
                              categories={props.settings.expenseCategories}
                              onCategoriesChange={(newCats) => props.setSettings(s => ({...s, expenseCategories: newCats}))}
                          />
                          <CategoryManager 
                              title="Revenus"
                              categories={props.settings.incomeCategories}
                              onCategoriesChange={(newCats) => props.setSettings(s => ({...s, incomeCategories: newCats}))}
                          />
                          <CategoryManager 
                              title="Projets"
                              categories={props.settings.projectCategories}
                              onCategoriesChange={(newCats) => props.setSettings(s => ({...s, projectCategories: newCats}))}
                          />
                      </div>
                  </div>
              </div>
          )}
          {activeTab === 'budget' && (
              <div className="space-y-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-md p-6">
                        <h3 className="text-xl font-bold text-white mb-2">Gestion des Dépenses Fixes</h3>
                        <p className="text-sm text-gray-400 mb-4">Configurez et priorisez vos dépenses récurrentes. Glissez-déposez pour changer la priorité.</p>
                      <FixedExpensePriorityManager
                          fixedExpenses={props.settings.fixedExpenses || []}
                          onFixedExpensesChange={(newExpenses) => props.setSettings(s => ({...s, fixedExpenses: newExpenses}))}
                      />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-md p-6">
                    <QuickAmountManager 
                        amounts={props.settings.quickTransferAmounts || []}
                        onAmountsChange={(newAmounts) => props.setSettings(s => ({...s, quickTransferAmounts: newAmounts}))}
                    />
                  </div>
              </div>
          )}
          {activeTab === 'health' && (
              <FoodDatabaseManager
                  foodDatabase={props.settings.foodDatabase}
                  onDatabaseChange={(newDb) => props.setSettings(s => ({ ...s, foodDatabase: newDb }))}
              />
          )}
          {activeTab === 'app' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-md p-6">
                      <h3 className="text-lg font-bold text-white mb-3">Gestion des Données</h3>
                      <div className="grid grid-cols-2 gap-4">
                          <button onClick={handleExport} className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg text-sm">
                              <DownloadIcon className="w-4 h-4" />
                              <span>Exporter</span>
                          </button>
                          <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
                          <button onClick={triggerFileSelect} className="flex items-center justify-center space-x-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-3 rounded-lg text-sm">
                              <UploadIcon className="w-4 h-4" />
                              <span>Importer</span>
                          </button>
                      </div>
                  </div>
                    <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-md p-6">
                      <div className="flex items-center space-x-3 mb-3">
                          <ExclamationTriangleIcon className="w-6 h-6 text-yellow-400" />
                          <h3 className="text-lg font-bold text-yellow-300">Actions sur les Données</h3>
                      </div>
                      <div className="space-y-4">
                          <button onClick={handleRestoreDemo} className="w-full bg-blue-600/50 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg text-sm">Restaurer la Démo</button>
                          <button onClick={handleClearData} className="w-full bg-orange-600/50 hover:bg-orange-600 text-white font-semibold py-2 px-4 rounded-lg text-sm">Effacer les Données Transactionnelles</button>
                          <button onClick={handleHardReset} className="w-full bg-red-600/50 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg text-sm">Réinitialisation Complète</button>
                      </div>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};