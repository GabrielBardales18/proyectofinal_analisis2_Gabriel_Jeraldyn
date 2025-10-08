
'use client';

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
  query,
  where,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword }from 'firebase/auth';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser, useAuth } from '@/firebase';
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
    const auth = useAuth();
    const { user: currentUser, isUserLoading } = useUser();
    
    // Corrected Query: Instead of fetching all users, we only fetch staff members.
    // This is more secure and efficient. Students are handled in their own context.
    const usersCollectionQuery = useMemoFirebase(() => {
      if (!currentUser || !firestore) return null;
      return query(
        collection(firestore, 'users'), 
        where('role', 'in', ['director', 'teacher', 'admin'])
      );
    }, [firestore, currentUser]);
    
    const { data: usersData, isLoading, error } = useCollection<User>(
      usersCollectionQuery,
      { enabled: !!currentUser && !isUserLoading }
    );

    const users = usersData || [];

    const addUser = async (userData: Omit<User, 'id' | 'status'>) => {
      if (!firestore || !auth || !userData.password) return;
      try {
        // 1. Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
        const authUser = userCredential.user;

        // 2. Create user document in Firestore with the UID from Auth
        // Remove password from the object being saved to Firestore
        const { password, ...userDataForFirestore } = userData;
        
        // Use setDoc to create the document with a specific ID (the UID)
        await setDoc(doc(firestore, 'users', authUser.uid), {
          ...userDataForFirestore,
          status: 'active',
          createdAt: serverTimestamp(),
        });

      } catch (e) {
        console.error("Error adding user: ", e);
        throw e;
      }
    };

    const updateUser = async (updatedUserData: Partial<User> & { id: string }) => {
       if (!firestore) return;
       try {
        const userRef = doc(firestore, 'users', updatedUserData.id);
        const { id, ...dataToUpdate } = updatedUserData;
        await setDoc(userRef, dataToUpdate, { merge: true });
      } catch (e) {
        console.error("Error updating user: ", e);
        throw e;
      }
    };
    
    const updateUserStatus = async (userId: string, status: 'active' | 'inactive') => {
        if (!firestore) return;
        try {
            const userRef = doc(firestore, 'users', userId);
            await setDoc(userRef, { status }, { merge: true });
        } catch (e) {
            console.error("Error updating user status: ", e);
            throw e;
        }
    }

    return (
        <UsersContext.Provider value={{ users, addUser, updateUser, updateUserStatus, loading: isLoading || isUserLoading, error }}>
            {children}
        </UsersContext.Provider>
    );
};
