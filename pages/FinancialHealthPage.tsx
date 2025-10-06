import React from 'react';
import { AppSettings, Loan, Project, Transaction, Debt } from '../types';
import { InteractiveAnalysisPlanner } from '../components/InteractiveAnalysisPlanner';
import { ProjectSimulator } from '../components/ProjectSimulator';
import { FinancialScore } from '../components/FinancialScore';
import { FinancialAdvice } from '../components/FinancialAdvice';

interface FinancialHealthPageProps {
  settings: AppSettings;
  loans: Loan[];
  projects: Project[];
  totalBalance: number;
  isBalanceVisible: boolean;
  transactions: Transaction[];
  debts: Debt[];
}

export const FinancialHealthPage: React.FC<FinancialHealthPageProps> = (props) => {
  return (
    <div className="space-y-8">
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-mokafi-text-light">Planificateur Financier Interactif</h2>
            </div>
            <InteractiveAnalysisPlanner {...props} />
        </div>

        <div className="border-t border-mokafi-border pt-8">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-mokafi-text-light">Votre Score de Santé Financière</h2>
            </div>
            <FinancialScore 
                transactions={props.transactions}
                debts={props.debts}
                loans={props.loans}
                totalBalance={props.totalBalance}
                isBalanceVisible={props.isBalanceVisible}
            />
        </div>
        
        <div className="border-t border-mokafi-border pt-8">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-mokafi-text-light">Simulateur de Projet</h2>
            </div>
            <ProjectSimulator 
                projects={props.projects}
                settings={props.settings}
                loans={props.loans}
             />
        </div>
        
        <div className="border-t border-mokafi-border pt-8">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-mokafi-text-light">Conseils de Sagesse Financière</h2>
            </div>
            <FinancialAdvice />
        </div>
    </div>
  );
};