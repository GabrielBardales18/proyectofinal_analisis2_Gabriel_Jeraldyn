

'use client';

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { useFirestore, useCollection, WithId, useMemoFirebase } from '@/firebase';
import { User } from '@/lib/mock-data';

interface UsersContextType {
    users: WithId<User>[];
    addUser: (newUser: Omit<User, 'id' | 'status'>) => void;
    updateUser: (updatedUser: Partial<User> & { id: string }) => void;
    updateUserStatus: (userId: string, status: 'active' | 'inactive') => void;
    loading: boolean;
    error: Error | null;
}

export const UsersContext = createContext<UsersContextType>({
    users: [],
    addUser: () => {},
    updateUser: () => {},
    updateUserStatus: () => {},
    loading: true,
    error: null,
});

export const UsersProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    
    const usersCollection = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
    const { data: usersData, isLoading: loading, error } = useCollection<User>(usersCollection);

    const users = usersData || [];

    const addUser = async (userData: Omit<User, 'id' | 'status'>) => {
      if (!firestore) return;
      try {
        await addDoc(collection(firestore, 'users'), {
          ...userData,
          status: 'active',
          createdAt: serverTimestamp(),
        });
      } catch (e) {
        console.error("Error adding user: ", e);
      }
    };

    const updateUser = async (updatedUserData: Partial<User> & { id: string }) => {
       if (!firestore) return;
       try {
        const userRef = doc(firestore, 'users', updatedUserData.id);
        const { id, ...dataToUpdate } = updatedUserData;
        await updateDoc(userRef, dataToUpdate);
      } catch (e) {
        console.error("Error updating user: ", e);
      }
    };
    
    const updateUserStatus = async (userId: string, status: 'active' | 'inactive') => {
        if (!firestore) return;
        try {
            const userRef = doc(firestore, 'users', userId);
            await updateDoc(userRef, { status });
        } catch (e) {
            console.error("Error updating user status: ", e);
        }
    }

    return (
        <UsersContext.Provider value={{ users, addUser, updateUser, updateUserStatus, loading, error }}>
            {children}
        </UsersContext.Provider>
    );
};
