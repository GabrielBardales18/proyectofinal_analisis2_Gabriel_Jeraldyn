
'use client'

import React, { createContext, ReactNode, useEffect } from 'react';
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
    
    const studentsCollection = useMemoFirebase(() => user ? collection(firestore, 'students') : null, [firestore, user]);
    const { data: studentsData, isLoading: loading, error } = useCollection<Student>(studentsCollection);

    useEffect(() => {
        const createAdminUser = async () => {
            if (!firestore || !auth) return;

            const adminEmail = "rox17jacome@gmail.com";
            const adminPassword = "221234";
            const adminName = "admin";

            try {
                // This is a simplified check. A more robust system would use a server-side flag.
                // We attempt to create the user. If it fails because the email is already in use, we assume the admin exists.
                const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
                const adminUser = userCredential.user;

                // If creation is successful, create the Firestore document.
                const adminDocRef = doc(firestore, "users", adminUser.uid);
                await setDoc(adminDocRef, {
                    name: adminName,
                    email: adminEmail,
                    role: "admin",
                    status: "active",
                    createdAt: serverTimestamp(),
                });
                console.log("Admin user created successfully.");

            } catch (error: any) {
                if (error.code === 'auth/email-already-in-use') {
                    console.log("Admin user already exists.");
                } else {
                    console.error("Error creating admin user:", error);
                }
            }
        };

        createAdminUser();
    }, [firestore, auth]);
    

    const students = studentsData || [];

    const addStudent = async (newStudentData: NewStudentData) => {
        if (!newStudentData.birthCertificate) {
            throw new Error("El CUI es obligatorio para crear un nuevo estudiante.");
        }
        const timestamp = Date.now();
        const nameParts = newStudentData.name.toLowerCase().split(' ').filter(Boolean);
        const email = `${nameParts[0] || 'student'}.${nameParts[1] ? nameParts[1].charAt(0) : ''}${timestamp.toString().slice(-4)}@email.com`;
        
        const newStudent: Omit<Student, 'id'> = {
            ...newStudentData,
            status: 'inactive',
            email: email,
            password: 'password123', // Default password - should be handled by Auth creation
            createdAt: serverTimestamp(),
        };

        if (!studentsCollection) return;

        try {
            await addDoc(studentsCollection, newStudent);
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
        if (!firestore) return;
        try {
            const studentRef = doc(firestore, 'students', studentId);
            await updateDoc(studentRef, { status });
        } catch (e) {
            console.error("Error updating student status: ", e);
            throw(e)
        }
    }

    return (
        <StudentsContext.Provider value={{ students, addStudent, updateStudent, updateStudentStatus, loading: loading || isUserLoading, error }}>
            {children}
        </StudentsContext.Provider>
    );
};
