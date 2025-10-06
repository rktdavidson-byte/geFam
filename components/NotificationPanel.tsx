import React from 'react';
import { Notification, NotificationUrgency, ActivePage } from '../types';
import { BellIcon } from './icons/BellIcon';
import { FolderIcon } from './icons/FolderIcon';
import { ArrowLeftRightIcon } from './icons/ArrowLeftRightIcon';
import { HeartIcon } from './icons/HeartIcon';


const UrgencyIndicator: React.FC<{ urgency: NotificationUrgency }> = ({ urgency }) => {
    const color = {
        [NotificationUrgency.INFO]: 'bg-blue-500',
        [NotificationUrgency.WARNING]: 'bg-yellow-500',
        [NotificationUrgency.CRITICAL]: 'bg-red-500',
    }[urgency];
    return <span className={`absolute left-0 top-1/2 -translate-y-1/2 block h-2.5 w-2.5 rounded-full ${color}`}></span>;
};

const NotificationIcon: React.FC<{ notification: Notification }> = ({ notification }) => {
    const iconColor = "text-slate-400";
    if (notification.link?.page === 'projects') return <FolderIcon className={`w-5 h-5 ${iconColor}`} />;
    if (notification.link?.page === 'transfers') return <ArrowLeftRightIcon className={`w-5 h-5 ${iconColor}`} />;
    if (notification.link?.page === 'health') return <HeartIcon className={`w-5 h-5 ${iconColor}`} />;
    return <BellIcon className={`w-5 h-5 ${iconColor}`} />;
}

interface NotificationPanelProps {
    notifications: Notification[];
    onClose: () => void;
    onMarkAsRead: (id: string) => void;
    onMarkAllAsRead: () => void;
    onNavigate: (page: ActivePage) => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ notifications, onClose, onMarkAsRead, onMarkAllAsRead, onNavigate }) => {
    const unreadCount = notifications.filter(n => !n.isRead).length;

    const handleNotificationClick = (notification: Notification) => {
        if (!notification.isRead) {
            onMarkAsRead(notification.id);
        }
        if (notification.link) {
            onNavigate(notification.link.page);
        }
    };

    const sortedNotifications = [...notifications].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="absolute top-full right-0 mt-2 w-80 max-w-sm bg-slate-800 border border-slate-700 rounded-lg shadow-2xl text-white z-30">
            <div className="flex justify-between items-center p-3 border-b border-slate-700">
                <h4 className="font-semibold">Notifications</h4>
                {unreadCount > 0 && (
                    <button onClick={onMarkAllAsRead} className="text-xs text-emerald-400 hover:underline">
                        Tout marquer comme lu
                    </button>
                )}
            </div>
            {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-400">
                    Vous n'avez aucune notification.
                </div>
            ) : (
                <ul className="max-h-96 overflow-y-auto divide-y divide-slate-700">
                    {sortedNotifications.map(n => (
                        <li 
                            key={n.id} 
                            onClick={() => handleNotificationClick(n)}
                            className={`p-3 hover:bg-slate-700/50 cursor-pointer transition-colors ${!n.isRead ? 'bg-slate-700' : ''}`}
                        >
                            <div className="relative pl-5">
                                {!n.isRead && <UrgencyIndicator urgency={n.urgency} />}
                                <div className="flex items-start space-x-3">
                                    <div><NotificationIcon notification={n} /></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold">{n.title}</p>
                                        <p className="text-xs text-slate-300">{n.message}</p>
                                        <p className="text-xs text-slate-500 mt-1">{new Date(n.date).toLocaleString('fr-FR')}</p>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};