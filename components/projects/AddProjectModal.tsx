import React, { useState, useMemo, useEffect } from 'react';
import { Project, ProjectPriority, FundingMode, BudgetItem, Category, ProjectTask, ProjectTaskStatus, ProjectStatus, ProgressCalculationMode } from '../../types';
import { TrashIcon } from '../icons/TrashIcon';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProject: (project: Omit<Project, 'id' | 'contributions' | 'currentAmount'>) => void;
  onUpdateProject: (project: Project) => void;
  projectToEdit: Project | null;
  projectCategories: Category[];
}

const FormField: React.FC<{label: string, children: React.ReactNode, className?: string}> = ({label, children, className}) => (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {children}
    </div>
);

export const AddProjectModal: React.FC<AddProjectModalProps> = ({ isOpen, onClose, onAddProject, onUpdateProject, projectToEdit, projectCategories }) => {
  const isEditMode = !!projectToEdit;
  
  const [name, setName] = useState('');
  const [category, setCategory] = useState(projectCategories[0]?.name || '');
  const [subCategory, setSubCategory] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>(ProjectPriority.MEDIUM);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [deadline, setDeadline] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)); // Default to 30 days from now
  const [fundingMode, setFundingMode] = useState<FundingMode>(FundingMode.FREE);
  const [budgetItems, setBudgetItems] = useState<({ id?: string; name: string; amount: number; })[]>([{ name: '', amount: 0 }]);
  const [tasks, setTasks] = useState<(Omit<ProjectTask, 'id' | 'status'> & { id?: string; status?: ProjectTaskStatus; })[]>([]);
  
  // New states
  const [progressCalculationMode, setProgressCalculationMode] = useState<ProgressCalculationMode>(ProgressCalculationMode.MANUAL);
  const [budgetByTask, setBudgetByTask] = useState(false);
  const [sellingPrice, setSellingPrice] = useState('');

  const totalTargetAmount = useMemo(() => {
    if (budgetByTask) {
        return tasks.reduce((sum, task) => sum + (Number(task.budget) || 0), 0);
    }
    return budgetItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [budgetItems, tasks, budgetByTask]);

  const totalTaskWeight = useMemo(() => {
    if (progressCalculationMode !== ProgressCalculationMode.WEIGHTED_TASKS) return 0;
    return tasks.reduce((sum, task) => sum + (Number(task.weight) || 0), 0);
  }, [tasks, progressCalculationMode]);

  const currentSubcategories = useMemo(() => {
    const mainCategory = projectCategories.find(c => c.name === category);
    return mainCategory ? mainCategory.subCategories : [];
  }, [category, projectCategories]);

  const resetForm = () => {
      setName('');
      setCategory(projectCategories[0]?.name || '');
      setSubCategory('');
      setPriority(ProjectPriority.MEDIUM);
      setStartDate(new Date().toISOString().slice(0, 10));
      setDeadline(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
      setFundingMode(FundingMode.FREE);
      setBudgetItems([{ name: '', amount: 0 }]);
      setTasks([]);
      setProgressCalculationMode(ProgressCalculationMode.MANUAL);
      setBudgetByTask(false);
      setSellingPrice('');
  }
  
  useEffect(() => {
    if (isOpen) {
        if (isEditMode && projectToEdit) {
            setName(projectToEdit.name);
            setCategory(projectToEdit.category);
            setSubCategory(projectToEdit.subCategory || '');
            setPriority(projectToEdit.priority);
            setStartDate(projectToEdit.startDate ? new Date(projectToEdit.startDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));
            setDeadline(projectToEdit.deadline ? new Date(projectToEdit.deadline).toISOString().slice(0, 10) : '');
            setFundingMode(projectToEdit.fundingMode);
            setBudgetItems(projectToEdit.budgetItems.length > 0 ? projectToEdit.budgetItems : [{ name: '', amount: 0 }]);
            setTasks(projectToEdit.tasks || []);
            setProgressCalculationMode(projectToEdit.progressCalculationMode || ProgressCalculationMode.MANUAL);
            const tasksHaveBudgets = (projectToEdit.tasks || []).some(t => t.budget && t.budget > 0);
            setBudgetByTask(projectToEdit.budgetItems.length === 0 && tasksHaveBudgets);
            setSellingPrice(projectToEdit.sellingPrice?.toString() || '');
        } else {
            resetForm();
        }
    }
  }, [isOpen, isEditMode, projectToEdit]);

  useEffect(() => {
    if (!isEditMode) {
      setSubCategory('');
    }
  }, [category, isEditMode])


  if (!isOpen) return null;

  const handleBudgetItemChange = (index: number, field: 'name' | 'amount', value: string | number) => {
    const newItems = [...budgetItems];
    const itemToUpdate = { ...newItems[index] };
    if (field === 'amount') {
        itemToUpdate.amount = typeof value === 'number' ? value : parseFloat(value) || 0;
    } else {
        itemToUpdate.name = value as string;
    }
    newItems[index] = itemToUpdate;
    setBudgetItems(newItems);
  };

  const addBudgetItem = () => {
    setBudgetItems([...budgetItems, { id: `new-${Date.now()}`, name: '', amount: 0 }]);
  };

  const removeBudgetItem = (index: number) => {
    if (budgetItems.length > 1) {
        setBudgetItems(budgetItems.filter((_, i) => i !== index));
    } else {
        setBudgetItems([{ name: '', amount: 0 }]);
    }
  };

  const handleTaskChange = (index: number, field: 'name' | 'weight' | 'budget', value: string) => {
    const newTasks = [...tasks];
    const taskToUpdate = { ...newTasks[index] };
    if (field === 'name') {
        taskToUpdate.name = value;
    } else if (field === 'weight') {
        taskToUpdate.weight = Math.max(0, Math.min(100, Number(value) || 0));
    } else if (field === 'budget') {
        taskToUpdate.budget = Number(value) || 0;
    }
    newTasks[index] = taskToUpdate;
    setTasks(newTasks);
  };

  const addTask = () => {
      setTasks([...tasks, { name: '', status: ProjectTaskStatus.TODO }]);
  };

  const removeTask = (index: number) => {
      setTasks(tasks.filter((_, i) => i !== index));
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
        alert("Veuillez donner un nom au projet.");
        return;
    }

    if (progressCalculationMode === ProgressCalculationMode.WEIGHTED_TASKS && totalTaskWeight !== 100) {
        alert(`La somme des poids des tâches doit être égale à 100%. Actuellement : ${totalTaskWeight}%.`);
        return;
    }
    
    const finalBudgetItems: BudgetItem[] = budgetByTask ? [] : budgetItems
      .filter(item => item.name.trim() !== '' && item.amount > 0)
      .map((item, index) => ({
        id: item.id || `bi-${Date.now()}-${index}`,
        name: item.name,
        amount: item.amount,
    }));
    
    const finalTasks: ProjectTask[] = tasks
      .filter(t => t.name.trim() !== '')
      .map((t, index) => ({
          id: t.id || `task-${Date.now()}-${index}`,
          name: t.name,
          status: t.status || ProjectTaskStatus.TODO,
          weight: progressCalculationMode === ProgressCalculationMode.WEIGHTED_TASKS ? t.weight : undefined,
          budget: budgetByTask ? t.budget : undefined,
      }));

    const projectData = {
        name,
        category,
        subCategory: subCategory || undefined,
        priority,
        startDate: new Date(startDate).toISOString(),
        deadline: new Date(deadline).toISOString(),
        fundingMode,
        budgetItems: finalBudgetItems,
        targetAmount: totalTargetAmount,
        tasks: finalTasks,
        progressCalculationMode,
        sellingPrice: Number(sellingPrice) || undefined,
    };

    if (isEditMode && projectToEdit) {
        onUpdateProject({
            ...(projectToEdit as Project),
            ...projectData
        });
    } else {
        onAddProject({
            ...projectData,
            status: totalTargetAmount > 0 ? ProjectStatus.PLANNED : ProjectStatus.IDEA
        });
    }
    
    onClose();
  };

  const inputStyles = "w-full text-sm px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500";
  const selectStyles = inputStyles;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">{isEditMode ? 'Modifier le Projet' : 'Créer un Nouveau Projet'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-200 text-2xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Nom du Projet / Idée">
                <input type="text" value={name} onChange={e => setName(e.target.value)} required className={inputStyles} placeholder="Ex: Fonds d'urgence, Idée de business..."/>
            </FormField>

            <div className="grid grid-cols-2 gap-4">
                <FormField label="Type de Projet">
                    <select value={category} onChange={e => setCategory(e.target.value)} className={selectStyles}>
                        {projectCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                    </select>
                </FormField>
                <FormField label="Catégorie">
                     <select value={subCategory} onChange={e => setSubCategory(e.target.value)} className={selectStyles} disabled={currentSubcategories.length === 0}>
                        <option value="">-- Sélectionnez --</option>
                        {currentSubcategories.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                </FormField>
            </div>
             <div className="grid grid-cols-2 gap-4">
                <FormField label="Date de début">
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className={inputStyles} />
                </FormField>
                <FormField label="Date d'Échéance">
                    <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} required className={inputStyles} />
                </FormField>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <FormField label="Priorité">
                     <select value={priority} onChange={e => setPriority(e.target.value as ProjectPriority)} className={selectStyles}>
                        {Object.values(ProjectPriority).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </FormField>
                <FormField label="Mode de Financement">
                    <select value={fundingMode} onChange={e => setFundingMode(e.target.value as FundingMode)} className={selectStyles}>
                        {Object.values(FundingMode).map(mode => <option key={mode} value={mode}>{mode}</option>)}
                    </select>
                </FormField>
            </div>

            <div className="border-t border-slate-700 pt-4 space-y-4">
                <h3 className="text-md font-semibold text-gray-200">Configuration du Projet</h3>
                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Calcul de Progression">
                        <select value={progressCalculationMode} onChange={e => setProgressCalculationMode(e.target.value as ProgressCalculationMode)} className={selectStyles}>
                            <option value={ProgressCalculationMode.MANUAL}>Manuel (par contribution)</option>
                            <option value={ProgressCalculationMode.UNWEIGHTED_TASKS}>Tâches (non-pondéré)</option>
                            <option value={ProgressCalculationMode.WEIGHTED_TASKS}>Tâches (pondéré)</option>
                        </select>
                    </FormField>
                    <div className="flex items-end pb-2">
                        <div className="flex items-center">
                            <input id="budgetByTask" type="checkbox" checked={budgetByTask} onChange={e => setBudgetByTask(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 bg-slate-700" />
                            <label htmlFor="budgetByTask" className="ml-2 block text-sm text-gray-300">Budgétiser par tâche</label>
                        </div>
                    </div>
                </div>
                 {category.toLowerCase().includes('productif') && (
                    <FormField label="Prix de Vente (MGA)" className="col-span-2">
                        <input type="number" placeholder="Optionnel" value={sellingPrice} onChange={e => setSellingPrice(e.target.value)} className={inputStyles} />
                    </FormField>
                 )}
            </div>
            
            <div className="border-t border-slate-700 pt-4">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-md font-semibold text-gray-200">Tâches / Étapes Clés</h3>
                    {progressCalculationMode === ProgressCalculationMode.WEIGHTED_TASKS && (
                        <div className={`text-sm font-semibold ${totalTaskWeight === 100 ? 'text-emerald-400' : 'text-red-400'}`}>
                            Poids total : {totalTaskWeight}%
                        </div>
                    )}
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                    {tasks.map((task, index) => (
                        <div key={task.id || index} className="flex items-center space-x-2">
                            <input type="text" placeholder={`Tâche ${index + 1}`} value={task.name} onChange={e => handleTaskChange(index, 'name', e.target.value)} className={`${inputStyles} flex-grow`} />
                            {progressCalculationMode === ProgressCalculationMode.WEIGHTED_TASKS && (
                                <input type="number" placeholder="Poids %" value={task.weight || ''} onChange={e => handleTaskChange(index, 'weight', e.target.value)} className={`${inputStyles} w-24`} />
                            )}
                            {budgetByTask && (
                                <input type="number" placeholder="Budget" value={task.budget || ''} onChange={e => handleTaskChange(index, 'budget', e.target.value)} className={`${inputStyles} w-32`} />
                            )}
                            <button type="button" onClick={() => removeTask(index)} className="p-2 text-red-500 hover:text-red-400">
                                <TrashIcon className="w-5 h-5"/>
                            </button>
                        </div>
                    ))}
                </div>
                <button type="button" onClick={addTask} className="mt-2 text-sm text-emerald-400 hover:underline">Ajouter une tâche</button>
            </div>


            {!budgetByTask && (
                <div className="border-t border-slate-700 pt-4">
                    <h3 className="text-md font-semibold text-gray-200 mb-2">Budget du Projet (Laissez vide pour une "Idée")</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {budgetItems.map((item, index) => (
                            <div key={item.id || index} className="flex items-center space-x-2">
                                <input type="text" placeholder="Poste de dépense" value={item.name} onChange={e => handleBudgetItemChange(index, 'name', e.target.value)} className={`${inputStyles} flex-grow`} />
                                <input type="number" placeholder="Montant" value={item.amount || ''} onChange={e => handleBudgetItemChange(index, 'amount', e.target.value)} className={`${inputStyles} w-32`} />
                                <button type="button" onClick={() => removeBudgetItem(index)} className="p-2 text-red-500 hover:text-red-400">
                                    <TrashIcon className="w-5 h-5"/>
                                </button>
                            </div>
                        ))}
                    </div>
                    <button type="button" onClick={addBudgetItem} className="mt-2 text-sm text-emerald-400 hover:underline">Ajouter un poste</button>
                </div>
            )}
             <div className="text-right font-bold text-lg text-white mt-2">
                Objectif Total: {totalTargetAmount.toLocaleString('fr-FR')} MGA
            </div>


            <div className="mt-6 flex justify-end space-x-3">
                <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button>
                <button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">
                    {isEditMode ? 'Enregistrer les modifications' : 'Enregistrer le Projet'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};