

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
    
    // Correctly query the user-specific subcollection
    const notificationsCollection = useMemoFirebase(() => 
        user ? collection(firestore, 'users', user.uid, 'notifications') : null, 
        [firestore, user]
    );

    const { data: notificationsData, isLoading: loading, error } = useCollection<Notification>(notificationsCollection);

    // Sort notifications by date, newest first
    const notifications = (notificationsData || []).sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
    });

    const addNotification = async (newNotificationData: Omit<Notification, 'id'>) => {
      if (!firestore || !newNotificationData.senderId) return;
      // Notifications for 'all' or 'course' are stored in a general collection.
      // User-specific notifications (like from the calendar) are stored under the user.
      const collectionPath = newNotificationData.recipient.type === 'user' 
        ? `users/${newNotificationData.recipient.id}/notifications` 
        : 'notifications';

      try {
        await addDoc(collection(firestore, collectionPath), {
          ...newNotificationData,
          createdAt: serverTimestamp(),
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
