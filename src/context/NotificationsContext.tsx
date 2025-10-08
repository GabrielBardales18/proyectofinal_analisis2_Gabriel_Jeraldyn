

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
    
    const notificationsCollection = useMemoFirebase(() => user ? collection(firestore, 'notifications') : null, [firestore, user]);
    const { data: notificationsData, isLoading: loading, error } = useCollection<Notification>(notificationsCollection);

    // Sort notifications by date, newest first
    const notifications = (notificationsData || []).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const addNotification = async (newNotificationData: Omit<Notification, 'id'>) => {
      if (!firestore) return;
      try {
        await addDoc(collection(firestore, 'notifications'), {
          ...newNotificationData,
          createdAt: serverTimestamp(), // Add a server timestamp for ordering
        });
      } catch (e) {
        console.error("Error adding notification: ", e);
      }
    };

    return (
        <NotificationsContext.Provider value={{ notifications, addNotification, loading: loading || isUserLoading, error }}>
            {children}
        </NotificationsContext.Provider>
    );
};
