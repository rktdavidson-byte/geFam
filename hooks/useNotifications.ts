


import React, { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Debt, Project, Notification, DebtStatus, NotificationUrgency, ActivePage, Loan, WeightEntry, BloodPressureEntry, GlucoseEntry, ProjectStatus, AppSettings, WaterEntry, HealthProfile, ScheduledTransaction, ScheduledTransactionStatus } from '../types';

const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
};


export function useNotifications(
  debts: Debt[],
  projects: Project[],
  loans: Loan[],
  scheduledTransactions: ScheduledTransaction[],
  weightEntries: WeightEntry[],
  bloodPressureEntries: BloodPressureEntry[],
  glucoseEntries: GlucoseEntry[],
  waterEntries: WaterEntry[],
  healthProfile: HealthProfile,
  settings: AppSettings
): [Notification[], React.Dispatch<React.SetStateAction<Notification[]>>] {
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('rinvo-notifications', []);

  useEffect(() => {
    const relevantNotifications: Notification[] = [];
    
    const now = new Date();
    const todayStart = new Date();
    todayStart.setHours(0,0,0,0);

    const notificationThreshold = new Date();
    notificationThreshold.setDate(now.getDate() + 7);

    // Debt notifications
    debts.forEach(debt => {
      const dueDate = new Date(debt.dueDate);
      if (debt.status !== DebtStatus.PAID && dueDate <= notificationThreshold) {
        const daysRemaining = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const message = daysRemaining >= 0
          ? `Votre dette envers ${debt.contact} arrive à échéance dans ${daysRemaining} jour(s).`
          : `Votre dette envers ${debt.contact} est en retard.`;
        
        relevantNotifications.push({
          id: `debt-${debt.id}`,
          title: 'Échéance de Dette',
          message, date: new Date().toISOString(), isRead: false,
          urgency: daysRemaining > 2 ? NotificationUrgency.WARNING : NotificationUrgency.CRITICAL,
          link: { page: 'transfers' }
        });
      }
    });

    // Loan notifications
    loans.forEach(loan => {
      const nextDueDate = new Date(loan.nextDueDate);
      if (nextDueDate <= notificationThreshold && nextDueDate >= now) {
         const daysRemaining = Math.ceil((nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
         relevantNotifications.push({
           id: `loan-${loan.id}`,
           title: 'Échéance de Prêt',
           message: `Votre prochaine échéance pour "${loan.name}" est dans ${daysRemaining} jour(s).`,
           date: new Date().toISOString(), isRead: false,
           urgency: NotificationUrgency.WARNING,
           link: { page: 'transfers' }
         });
      }
    });

    // Scheduled Transaction notifications
    scheduledTransactions.forEach(st => {
      const executionDate = new Date(st.executionDate);
      if (st.status === ScheduledTransactionStatus.PENDING && executionDate <= notificationThreshold && executionDate >= now) {
         const daysRemaining = Math.ceil((executionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
         relevantNotifications.push({
           id: `scheduled-${st.id}`,
           title: 'Dépense Programmée',
           message: `Votre dépense "${st.description}" sera exécutée dans ${daysRemaining} jour(s).`,
           date: new Date().toISOString(), isRead: false,
           urgency: NotificationUrgency.INFO,
           link: { page: 'transfers' }
         });
      }
    });
    
    // Fixed Expense notifications
    const fixedExpenseThreshold = new Date();
    fixedExpenseThreshold.setDate(now.getDate() + 3);
    settings.fixedExpenses.forEach(fe => {
        if (fe.isEnabled && fe.remindersEnabled && fe.dayOfMonth) {
            let dueDate = new Date(now.getFullYear(), now.getMonth(), fe.dayOfMonth);

            if (dueDate < todayStart) {
                dueDate.setMonth(dueDate.getMonth() + 1);
            }

            if (dueDate >= todayStart && dueDate <= fixedExpenseThreshold) {
                const daysRemaining = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                if (daysRemaining >= 0) {
                     relevantNotifications.push({
                        id: `fixed-expense-${fe.id}-${dueDate.toISOString().slice(0,7)}`,
                        title: 'Dépense Fixe Proche',
                        message: `"${fe.name}" est dû dans ${daysRemaining} jour(s).`,
                        date: new Date().toISOString(),
                        isRead: false,
                        urgency: daysRemaining <= 1 ? NotificationUrgency.CRITICAL : NotificationUrgency.WARNING,
                        link: { page: 'dashboard' }
                    });
                }
            }
        }
    });
    
    // Project notifications
    projects.forEach(project => {
      // Stagnation and Deadline Notifications
      const deadline = new Date(project.deadline);
      const startDate = new Date(project.startDate);
      
      if (project.status === ProjectStatus.PLANNED) {
        const plannedDays = (now.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
        if (plannedDays > 14) {
          relevantNotifications.push({
            id: `project-stagnation-${project.id}`,
            title: 'Projet à Démarrer',
            message: `Le projet "${project.name}" est en planification depuis plus de 2 semaines.`,
            date: new Date().toISOString(),
            isRead: false,
            urgency: NotificationUrgency.INFO,
            link: { page: 'projects' }
          });
        }
      }

      if (project.status === ProjectStatus.IN_PROGRESS || project.status === ProjectStatus.PLANNED) {
        const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (daysRemaining >= 0 && daysRemaining <= 7) {
          relevantNotifications.push({
            id: `project-deadline-soon-${project.id}`,
            title: 'Échéance Projet Proche',
            message: `Le projet "${project.name}" arrive à échéance dans ${daysRemaining} jour(s).`,
            date: new Date().toISOString(),
            isRead: false,
            urgency: daysRemaining <= 3 ? NotificationUrgency.CRITICAL : NotificationUrgency.WARNING,
            link: { page: 'projects' }
          });
        } else if (daysRemaining < 0) {
          relevantNotifications.push({
            id: `project-deadline-late-${project.id}`,
            title: 'Projet en Retard',
            message: `Le projet "${project.name}" est en retard de ${Math.abs(daysRemaining)} jour(s).`,
            date: new Date().toISOString(),
            isRead: false,
            urgency: NotificationUrgency.CRITICAL,
            link: { page: 'projects' }
          });
        }
      }

      // Funding Challenge Notification
      if (project.status === ProjectStatus.IN_PROGRESS && project.targetAmount > 0 && project.currentAmount < project.targetAmount) {
        const timePassed = now.getTime() - new Date(project.startDate).getTime();
        const totalDuration = deadline.getTime() - new Date(project.startDate).getTime();
        if (totalDuration > 0) {
            const timePassedPercentage = (timePassed / totalDuration) * 100;
            const fundingPercentage = (project.currentAmount / project.targetAmount) * 100;
            
            if (timePassedPercentage > 50 && fundingPercentage < 50) {
                relevantNotifications.push({
                    id: `project-challenge-${project.id}`,
                    title: 'Challenge Projet',
                    message: `Le projet "${project.name}" semble en retard sur son financement.`,
                    date: new Date().toISOString(), isRead: false,
                    urgency: NotificationUrgency.WARNING,
                    link: { page: 'projects' }
                });
            }
        }
      }
    });

    // Health notifications - Hydration
    const todaysWaterEntries = waterEntries.filter(entry => isToday(new Date(entry.date)));
    const wakeUpTimeParts = [7, 0]; // Hardcoded 7:00 AM as default
    const wakeUpDate = new Date();
    wakeUpDate.setHours(wakeUpTimeParts[0], wakeUpTimeParts[1], 0, 0);

    // Morning reminder
    if (now > wakeUpDate && now.getHours() < 12 && todaysWaterEntries.length === 0) {
        relevantNotifications.push({
            id: `health-water-morning-${now.toISOString().slice(0, 10)}`,
            title: 'Hydratation du Matin',
            message: `Bonjour ! Pensez à bien commencer la journée avec un grand verre d'eau.`,
            date: new Date().toISOString(), isRead: false,
            urgency: NotificationUrgency.INFO,
            link: { page: 'health' }
        });
    }
    
    // Regular reminder
    const lastWaterEntryTime = todaysWaterEntries.length > 0 ? Math.max(...todaysWaterEntries.map(e => new Date(e.date).getTime())) : todayStart.getTime();
    const hoursSinceLastDrink = (now.getTime() - lastWaterEntryTime) / (1000 * 60 * 60);
    const waterGoal = healthProfile.weight * 35; // in ml
    const waterConsumedToday = todaysWaterEntries.reduce((sum, entry) => sum + entry.amount, 0);

    if (hoursSinceLastDrink > 1.5 && waterConsumedToday < waterGoal && now.getHours() > 9 && now.getHours() < 22) {
         relevantNotifications.push({
            id: `health-water-reminder-${Math.floor(now.getTime() / (1000 * 60 * 90))}`, // Unique ID per 90min block
            title: 'Rappel Hydratation',
            message: `Il est temps de boire un verre d'eau pour rester hydraté !`,
            date: new Date().toISOString(), isRead: false,
            urgency: NotificationUrgency.INFO,
            link: { page: 'health' }
        });
    }


    // Health notifications
    const hasLoggedWeightToday = weightEntries.some(entry => isToday(new Date(entry.date)));
    if (!hasLoggedWeightToday) {
         relevantNotifications.push({
            id: `health-weight-reminder-${now.toISOString().slice(0,10)}`,
            title: 'Rappel Santé',
            message: `N'oubliez pas d'enregistrer votre poids aujourd'hui pour suivre vos progrès !`,
            date: new Date().toISOString(), isRead: false,
            urgency: NotificationUrgency.INFO,
            link: { page: 'health' }
         });
    }

    const todayWeightEntry = weightEntries.find(entry => isToday(new Date(entry.date)));
    if (todayWeightEntry) {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(now.getDate() - 90);
        const recentWeights = weightEntries
            .filter(e => new Date(e.date) >= ninetyDaysAgo && !isToday(new Date(e.date)))
            .map(e => e.weight);
        
        if(recentWeights.length > 0) {
            const minWeight = Math.min(...recentWeights);
            if (todayWeightEntry.weight < minWeight) {
                 relevantNotifications.push({
                    id: `health-milestone-${todayWeightEntry.id}`,
                    title: 'Félicitations !',
                    message: `Nouveau record de perte de poids atteint ! Continuez comme ça !`,
                    date: new Date().toISOString(), isRead: false,
                    urgency: NotificationUrgency.INFO,
                    link: { page: 'health' }
                 });
            }
        }
    }

    setNotifications(prevNotifications => {
        // Fix: Explicitly type the Map to ensure TypeScript correctly infers the type of its values.
        const prevNotificationMap = new Map<string, Notification>(prevNotifications.map(n => [n.id, n]));
        const nextNotifications = relevantNotifications.map(newNotification => {
            const existingNotification = prevNotificationMap.get(newNotification.id);
            if (existingNotification) {
                return { 
                    ...newNotification, 
                    isRead: existingNotification.isRead,
                    date: existingNotification.date 
                };
            }
            return newNotification;
        });
        return nextNotifications;
    });

  }, [debts, projects, loans, scheduledTransactions, weightEntries, bloodPressureEntries, glucoseEntries, waterEntries, healthProfile, settings, setNotifications]);

  return [notifications, setNotifications];
}