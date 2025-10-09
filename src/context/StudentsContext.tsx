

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
        dateOfBirth: student.dateOfBirth && (student.dateOfBirth as any).toDate ? (student.dateOfBirth as any).toDate() : student.dateOfBirth,
    }));

    const addStudent = async (newStudentData: NewStudentData) => {
        if (!firestore) {
            throw new Error("Firestore is not initialized.");
        }
        
        const timestamp = Date.now();
        const nameParts = newStudentData.name.toLowerCase().split(' ').filter(Boolean);
        const email = `${nameParts[0] || 'student'}.${nameParts[1] ? nameParts[1].charAt(0) : ''}${timestamp.toString().slice(-4)}@email.com`;
        
        const newStudentDocRef = doc(collection(firestore, 'students'));
        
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
            await setDoc(newStudentDocRef, { ...newStudent, id: newStudentDocRef.id });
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
        
        const studentRef = doc(firestore, 'students', studentId);

        if (status === 'active') {
             try {
                const studentDoc = await getDoc(studentRef);
                if (!studentDoc.exists()) {
                    throw new Error("No se encontró al estudiante para activar.");
                }

                const studentData = studentDoc.data() as Student;
                if (!studentData.email || !studentData.password) {
                    throw new Error("El estudiante no tiene un correo electrónico o contraseña definidos.");
                }

                // Check if user already exists in auth
                let authUser;
                try {
                    const userCredential = await createUserWithEmailAndPassword(auth, studentData.email, studentData.password);
                    authUser = userCredential.user;
                } catch (error: any) {
                    if (error.code === 'auth/email-already-in-use') {
                        // This might happen if a previous activation failed. We can try to proceed.
                        console.warn("User with this email already exists in Firebase Auth. The student may have been partially activated before. Proceeding with Firestore update.");
                        // We need to find the user to get the UID. This is tricky without signing them in.
                        // For this flow, we'll stop and ask for manual intervention or a different approach.
                        throw new Error("Este correo ya está en uso en el sistema de autenticación. Es posible que el estudiante ya esté activo o requiera una revisión manual.");
                    }
                    throw error; // Re-throw other auth errors
                }

                // Delete the old doc (with the auto-generated ID)
                await deleteDoc(studentRef);
                
                const finalStudentData: any = { 
                    ...studentData, 
                    status: 'active', 
                    id: authUser.uid // CRITICAL: Use the auth UID as the ID field
                };
                
                if (finalStudentData.dateOfBirth && !(finalStudentData.dateOfBirth instanceof Timestamp)) {
                    finalStudentData.dateOfBirth = Timestamp.fromDate(finalStudentData.dateOfBirth);
                }
                
                // Remove password before saving to Firestore
                delete finalStudentData.password;

                // Create a new document with the Auth UID as the ID
                const finalStudentRef = doc(firestore, 'students', authUser.uid);
                await setDoc(finalStudentRef, finalStudentData);
                

             } catch (error: any) {
                console.error("Error creating student in auth:", error);
                throw error;
             }
        } else {
            // For deactivation, we update the Firestore status. 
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
