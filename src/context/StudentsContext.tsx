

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
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser, useAuth } from '@/firebase';
import { Student } from '@/lib/mock-data';

type NewStudentData = Omit<Student, 'id' | 'status' | 'email' | 'password' | 'role'>;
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

    const students: WithId<Student>[] = (studentsData || []).map(student => ({
        ...student,
        dateOfBirth: (student.dateOfBirth as any)?.toDate ? (student.dateOfBirth as any).toDate() : student.dateOfBirth,
    }));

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
            role: 'estudiante',
            status: 'inactive',
            email: email,
            password: 'password123', // Default password
            createdAt: serverTimestamp(),
            dateOfBirth: newStudentData.dateOfBirth ? Timestamp.fromDate(newStudentData.dateOfBirth) as any : undefined,
        };

        try {
            // We use the CUI as the temporary document ID to prevent duplicates
            const studentRef = doc(firestore, 'students', newStudentData.birthCertificate);
            const docSnap = await getDoc(studentRef);
            if(docSnap.exists()) {
                // If a student with this CUI but inactive exists, just update it.
                 await updateDoc(studentRef, newStudent);
            } else {
                 await setDoc(studentRef, newStudent);
            }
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

            const updatePayload: any = { ...dataToUpdate };
            if (dataToUpdate.dateOfBirth && !(dataToUpdate.dateOfBirth instanceof Timestamp)) {
                updatePayload.dateOfBirth = Timestamp.fromDate(dataToUpdate.dateOfBirth);
            }

            await updateDoc(studentRef, updatePayload);
        } catch (e) {
            console.error("Error updating student: ", e);
            throw(e)
        }
    };

    const updateStudentStatus = async (studentId: string, status: 'active' | 'inactive') => {
        if (!firestore || !auth) return;
        
        // The studentId here is likely the CUI, which is the temporary ID
        const tempStudentRef = doc(firestore, 'students', studentId);

        if (status === 'active') {
             try {
                const studentDoc = await getDoc(tempStudentRef);
                if (!studentDoc.exists()) {
                    throw new Error("No se encontró al estudiante para activar.");
                }

                const studentData = studentDoc.data() as Student;
                if (!studentData.email || !studentData.password) {
                    throw new Error("El estudiante no tiene un correo electrónico o contraseña definidos.");
                }

                const userCredential = await createUserWithEmailAndPassword(auth, studentData.email, studentData.password);
                const authUser = userCredential.user;
                
                const finalStudentData: any = { ...studentData, status: 'active', id: authUser.uid };
                
                // The date is already a Firestore Timestamp, no need to convert it again.
                // This was the source of the error.
                if (finalStudentData.dateOfBirth && !(finalStudentData.dateOfBirth instanceof Date)) {
                    // It should already be a timestamp, but as a safeguard we check.
                    // No conversion needed if it's already a timestamp.
                }

                // Create a new document with the Auth UID as the ID
                const finalStudentRef = doc(firestore, 'students', authUser.uid);
                await setDoc(finalStudentRef, finalStudentData);
                
                // Delete the temporary document that used the CUI as its ID
                await deleteDoc(tempStudentRef);

             } catch (error: any) {
                if (error.code === 'auth/email-already-in-use') {
                    // This case is complex. It means an auth account exists but the Firestore doc might be the temporary one.
                    // A robust solution would involve finding the user by email and linking, but for now we'll just update the status
                    // on the existing doc, assuming it might get fixed on a later attempt.
                    console.warn("User already exists in Auth. Trying to activate in Firestore anyway.");
                    await updateDoc(tempStudentRef, { status: 'active' });
                } else {
                    console.error("Error creating student in auth:", error);
                    throw error;
                }
             }
        } else {
            // For deactivation, we just update the Firestore status. 
            // The user remains in Firebase Auth but can be disabled there if needed.
            // This might target a document with the CUI or the UID, so we try to be safe.
            const studentRef = doc(firestore, 'students', studentId);
            await updateDoc(studentRef, { status: 'inactive' }).catch(async () => {
                // If it fails, it might be the temporary doc. This is not ideal but a fallback.
                await updateDoc(tempStudentRef, { status: 'inactive' });
            });
        }
    }

    const isLoading = loading || isUserLoading;

    return (
        <StudentsContext.Provider value={{ students, addStudent, updateStudent, updateStudentStatus, loading: isLoading, error }}>
            {children}
        </StudentsContext.Provider>
    );
};
