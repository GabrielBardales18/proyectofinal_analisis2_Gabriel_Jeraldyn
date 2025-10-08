
'use client'

import React, { createContext, ReactNode } from 'react';
import { collection, doc, updateDoc, where, query, getDocs } from 'firebase/firestore';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser } from '@/firebase';
import { Grade } from '@/lib/mock-data';


interface GradesContextType {
    grades: WithId<Grade>[];
    updateGrade: (updatedGrade: WithId<Grade>) => void;
    loading: boolean;
    error: Error | null;
}

export const GradesContext = createContext<GradesContextType>({
    grades: [],
    updateGrade: () => {},
    loading: true,
    error: null,
});

export const GradesProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    
    const gradesCollection = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'grades') : null, [firestore, user]);
    const { data: gradesData, isLoading: loading, error } = useCollection<Grade>(
      gradesCollection,
      { enabled: !!user && !isUserLoading && !!gradesCollection }
    );

    const grades = gradesData || [];

    const updateGrade = async (updatedGrade: WithId<Grade>) => {
        if (!firestore) return;
        const collectionRef = collection(firestore, 'grades');
        try {
            // Because we don't know the document ID directly from the Grade object structure,
            // we have to query for it first based on studentId and courseId.
            // This assumes a single grade document per student-course pair.
            const q = query(
                collectionRef,
                where('studentId', '==', updatedGrade.studentId),
                where('courseId', '==', updatedGrade.courseId)
            );
            
            const querySnapshot = await getDocs(q);
            
            if (querySnapshot.empty) {
                console.error(`No grade document found for student ${updatedGrade.studentId} in course ${updatedGrade.courseId}`);
                throw new Error("Grade document not found to update.");
            }
            
            // Assuming only one document will match
            const gradeDocRef = querySnapshot.docs[0].ref;
            const { id, ...dataToUpdate } = updatedGrade; // Exclude client-side ID from Firestore data
            await updateDoc(gradeDocRef, dataToUpdate);

        } catch (e) {
            console.error("Error updating grade: ", e);
            // Optionally, re-throw or handle the error in the UI
            throw e;
        }
    };

    const isLoading = loading || isUserLoading;

    return (
        <GradesContext.Provider value={{ grades, updateGrade, loading: isLoading, error }}>
            {children}
        </GradesContext.Provider>
    );
};
