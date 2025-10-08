

'use client'

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser, useAuth } from '@/firebase';
import { Student } from '@/lib/mock-data';

type NewStudentData = Omit<Student, 'id' | 'status' | 'email' | 'password'>;
interface StudentsContextType {
    students: WithId<Student>[];
    addStudent: (newStudent: NewStudentData) => void;
    updateStudent: (updatedStudent: Partial<Student> & { id: string }) => void;
    updateStudentStatus: (studentId: string, status: 'active' | 'inactive') => void;
    loading: boolean;
    error: Error | null;
}

export const StudentsContext = createContext<StudentsContextType>({
    students: [],
    addStudent: () => {},
    updateStudent: () => {},
    updateStudentStatus: () => {},
    loading: true,
    error: null,
});

export const StudentsProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const auth = useAuth();
    const { user, isUserLoading } = useUser();
    
    const studentsCollection = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'students') : null, [firestore, user]);
    
    const { data: studentsData, isLoading: loading, error } = useCollection<Student>(
      studentsCollection,
      { enabled: !!user && !isUserLoading }
    );

    const students = studentsData || [];

    const addStudent = async (newStudentData: NewStudentData) => {
        if (!firestore) {
            throw new Error("Firestore is not initialized.");
        }
        if (!newStudentData.birthCertificate) {
            throw new Error("El CUI es obligatorio para crear un nuevo estudiante.");
        }
        const timestamp = Date.now();
        const nameParts = newStudentData.name.toLowerCase().split(' ').filter(Boolean);
        const email = `${nameParts[0] || 'student'}.${nameParts[1] ? nameParts[1].charAt(0) : ''}${timestamp.toString().slice(-4)}@email.com`;
        
        const newStudent: Omit<Student, 'id'> = {
            ...newStudentData,
            role: 'student',
            status: 'inactive',
            email: email,
            password: 'password123', // Default password - should be handled by Auth creation
            createdAt: serverTimestamp(),
        };

        try {
            // We use the CUI as the document ID to prevent duplicates
            const studentRef = doc(firestore, 'students', newStudentData.birthCertificate);
            await setDoc(studentRef, newStudent);
        } catch (e) {
            console.error("Error adding student: ", e);
            throw(e)
        }
    };

    const updateStudent = async (updatedStudentData: Partial<Student> & { id: string }) => {
        if (!firestore) return;
        try {
            const studentRef = doc(firestore, 'students', updatedStudentData.id);
            const { id, ...dataToUpdate } = updatedStudentData;
            await updateDoc(studentRef, dataToUpdate);
        } catch (e) {
            console.error("Error updating student: ", e);
            throw(e)
        }
    };

    const updateStudentStatus = async (studentId: string, status: 'active' | 'inactive') => {
        if (!firestore || !auth) return;
        
        const studentRef = doc(firestore, 'students', studentId);

        if (status === 'active') {
             try {
                const studentDoc = await getDoc(studentRef);
                if (studentDoc.exists()) {
                    const studentData = studentDoc.data() as Student;
                    if (!studentData.email || !studentData.password) {
                        throw new Error("El estudiante no tiene un correo electrónico o contraseña definidos.");
                    }
                    // Create user in Firebase Auth only if they don't exist
                    const userCredential = await createUserWithEmailAndPassword(auth, studentData.email, studentData.password);
                    const authUser = userCredential.user;

                    // Update the student document in Firestore with the new UID from Auth and set status to active
                    // This creates a new document with the UID as ID, and we can remove the old one.
                    const newStudentRef = doc(firestore, 'students', authUser.uid);
                    await setDoc(newStudentRef, { ...studentData, status: 'active', id: authUser.uid });
                    
                    // We might want to delete the old document that used CUI as ID, but for now we'll leave it to avoid data loss.
                    // Or ideally, update the ID, but Firestore doesn't allow that.
                    // The best approach is to create with CUI, then on activation, create new doc with UID and delete old one.
                    // For now, we will just update the status on the existing document.
                    await updateDoc(studentRef, { status: 'active' });

                }
             } catch (error: any) {
                if (error.code === 'auth/email-already-in-use') {
                    // If user already exists in Auth, just activate them in Firestore
                    await updateDoc(studentRef, { status: 'active' });
                } else {
                    console.error("Error creating student in auth:", error);
                    throw error;
                }
             }
        } else {
            // For deactivation, we just update the Firestore status. 
            // The user remains in Firebase Auth but can be disabled there if needed.
            await updateDoc(studentRef, { status: 'inactive' });
        }
    }

    const isLoading = loading || isUserLoading;

    return (
        <StudentsContext.Provider value={{ students, addStudent, updateStudent, updateStudentStatus, loading: isLoading, error }}>
            {children}
        </StudentsContext.Provider>
    );
};
