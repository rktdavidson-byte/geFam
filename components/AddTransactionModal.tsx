
import React, { useState, useEffect, useMemo } from 'react';
import { Account, Transaction, TransactionType, ExpensePriority, ExpenseNature, Debt, Loan, DebtType, Category, FixedExpense, TransactionTransportDetails, FixedIncome, ExpenseKind, ScheduledTransaction } from '../types';
import { ALL_EXPENSE_PRIORITIES, ALL_EXPENSE_NATURES } from '../constants';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onUpdateTransaction: (transaction: Transaction) => void;
  transactionToEdit: Transaction | null;
  onAddDebt: (debt: Omit<Debt, 'id' | 'status'>) => void;
  onAddLoan: (loan: Omit<Loan, 'id' | 'amountPaid'>) => void;
  onAddScheduledTransaction: (scheduledTx: Omit<ScheduledTransaction, 'id' | 'status'>) => void;
  accounts: Account[];
  localBanks: string[];
  expenseCategories: Category[];
  incomeCategories: Category[];
  fixedExpenses: FixedExpense[];
  fixedIncomes: FixedIncome[];
}

type ActiveTab = 'transaction' | 'debt' | 'loan' | 'scheduled';

const FormField: React.FC<{label: string, children: React.ReactNode}> = ({label, children}) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {children}
    </div>
);

const TabButton: React.FC<{ tabId: ActiveTab; label: string; activeTab: ActiveTab; onClick: () => void; disabled?: boolean; }> = ({ tabId, label, activeTab, onClick, disabled }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex-1 py-2 px-4 text-sm font-medium transition-colors first:rounded-l-md last:rounded-r-md ${
        activeTab === tabId
          ? 'bg-emerald-600 text-white'
          : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
      } disabled:bg-slate-800 disabled:text-gray-500 disabled:cursor-not-allowed`}
    >
      {label}
    </button>
);


export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose, onAddTransaction, onUpdateTransaction, transactionToEdit, onAddDebt, onAddLoan, onAddScheduledTransaction, accounts, localBanks, expenseCategories, incomeCategories, fixedExpenses, fixedIncomes }) => {
  const isEditMode = !!transactionToEdit;
  const [activeTab, setActiveTab] = useState<ActiveTab>('transaction');

  const defaultExpenseCategory = expenseCategories.length > 0 ? expenseCategories[0].name : '';
  const defaultIncomeCategory = incomeCategories.length > 0 ? incomeCategories[0].name : '';

  // Transaction state
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [accountId, setAccountId] = useState<string>(accounts.length > 0 ? accounts[0].id : '');
  const [category, setCategory] = useState<string>(defaultExpenseCategory);
  const [subCategory, setSubCategory] = useState<string>('');
  const [date, setDate] = useState(new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  const [priority, setPriority] = useState<ExpensePriority>(ExpensePriority.MEDIUM);
  const [nature, setNature] = useState<ExpenseNature>(ExpenseNature.PASSIVE);
  const [kind, setKind] = useState<ExpenseKind>(ExpenseKind.REGULAR);
  const [isObligatory, setIsObligatory] = useState(false);
  const [selectedFixedExpenseId, setSelectedFixedExpenseId] = useState('');
  const [selectedFixedIncomeId, setSelectedFixedIncomeId] = useState('');
  
  // Scheduled Transaction State
  const [scheduledDescription, setScheduledDescription] = useState('');
  const [scheduledAmount, setScheduledAmount] = useState('');
  const [scheduledAccountId, setScheduledAccountId] = useState<string>(accounts.length > 0 ? accounts[0].id : '');
  const [scheduledCategory, setScheduledCategory] = useState<string>(defaultExpenseCategory);
  const [scheduledExecutionDate, setScheduledExecutionDate] = useState(new Date().toISOString().slice(0, 10));


  // Transport Details State
  const [transportDetails, setTransportDetails] = useState({ departureLocation: '', arrivalLocation: '', departureTime: '', arrivalTime: '' });
  const [journeyDuration, setJourneyDuration] = useState<string>('');

  useEffect(() => {
    if (transportDetails.departureTime && transportDetails.arrivalTime) {
      const start = new Date(transportDetails.departureTime).getTime();
      const end = new Date(transportDetails.arrivalTime).getTime();
      if (end > start) {
        const durationMinutes = Math.round((end - start) / (1000 * 60));
        const hours = Math.floor(durationMinutes / 60);
        const minutes = durationMinutes % 60;
        setJourneyDuration(`${hours}h ${minutes}m`);
      } else {
        setJourneyDuration('');
      }
    } else {
      setJourneyDuration('');
    }
  }, [transportDetails.departureTime, transportDetails.arrivalTime]);


  // Debt state
  const [debtType, setDebtType] = useState<DebtType>(DebtType.DEBT);
  const [debtAmount, setDebtAmount] = useState('');
  const [debtContact, setDebtContact] = useState('');
  const [debtDueDate, setDebtDueDate] = useState(new Date().toISOString().slice(0, 10));

  // Loan state
  const [loanName, setLoanName] = useState('');
  const [loanInstitution, setLoanInstitution] = useState(localBanks.length > 0 ? localBanks[0] : '');
  const [loanTotalAmount, setLoanTotalAmount] = useState('');
  const [loanInterestRate, setLoanInterestRate] = useState('');
  const [loanMonthlyPayment, setLoanMonthlyPayment] = useState('');
  const [loanNextDueDate, setLoanNextDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [loanStartDate, setLoanStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [loanEndDate, setLoanEndDate] = useState(new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10));

  useEffect(() => {
    if (isOpen) {
        if (isEditMode && transactionToEdit) {
            setActiveTab('transaction');
            setType(transactionToEdit.type);
            setAmount(String(transactionToEdit.amount));
            setDescription(transactionToEdit.description);
            setAccountId(transactionToEdit.accountId);
            setCategory(transactionToEdit.category);
            setSubCategory(transactionToEdit.subCategory || '');
            setDate(new Date(new Date(transactionToEdit.date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16));
            setTransportDetails({
                departureLocation: transactionToEdit.transportDetails?.departureLocation || '',
                arrivalLocation: transactionToEdit.transportDetails?.arrivalLocation || '',
                departureTime: transactionToEdit.transportDetails?.departureTime ? new Date(new Date(transactionToEdit.transportDetails.departureTime).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '',
                arrivalTime: transactionToEdit.transportDetails?.arrivalTime ? new Date(new Date(transactionToEdit.transportDetails.arrivalTime).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '',
            });

            if (transactionToEdit.type === TransactionType.EXPENSE) {
                setPriority(transactionToEdit.priority || ExpensePriority.MEDIUM);
                setNature(transactionToEdit.nature || ExpenseNature.PASSIVE);
                setKind(transactionToEdit.kind || ExpenseKind.REGULAR);
                setIsObligatory(transactionToEdit.isObligatory || false);
            }
        } else {
            resetAllForms();
        }
    }
  }, [isOpen, isEditMode, transactionToEdit]);

  useEffect(() => {
    // Don't auto-change category if we are editing
    if (isEditMode && transactionToEdit?.type === type) return;
    
    setSubCategory('');
    if (type === TransactionType.EXPENSE) {
      setCategory(defaultExpenseCategory);
    } else {
      setCategory(defaultIncomeCategory);
    }
  }, [type, isEditMode, transactionToEdit]);

  useEffect(() => {
      setSubCategory('');
      if (category !== 'Transport') {
        setTransportDetails({ departureLocation: '', arrivalLocation: '', departureTime: '', arrivalTime: '' });
      }
      if(!isEditMode) {
        setSelectedFixedExpenseId('');
        setSelectedFixedIncomeId('');
      }
  }, [category]);
  
  const handleFixedExpenseSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedFixedExpenseId(id);
    const fixedExpense = fixedExpenses.find(fe => fe.id === id);
    if (fixedExpense) {
        setDescription(fixedExpense.name);
        setAmount(String(fixedExpense.amount));
        setCategory(fixedExpense.category);
        setSubCategory(fixedExpense.subCategory || '');
        setPriority(fixedExpense.priority);
        if (fixedExpense.transportDetails) {
            setTransportDetails(prev => ({
                ...prev,
                departureLocation: fixedExpense.transportDetails?.departureLocation || '',
                arrivalLocation: fixedExpense.transportDetails?.arrivalLocation || '',
            }));
        }
    } else {
        // Reset if "Saisie Manuelle" is chosen
        setDescription('');
        setAmount('');
        setTransportDetails({ departureLocation: '', arrivalLocation: '', departureTime: '', arrivalTime: '' });
    }
  }

  const handleFixedIncomeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedFixedIncomeId(id);
    const fixedIncome = fixedIncomes.find(fi => fi.id === id);
    if (fixedIncome) {
        setDescription(fixedIncome.name);
        setAmount(String(fixedIncome.amount));
        setCategory(fixedIncome.category);
        setSubCategory(fixedIncome.subCategory || '');
    } else {
        // Reset if "Saisie Manuelle" is chosen
        setDescription('');
        setAmount('');
    }
  }

  const resetAllForms = () => {
    // Transaction
    setType(TransactionType.EXPENSE); setAmount(''); setDescription(''); setCategory(defaultExpenseCategory); setSubCategory(''); setDate(new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)); setPriority(ExpensePriority.MEDIUM); setNature(ExpenseNature.PASSIVE); setKind(ExpenseKind.REGULAR); setIsObligatory(false);
    setSelectedFixedExpenseId('');
    setSelectedFixedIncomeId('');
    setTransportDetails({ departureLocation: '', arrivalLocation: '', departureTime: '', arrivalTime: '' });
    if (accounts.length > 0) setAccountId(accounts[0].id);
    // Debt
    setDebtType(DebtType.DEBT); setDebtAmount(''); setDebtContact(''); setDebtDueDate(new Date().toISOString().slice(0, 10));
    // Loan
    setLoanName(''); setLoanInstitution(localBanks[0] || ''); setLoanTotalAmount(''); setLoanInterestRate(''); setLoanMonthlyPayment(''); setLoanNextDueDate(new Date().toISOString().slice(0, 10));
    setLoanStartDate(new Date().toISOString().slice(0, 10)); setLoanEndDate(new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10));
    // Scheduled
    setScheduledDescription(''); setScheduledAmount(''); setScheduledCategory(defaultExpenseCategory); setScheduledExecutionDate(new Date().toISOString().slice(0, 10));
    if (accounts.length > 0) setScheduledAccountId(accounts[0].id);
  }

  if (!isOpen) return null;

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let finalTransportDetails: TransactionTransportDetails | undefined = undefined;

    if (category === 'Transport' && transportDetails.departureTime && transportDetails.arrivalTime) {
        const start = new Date(transportDetails.departureTime).getTime();
        const end = new Date(transportDetails.arrivalTime).getTime();
        finalTransportDetails = {
            ...transportDetails,
            departureTime: new Date(transportDetails.departureTime).toISOString(),
            arrivalTime: new Date(transportDetails.arrivalTime).toISOString(),
            durationMinutes: end > start ? Math.round((end - start) / 60000) : 0,
        };
    }
    
    const transactionData: Omit<Transaction, 'id'> = { 
        type, 
        amount: parseFloat(amount), 
        description, 
        accountId, 
        category, 
        subCategory: subCategory || undefined, 
        date: new Date(date).toISOString(),
        transportDetails: finalTransportDetails,
    };

    if (type === TransactionType.EXPENSE) {
        transactionData.priority = priority;
        transactionData.nature = nature;
        transactionData.isObligatory = isObligatory;
        transactionData.kind = selectedFixedExpenseId ? ExpenseKind.FIXED : kind;
    }
    
    if (isEditMode && transactionToEdit) {
        onUpdateTransaction({ ...transactionData, id: transactionToEdit.id });
    } else {
        onAddTransaction(transactionData);
    }

    onClose();
  };
  
  const handleDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDebt({ type: debtType, amount: parseFloat(debtAmount), contact: debtContact, dueDate: new Date(debtDueDate).toISOString() });
    onClose();
  };

  const handleLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLoan({ 
      name: loanName, 
      institution: loanInstitution, 
      totalAmount: parseFloat(loanTotalAmount), 
      interestRate: parseFloat(loanInterestRate), 
      monthlyPayment: parseFloat(loanMonthlyPayment), 
      nextDueDate: new Date(loanNextDueDate).toISOString(),
      startDate: new Date(loanStartDate).toISOString(),
      endDate: new Date(loanEndDate).toISOString() 
    });
    onClose();
  };
  
  const handleScheduledSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onAddScheduledTransaction({
          accountId: scheduledAccountId,
          amount: parseFloat(scheduledAmount),
          category: scheduledCategory,
          description: scheduledDescription,
          executionDate: new Date(scheduledExecutionDate).toISOString(),
          type: TransactionType.EXPENSE, // Always an expense for now
      });
      onClose();
  };

  const currentCategories = type === TransactionType.EXPENSE ? expenseCategories : incomeCategories;
  const selectedCategoryObject = currentCategories.find(c => c.name === category);

  const renderForm = () => {
    switch(activeTab) {
        case 'debt':
            return (
                <form onSubmit={handleDebtSubmit} className="space-y-4">
                    <FormField label="Type">
                        <select value={debtType} onChange={e => setDebtType(e.target.value as DebtType)} className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">
                            <option value={DebtType.DEBT}>Je dois (Dette)</option>
                            <option value={DebtType.CREDIT}>On me doit (Créance)</option>
                        </select>
                    </FormField>
                    <FormField label="Montant (MGA)">
                        <input type="number" value={debtAmount} onChange={e => setDebtAmount(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                    </FormField>
                    <FormField label="Personne / Entité">
                        <input type="text" value={debtContact} onChange={e => setDebtContact(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                    </FormField>
                    <FormField label="Date d'échéance">
                        <input type="date" value={debtDueDate} onChange={e => setDebtDueDate(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                    </FormField>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button>
                        <button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">Enregistrer</button>
                    </div>
                </form>
            )
        case 'loan':
            return (
                <form onSubmit={handleLoanSubmit} className="space-y-4">
                     <FormField label="Nom de l'emprunt"><input type="text" value={loanName} onChange={e => setLoanName(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                     <FormField label="Institution Financière"><select value={loanInstitution} onChange={e => setLoanInstitution(e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{localBanks.map(b => <option key={b} value={b}>{b}</option>)}</select></FormField>
                     <div className="grid grid-cols-2 gap-4">
                        <FormField label="Montant Total"><input type="number" value={loanTotalAmount} onChange={e => setLoanTotalAmount(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                        <FormField label="Taux d'intérêt (%)"><input type="number" step="0.1" value={loanInterestRate} onChange={e => setLoanInterestRate(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                     </div>
                     <FormField label="Paiement Mensuel"><input type="number" value={loanMonthlyPayment} onChange={e => setLoanMonthlyPayment(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                     <div className="grid grid-cols-2 gap-4">
                        <FormField label="Date de début"><input type="date" value={loanStartDate} onChange={e => setLoanStartDate(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                        <FormField label="Date de fin"><input type="date" value={loanEndDate} onChange={e => setLoanEndDate(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                     </div>
                     <FormField label="Date du prochain prélèvement"><input type="date" value={loanNextDueDate} onChange={e => setLoanNextDueDate(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                     <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button>
                        <button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">Enregistrer</button>
                    </div>
                </form>
            )
        case 'scheduled':
             return (
                 <form onSubmit={handleScheduledSubmit} className="space-y-4">
                    <FormField label="Description"><input type="text" value={scheduledDescription} onChange={e => setScheduledDescription(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" placeholder="Ex: Loyer, Facture JIRAMA..."/></FormField>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Montant (MGA)"><input type="number" value={scheduledAmount} onChange={e => setScheduledAmount(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                        <FormField label="Date d'Exécution"><input type="date" value={scheduledExecutionDate} onChange={e => setScheduledExecutionDate(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <FormField label="Compte Source"><select value={scheduledAccountId} onChange={e => setScheduledAccountId(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}</select></FormField>
                        <FormField label="Catégorie"><select value={scheduledCategory} onChange={e => setScheduledCategory(e.target.value)} required className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{expenseCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}</select></FormField>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button>
                        <button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">Programmer</button>
                    </div>
                 </form>
            )
        case 'transaction':
        default:
             return (
                 <form onSubmit={handleTransactionSubmit} className="space-y-4">
                    <div><div className="flex rounded-md shadow-sm"><button type="button" onClick={() => setType(TransactionType.EXPENSE)} className={`flex-1 py-2 px-4 rounded-l-md transition-colors ${type === TransactionType.EXPENSE ? 'bg-red-500 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>Dépense</button><button type="button" onClick={() => setType(TransactionType.INCOME)} className={`flex-1 py-2 px-4 rounded-r-md transition-colors ${type === TransactionType.INCOME ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>Revenu</button></div></div>
                    {type === TransactionType.EXPENSE && !isEditMode && fixedExpenses.length > 0 && (
                        <FormField label="Pré-remplir depuis une dépense fixe">
                            <select value={selectedFixedExpenseId} onChange={handleFixedExpenseSelect} className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">
                                <option value="">-- Saisie manuelle --</option>
                                {fixedExpenses.map(fe => <option key={fe.id} value={fe.id}>{fe.name} ({fe.amount.toLocaleString('fr-FR')} MGA)</option>)}
                            </select>
                        </FormField>
                    )}
                    {type === TransactionType.INCOME && !isEditMode && fixedIncomes.length > 0 && (
                        <FormField label="Pré-remplir depuis un revenu fixe">
                            <select value={selectedFixedIncomeId} onChange={handleFixedIncomeSelect} className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">
                                <option value="">-- Saisie manuelle --</option>
                                {fixedIncomes.map(fi => <option key={fi.id} value={fi.id}>{fi.name} ({fi.amount.toLocaleString('fr-FR')} MGA)</option>)}
                            </select>
                        </FormField>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2"><FormField label="Description"><input type="text" value={description} onChange={e => setDescription(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-md" /></FormField></div>
                      <FormField label="Montant (MGA)"><input type="number" value={amount} onChange={e => setAmount(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                      <FormField label="Date et Heure"><input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" /></FormField>
                      <FormField label="Compte"><select value={accountId} onChange={e => setAccountId(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}</select></FormField>
                      <div className="sm:col-span-2 grid grid-cols-2 gap-4">
                        <FormField label="Catégorie"><select value={category} onChange={e => setCategory(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{currentCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}</select></FormField>
                        <FormField label="Sous-catégorie">
                          <select 
                            value={subCategory} 
                            onChange={e => setSubCategory(e.target.value)} 
                            disabled={!selectedCategoryObject || selectedCategoryObject.subCategories.length === 0}
                            className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md disabled:bg-slate-800/50 disabled:cursor-not-allowed"
                          >
                            <option value="">-- Optionnel --</option>
                            {selectedCategoryObject?.subCategories.map(sub => <option key={sub.id} value={sub.name}>{sub.name}</option>)}
                          </select>
                        </FormField>
                      </div>
                    </div>

                    {category === 'Transport' && (
                        <div className="border-t border-slate-700 pt-4 mt-4 space-y-4">
                            <h3 className="text-md font-semibold text-gray-200">Détails du Trajet</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Lieu de départ">
                                    <input type="text" value={transportDetails.departureLocation} onChange={e => setTransportDetails(prev => ({...prev, departureLocation: e.target.value}))} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                                </FormField>
                                <FormField label="Lieu d'arrivée">
                                    <input type="text" value={transportDetails.arrivalLocation} onChange={e => setTransportDetails(prev => ({...prev, arrivalLocation: e.target.value}))} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                                </FormField>
                                <FormField label="Heure de départ">
                                    <input type="datetime-local" value={transportDetails.departureTime} onChange={e => setTransportDetails(prev => ({...prev, departureTime: e.target.value}))} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                                </FormField>
                                <FormField label="Heure d'arrivée">
                                    <input type="datetime-local" value={transportDetails.arrivalTime} onChange={e => setTransportDetails(prev => ({...prev, arrivalTime: e.target.value}))} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md" />
                                </FormField>
                                {journeyDuration && <div className="sm:col-span-2 text-center text-sm text-gray-300">Durée calculée: <span className="font-semibold">{journeyDuration}</span></div>}
                            </div>
                        </div>
                    )}

                    {type === TransactionType.EXPENSE && (<div className="border-t border-slate-700 pt-4 mt-4 space-y-4"><h3 className="text-md font-semibold text-gray-200">Analyse de la Dépense</h3><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><FormField label="Priorité"><select value={priority} onChange={e => setPriority(e.target.value as ExpensePriority)} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{ALL_EXPENSE_PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}</select></FormField><FormField label="Nature (Comportement)"><select value={nature} onChange={e => setNature(e.target.value as ExpenseNature)} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">{ALL_EXPENSE_NATURES.map(n => <option key={n} value={n}>{n}</option>)}</select></FormField></div>
                    {!selectedFixedExpenseId && (
                        <FormField label="Nature (Fréquence)">
                            <select value={kind} onChange={(e) => setKind(e.target.value as ExpenseKind)} className="mt-1 block w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md">
                                <option value={ExpenseKind.REGULAR}>Régulière (courses, essence...)</option>
                                <option value={ExpenseKind.OCCASIONAL}>Occasionnelle (resto, réparation...)</option>
                            </select>
                        </FormField>
                    )}
                    <div className="flex items-center"><input id="isObligatory" type="checkbox" checked={isObligatory} onChange={e => setIsObligatory(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 bg-slate-700" /><label htmlFor="isObligatory" className="ml-2 block text-sm text-gray-300">Marquer comme dépense obligatoire</label></div></div>)}
                    <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="py-2 px-4 bg-slate-600 text-gray-200 rounded-md hover:bg-slate-500">Annuler</button><button type="submit" className="py-2 px-4 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">{isEditMode ? 'Enregistrer' : 'Ajouter'}</button></div>
                </form>
            )
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">{isEditMode ? 'Modifier la Transaction' : 'Nouvelle Opération'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-200 text-2xl">&times;</button>
        </div>
         <div className="flex rounded-md shadow-sm mb-6">
            <TabButton tabId="transaction" label="Transaction" activeTab={activeTab} onClick={() => setActiveTab('transaction')} />
            <TabButton tabId="scheduled" label="Programmer" activeTab={activeTab} onClick={() => setActiveTab('scheduled')} disabled={isEditMode} />
            <TabButton tabId="debt" label="Dette / Créance" activeTab={activeTab} onClick={() => setActiveTab('debt')} disabled={isEditMode} />
            <TabButton tabId="loan" label="Emprunt" activeTab={activeTab} onClick={() => setActiveTab('loan')} disabled={isEditMode} />
        </div>
        {renderForm()}
      </div>
    </div>
  );
};
