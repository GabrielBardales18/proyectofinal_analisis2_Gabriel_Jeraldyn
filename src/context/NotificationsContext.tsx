
'use client';

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser } from '@/firebase';
import { Notification } from '@/lib/mock-data';

interface NotificationsContextType {
    notifications: WithId<Notification>[];
    addNotification: (newNotification: Omit<Notification, 'id'>) => void;
    loading: boolean;
    error: Error | null;
}

export const NotificationsContext = createContext<NotificationsContextType>({
    notifications: [],
    addNotification: () => {},
    loading: true,
    error: null,
});

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    
    // Notifications are now in a root collection, so we query that.
    // The filtering logic happens in the component that displays notifications.
    const notificationsCollection = useMemoFirebase(() => 
        user ? collection(firestore, 'notifications') : null, 
        [firestore, user]
    );

    const { data: notificationsData, isLoading: loading, error } = useCollection<Notification>(notificationsCollection);

    // Sort notifications by date, newest first
    const notifications = (notificationsData || []).sort((a, b) => {
        const dateA = a.createdAt?.toDate()?.getTime() || 0;
        const dateB = b.createdAt?.toDate()?.getTime() || 0;
        return dateB - dateA;
    });

    const addNotification = async (newNotificationData: Omit<Notification, 'id'>) => {
      if (!firestore) return;

      try {
        await addDoc(collection(firestore, 'notifications'), {
          ...newNotificationData,
          createdAt: serverTimestamp(),
        });
      } catch (e) {
        console.error("Error adding notification: ", e);
      }
    };

    const isLoading = loading || isUserLoading;

    return (
        <NotificationsContext.Provider value={{ notifications, addNotification, loading: isLoading, error }}>
            {children}
        </NotificationsContext.Provider>
    );
};
