
'use client';

import React, { createContext, useState, ReactNode } from 'react';
import { mockUsers, User } from '@/lib/mock-data';

interface UsersContextType {
    users: User[];
    addUser: (newUser: Omit<User, 'id'>) => void;
    updateUser: (updatedUser: User) => void;
    deleteUser: (userId: string) => void;
}

export const UsersContext = createContext<UsersContextType>({
    users: [],
    addUser: () => {},
    updateUser: () => {},
    deleteUser: () => {},
});

export const UsersProvider = ({ children }: { children: ReactNode }) => {
    const [users, setUsers] = useState<User[]>(mockUsers);

    const addUser = (userData: Omit<User, 'id'>) => {
        const newUser: User = {
            ...userData,
            id: `U${Date.now()}`,
        };
        setUsers(prev => [...prev, newUser]);
    };

    const updateUser = (updatedUserData: User) => {
        setUsers(prev => 
            prev.map(u => (u.id === updatedUserData.id ? updatedUserData : u))
        );
    };
    
    const deleteUser = (userId: string) => {
        setUsers(prev => prev.filter(u => u.id !== userId));
    };

    return (
        <UsersContext.Provider value={{ users, addUser, updateUser, deleteUser }}>
            {children}
        </UsersContext.Provider>
    );
};
