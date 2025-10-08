
'use client'

import React, { createContext, ReactNode, useContext } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  query,
  where,
  getDocs,
  doc,
} from 'firebase/firestore';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser } from '@/firebase';
import { DailyAttendance } from '@/lib/mock-data';

interface AttendanceContextType {
    dailyAttendances: WithId<DailyAttendance>[];
    saveAttendance: (newAttendance: DailyAttendance) => void;
    loading: boolean;
    error: Error | null;
}

export const AttendanceContext = createContext<AttendanceContextType>({
    dailyAttendances: [],
    saveAttendance: () => {},
    loading: true,
    error: null,
});

export const AttendanceProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();

    const attendanceCollection = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      // In a real app with roles, you might filter this query.
      // For now, admins/directors fetch all. Teachers might fetch for their courses.
      return collection(firestore, 'attendance');
    }, [firestore, user]);
    
    const { data: attendanceData, isLoading: loading, error } = useCollection<DailyAttendance>(attendanceCollection);

    const dailyAttendances = attendanceData || [];

    const saveAttendance = async (newAttendance: DailyAttendance) => {
        if (!firestore) return;
        const collectionRef = collection(firestore, 'attendance');
        try {
            const q = query(
                collectionRef,
                where('courseId', '==', newAttendance.courseId),
                where('date', '==', newAttendance.date)
            );

            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                // Update existing record
                const docRef = querySnapshot.docs[0].ref;
                await updateDoc(docRef, newAttendance);
            } else {
                // Add new record
                await addDoc(collectionRef, newAttendance);
            }
        } catch (e) {
            console.error("Error saving attendance: ", e);
            throw e;
        }
    };

    const isLoading = loading || isUserLoading;

    return (
        <AttendanceContext.Provider value={{ dailyAttendances, saveAttendance, loading: isLoading, error }}>
            {children}
        </AttendanceContext.Provider>
    );
};
