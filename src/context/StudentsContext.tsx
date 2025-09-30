
'use client'

import React, { createContext, useState, ReactNode } from 'react';
import { mockStudents, Student } from '@/lib/mock-data';

interface StudentsContextType {
    students: Student[];
    addStudent: (newStudent: Omit<Student, 'id' | 'status' | 'email' | 'password'>) => void;
    updateStudent: (updatedStudent: Partial<Student> & { id: string }) => void;
    updateStudentStatus: (studentId: string, status: 'active' | 'inactive') => void;
    deleteStudent: (studentId: string) => void;
}

export const StudentsContext = createContext<StudentsContextType>({
    students: [],
    addStudent: () => {},
    updateStudent: () => {},
    updateStudentStatus: () => {},
    deleteStudent: () => {},
});

export const StudentsProvider = ({ children }: { children: ReactNode }) => {
    const [students, setStudents] = useState<Student[]>(mockStudents);

    const addStudent = (newStudentData: Omit<Student, 'id' | 'status' | 'email' | 'password'>) => {
        const timestamp = Date.now();
        const nameParts = newStudentData.name.toLowerCase().split(' ').filter(Boolean);
        const email = `${nameParts[0] || 'student'}.${nameParts[1] ? nameParts[1].charAt(0) : ''}${timestamp.toString().slice(-4)}@email.com`;
        
        const newStudent: Student = {
            ...newStudentData,
            id: `S${timestamp}`,
            status: 'inactive',
            email: email,
            password: 'password123', // Default password
        };
        setStudents(prev => [...prev, newStudent]);
    };

    const updateStudent = (updatedStudentData: Partial<Student> & { id: string }) => {
        setStudents(prev => 
            prev.map(s => (s.id === updatedStudentData.id ? { ...s, ...updatedStudentData } : s))
        );
    };

    const updateStudentStatus = (studentId: string, status: 'active' | 'inactive') => {
        setStudents(prev => 
            prev.map(s => (s.id === studentId ? { ...s, status } : s))
        );
    }
    
    const deleteStudent = (studentId: string) => {
        setStudents(prev => prev.filter(s => s.id !== studentId));
    };

    return (
        <StudentsContext.Provider value={{ students, addStudent, updateStudent, updateStudentStatus, deleteStudent }}>
            {children}
        </StudentsContext.Provider>
    );
};
