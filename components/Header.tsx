import React, { useState, useMemo } from 'react';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { EyeIcon } from './icons/EyeIcon';
import { EyeSlashIcon } from './icons/EyeSlashIcon';
import { BalanceDisplay } from './BalanceDisplay';
import { BellIcon } from './icons/BellIcon';
import { NotificationPanel } from './NotificationPanel';
import { Notification, ActivePage } from '../types';
import { MagnifyingGlassIcon } from './icons/MagnifyingGlassIcon';

interface HeaderProps {
  totalBalance: number;
  onAddTransaction: () => void;
  isBalanceVisible: boolean;
  onToggleVisibility: () => void;
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  setActivePage: (page: ActivePage) => void;
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({ totalBalance, onAddTransaction, isBalanceVisible, onToggleVisibility, notifications, onMarkAsRead, onMarkAllAsRead, setActivePage, onOpenSearch }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  return (
    <header className="bg-mokafi-slate/80 backdrop-blur-sm shadow-md sticky top-0 z-20 border-b border-mokafi-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-mokafi-emerald">
                <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 7L12 12L22 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 22V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div className="flex flex-col sm:flex-row sm:items-baseline">
                <h1 className="text-xl sm:text-2xl font-bold text-mokafi-text-light leading-tight">RinVo</h1>
                <span className="text-xs font-mono text-mokafi-text-dark sm:ml-2 whitespace-nowrap">
                    <span className="hidden sm:inline">| </span>
                    034 11 060 79
                </span>
            </div>
        </div>
        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="flex items-center space-x-2">
            <div className="text-right">
              <div className="text-sm text-mokafi-text-dark">Solde Total</div>
              <div className="text-lg font-semibold text-mokafi-emerald">
                <BalanceDisplay value={totalBalance} isVisible={isBalanceVisible} />
              </div>
            </div>
             <button 
                onClick={onToggleVisibility} 
                className="p-2 rounded-full text-mokafi-text-dark hover:bg-mokafi-slate-hover transition-colors"
                aria-label={isBalanceVisible ? "Cacher les soldes" : "Afficher les soldes"}
             >
                {isBalanceVisible ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
            </button>
          </div>
          
           <button 
              onClick={onOpenSearch}
              className="p-2 rounded-full text-mokafi-text-dark hover:bg-mokafi-slate-hover transition-colors"
              aria-label="Rechercher"
            >
              <MagnifyingGlassIcon className="w-5 h-5" />
            </button>
            
          <div className="relative">
            <button 
                onClick={() => setIsPanelOpen(p => !p)} 
                className="p-2 rounded-full text-mokafi-text-dark hover:bg-mokafi-slate-hover transition-colors"
                aria-label="Ouvrir les notifications"
             >
                <BellIcon className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-mokafi-red text-xs font-bold text-white">
                        {unreadCount}
                    </span>
                )}
            </button>
             {isPanelOpen && (
                <NotificationPanel
                    notifications={notifications}
                    onClose={() => setIsPanelOpen(false)}
                    onMarkAsRead={onMarkAsRead}
                    onMarkAllAsRead={onMarkAllAsRead}
                    onNavigate={(page) => {
                        setActivePage(page);
                        setIsPanelOpen(false);
                    }}
                />
            )}
          </div>

          <button 
            onClick={onAddTransaction}
            className="flex items-center space-x-2 bg-mokafi-emerald hover:bg-mokafi-emerald-hover text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-transform transform hover:scale-105"
          >
            <PlusCircleIcon className="w-5 h-5" />
            <span className="hidden sm:inline">Ajouter</span>
          </button>
        </div>
      </div>
    </header>
  );
};