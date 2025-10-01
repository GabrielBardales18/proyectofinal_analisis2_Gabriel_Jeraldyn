

'use client'

import React, { createContext, useState, ReactNode } from 'react';
import { mockStudents, Student } from '@/lib/mock-data';

type NewStudentData = Omit<Student, 'id' | 'status' | 'email' | 'password'>;
interface StudentsContextType {
    students: Student[];
    addStudent: (newStudent: NewStudentData) => void;
    updateStudent: (updatedStudent: Partial<Student> & { id: string }) => void;
    updateStudentStatus: (studentId: string, status: 'active' | 'inactive') => void;
}

export const StudentsContext = createContext<StudentsContextType>({
    students: [],
    addStudent: () => {},
    updateStudent: () => {},
    updateStudentStatus: () => {},
});

export const StudentsProvider = ({ children }: { children: ReactNode }) => {
    const [students, setStudents] = useState<Student[]>(mockStudents);

    const addStudent = (newStudentData: NewStudentData) => {
        setStudents(prev => {
            if (!newStudentData.birthCertificate) {
                throw new Error("El CUI es obligatorio para crear un nuevo estudiante.");
            }
            const timestamp = Date.now();
            const nameParts = newStudentData.name.toLowerCase().split(' ').filter(Boolean);
            const email = `${nameParts[0] || 'student'}.${nameParts[1] ? nameParts[1].charAt(0) : ''}${timestamp.toString().slice(-4)}@email.com`;
            
            const newStudent: Student = {
                ...newStudentData,
                id: newStudentData.birthCertificate, // Usar CUI como ID
                status: 'inactive',
                email: email,
                password: 'password123', // Default password
            };
            return [...prev, newStudent];
        });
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
    

    return (
        <StudentsContext.Provider value={{ students, addStudent, updateStudent, updateStudentStatus }}>
            {children}
        </StudentsContext.Provider>
    );
};

    

    
