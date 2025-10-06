import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Project, Debt, Loan, SearchResult, SearchResultType, SearchableItem } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { MagnifyingGlassIcon } from '../icons/MagnifyingGlassIcon';
import { SearchResultItem } from './SearchResultItem';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  projects: Project[];
  debts: Debt[];
  loans: Loan[];
  isBalanceVisible: boolean;
}

const searchInString = (text: string, query: string): number => {
    return text.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
};

const performSearch = (query: string, data: { transactions: Transaction[], projects: Project[], debts: Debt[], loans: Loan[] }): SearchResult[] => {
    const results: SearchResult[] = [];
    const lowerCaseQuery = query.toLowerCase();

    if (!lowerCaseQuery) return [];

    data.transactions.forEach(tx => {
        let score = 0;
        score += searchInString(tx.description, lowerCaseQuery) * 10;
        score += searchInString(tx.category, lowerCaseQuery) * 5;
        if (tx.subCategory) {
            score += searchInString(tx.subCategory, lowerCaseQuery) * 3;
        }
        if (score > 0) {
            results.push({
                id: tx.id,
                type: 'Transaction',
                title: tx.description,
                details: `${tx.type} • ${tx.category}`,
                date: tx.date,
                score,
                originalItem: tx,
            });
        }
    });
    
    data.projects.forEach(p => {
        let score = 0;
        score += searchInString(p.name, lowerCaseQuery) * 10;
        p.tasks.forEach(task => {
            score += searchInString(task.name, lowerCaseQuery) * 2;
        });
        if (p.subCategory) {
            score += searchInString(p.subCategory, lowerCaseQuery) * 3;
        }
        if (score > 0) {
            results.push({
                id: p.id,
                type: 'Project',
                title: p.name,
                details: `Projet • Echéance: ${new Date(p.deadline).toLocaleDateString('fr-FR')}`,
                date: p.startDate,
                score,
                originalItem: p,
            });
        }
    });

    data.debts.forEach(d => {
        let score = 0;
        score += searchInString(d.contact, lowerCaseQuery) * 10;
        if (score > 0) {
             results.push({
                id: d.id,
                type: 'Debt',
                title: `${d.type}: ${d.contact}`,
                details: `Échéance: ${new Date(d.dueDate).toLocaleDateString('fr-FR')}`,
                date: d.dueDate,
                score,
                originalItem: d,
            });
        }
    });

    data.loans.forEach(l => {
        let score = 0;
        score += searchInString(l.name, lowerCaseQuery) * 10;
        score += searchInString(l.institution, lowerCaseQuery) * 5;
         if (score > 0) {
             results.push({
                id: l.id,
                type: 'Loan',
                title: l.name,
                details: `Emprunt • ${l.institution}`,
                date: l.startDate,
                score,
                originalItem: l,
            });
        }
    });

    return results.sort((a, b) => b.score - a.score);
};

// Fix: Destructure all props explicitly to avoid type inference issues with the rest operator.
export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, transactions, projects, debts, loans, isBalanceVisible }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    if (isOpen && debouncedSearchTerm) {
      // Fix: Pass a correctly typed object to `performSearch`.
      const searchData = { transactions, projects, debts, loans };
      const searchResults = performSearch(debouncedSearchTerm, searchData);
      setResults(searchResults);
    } else {
      setResults([]);
    }
    // Fix: Update dependency array to use destructured props.
  }, [debouncedSearchTerm, isOpen, transactions, projects, debts, loans]);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setResults([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // The error #310 (conditional hooks) persists for the user.
  // To definitively fix this, we have removed the `useMemo` hook and now calculate `groupedResults`
  // as a plain variable inside the render logic, after the early return.
  // This avoids any possibility of a hook-related error, with a negligible performance cost.
  const groupedResults = results.reduce((acc, result) => {
    (acc[result.type] = acc[result.type] || []).push(result);
    return acc;
  }, {} as Record<SearchResultType, SearchResult[]>);

  return (
    <div className="fixed inset-0 bg-mokafi-black/80 z-50 backdrop-blur-sm p-4 sm:p-6 lg:p-8" onClick={onClose}>
      <div 
        className="w-full max-w-2xl mx-auto bg-mokafi-slate border border-mokafi-border rounded-xl shadow-2xl flex flex-col max-h-full" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center p-4 border-b border-mokafi-border">
          <MagnifyingGlassIcon className="w-5 h-5 text-mokafi-text-dark mr-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher une transaction, un projet, une dette..."
            className="w-full bg-transparent text-mokafi-text-light placeholder-mokafi-text-dark focus:outline-none"
            autoFocus
          />
          <button onClick={onClose} className="text-xs text-mokafi-text-dark font-semibold border border-mokafi-border px-2 py-1 rounded-md hover:bg-mokafi-slate-hover">
            ESC
          </button>
        </div>
        <div className="overflow-y-auto p-4">
            {searchTerm && results.length === 0 && debouncedSearchTerm && (
                <div className="text-center py-10">
                    <p className="text-mokafi-text-light font-semibold">Aucun résultat trouvé pour "{debouncedSearchTerm}"</p>
                    <p className="text-sm text-mokafi-text-dark mt-1">Essayez avec d'autres mots-clés.</p>
                </div>
            )}
             {!searchTerm && (
                <div className="text-center py-10">
                    <p className="text-mokafi-text-light font-semibold">Recherchez dans toute votre application</p>
                    <p className="text-sm text-mokafi-text-dark mt-1">Tapez pour trouver des transactions, projets, et plus encore.</p>
                </div>
            )}
            {/* Fix: Add explicit types for `type` and `items` to resolve the 'unknown' type error on `items.map`. */}
            {Object.entries(groupedResults).map(([type, items]: [string, SearchResult[]]) => (
                <div key={type} className="mb-6">
                    <h3 className="text-xs font-bold uppercase text-mokafi-text-dark tracking-wider px-2 mb-2">{type}s</h3>
                    <ul className="space-y-1">
                        {items.map(item => (
                            <SearchResultItem key={item.id} item={item} isBalanceVisible={isBalanceVisible} />
                        ))}
                    </ul>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};