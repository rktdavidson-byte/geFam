import React from 'react';
import { ActivePage } from '../types';
import { ChartPieIcon } from './icons/ChartPieIcon';
import { ArrowLeftRightIcon } from './icons/ArrowLeftRightIcon';
import { FolderIcon } from './icons/FolderIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { HeartIcon } from './icons/HeartIcon';
import { CogIcon } from './icons/CogIcon';

interface BottomNavBarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
}

const NavButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`relative flex flex-col items-center justify-center w-full h-16 transition-colors ${
            isActive 
            ? 'text-mokafi-emerald' 
            : 'text-mokafi-text-dark hover:text-mokafi-text-light'
        }`}
        aria-label={label}
    >
        {isActive && <div className="absolute top-0 left-0 right-0 h-0.5 bg-mokafi-emerald"></div>}
        {icon}
        <span className="text-xs mt-1">{label}</span>
    </button>
);

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activePage, setActivePage }) => {
    const navItems = [
        { id: 'dashboard', label: 'Tableau de bord', icon: <ChartPieIcon className="w-6 h-6"/> },
        { id: 'transfers', label: 'Transactions', icon: <ArrowLeftRightIcon className="w-6 h-6"/> },
        { id: 'projects', label: 'Projets', icon: <FolderIcon className="w-6 h-6"/> },
        { id: 'financial-health', label: 'Analyse Fin.', icon: <ShieldCheckIcon className="w-6 h-6"/> },
        { id: 'health', label: 'Santé', icon: <HeartIcon className="w-6 h-6"/> },
        { id: 'settings', label: 'Paramètres', icon: <CogIcon className="w-6 h-6"/> },
    ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-mokafi-slate/90 backdrop-blur-lg border-t border-mokafi-border flex justify-around items-center z-30">
       {navItems.map(item => (
            <NavButton
                key={item.id}
                label={item.label}
                icon={item.icon}
                isActive={activePage === item.id}
                onClick={() => setActivePage(item.id as ActivePage)}
            />
        ))}
    </nav>
  );
};