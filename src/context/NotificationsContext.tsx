
'use client';

import React, { createContext, useState, ReactNode } from 'react';
import { mockNotifications, Notification } from '@/lib/mock-data';

interface NotificationsContextType {
    notifications: Notification[];
    addNotification: (newNotification: Omit<Notification, 'id'>) => void;
}

export const NotificationsContext = createContext<NotificationsContextType>({
    notifications: [],
    addNotification: () => {},
});

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
    const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

    const addNotification = (newNotificationData: Omit<Notification, 'id'>) => {
        const newNotification: Notification = {
            ...newNotificationData,
            id: `N${Date.now()}`,
        };
        // Add to the beginning of the list
        setNotifications(prev => [newNotification, ...prev]);
    };

    return (
        <NotificationsContext.Provider value={{ notifications, addNotification }}>
            {children}
        </NotificationsContext.Provider>
    );
};
