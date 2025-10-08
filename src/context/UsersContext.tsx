

'use client';

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
  query,
  where,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword }from 'firebase/auth';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser, useAuth } from '@/firebase';
import { User } from '@/lib/mock-data';

interface UsersContextType {
    users: WithId<User>[];
    addUser: (newUser: Omit<User, 'id' | 'status'>) => void;
    updateUser: (updatedUser: Partial<User> & { id: string }) => void;
    updateUserStatus: (userId: string, status: 'active' | 'inactive') => void;
    deleteUser: (userId: string) => void;
    loading: boolean;
    error: Error | null;
}

export const UsersContext = createContext<UsersContextType>({
    users: [],
    addUser: () => {},
    updateUser: () => {},
    updateUserStatus: () => {},
    deleteUser: () => {},
    loading: true,
    error: null,
});

export const UsersProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const auth = useAuth();
    const { user: currentUser, isUserLoading } = useUser();
    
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
        const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
        const authUser = userCredential.user;

        const { password, ...userDataForFirestore } = userData;
        
        await setDoc(doc(firestore, 'users', authUser.uid), {
          ...userDataForFirestore,
          id: authUser.uid,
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
        const { id, password, ...dataToUpdate } = updatedUserData;
        
        // Password update is handled separately in a real app,
        // here we only update it if provided.
        // For now, we assume password updates are not part of this flow unless explicitly passed.
        if (password) {
          // In a real app, you would call a cloud function to update the auth user's password.
          // Directly updating it here is not secure or practical.
          console.warn("Password update from admin panel is not implemented for security reasons.");
        }
        
        await updateDoc(userRef, dataToUpdate);

      } catch (e) {
        console.error("Error updating user: ", e);
        throw e;
      }
    };
    
    const updateUserStatus = async (userId: string, status: 'active' | 'inactive') => {
        if (!firestore) return;
        try {
            const userRef = doc(firestore, 'users', userId);
            await updateDoc(userRef, { status });
        } catch (e) {
            console.error("Error updating user status: ", e);
            throw e;
        }
    }

    const deleteUser = async (userId: string) => {
        if (!firestore) return;
        try {
            const userRef = doc(firestore, 'users', userId);
            await deleteDoc(userRef);
            // NOTE: This does NOT delete the user from Firebase Authentication.
            // That requires admin privileges and should be done via a Cloud Function
            // or manually in the Firebase Console for security reasons.
        } catch (e) {
            console.error("Error deleting user document: ", e);
            throw e;
        }
    };

    return (
        <UsersContext.Provider value={{ users, addUser, updateUser, updateUserStatus, deleteUser, loading: isLoading || isUserLoading, error }}>
            {children}
        </UsersContext.Provider>
    );
};
