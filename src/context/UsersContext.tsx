
'use client';

import React, { createContext, useState, ReactNode } from 'react';
import { mockUsers, User } from '@/lib/mock-data';

interface UsersContextType {
    users: User[];
    addUser: (newUser: Omit<User, 'id' | 'status'>) => void;
    updateUser: (updatedUser: User) => void;
    updateUserStatus: (userId: string, status: 'active' | 'inactive') => void;
}

export const UsersContext = createContext<UsersContextType>({
    users: [],
    addUser: () => {},
    updateUser: () => {},
    updateUserStatus: () => {},
});

export const UsersProvider = ({ children }: { children: ReactNode }) => {
    const [users, setUsers] = useState<User[]>(mockUsers);

    const addUser = (userData: Omit<User, 'id' | 'status'>) => {
        const newUser: User = {
            ...userData,
            id: `U${Date.now()}`,
            status: 'active',
        };
        setUsers(prev => [...prev, newUser]);
    };

    const updateUser = (updatedUserData: User) => {
        setUsers(prev => 
            prev.map(u => (u.id === updatedUserData.id ? updatedUserData : u))
        );
    };
    
    const updateUserStatus = (userId: string, status: 'active' | 'inactive') => {
        setUsers(prev => 
            prev.map(u => (u.id === userId ? { ...u, status } : u))
        );
    }

    return (
        <UsersContext.Provider value={{ users, addUser, updateUser, updateUserStatus }}>
            {children}
        </UsersContext.Provider>
    );
};
