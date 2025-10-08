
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
import { teacherGradeAssignments, gradeCourseAssignments } from '@/lib/mock-data';
import { CoursesContext } from './CoursesContext';
import { GradesContext } from './GradesContext';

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
    const { courses } = useContext(CoursesContext);
    const { grades } = useContext(GradesContext);

    // This query now filters attendance based on the user's role and associated courses/student ID.
    const attendanceQuery = useMemoFirebase(() => {
        if (!user || !firestore || isUserLoading) return null;

        const baseCollection = collection(firestore, 'attendance');
        
        // This is a simplified logic. In a real app, user role would be more robustly checked.
        const teacherId = user.uid as keyof typeof teacherGradeAssignments;
        const assignedGrades = teacherGradeAssignments[teacherId] || [];
        const courseIds = new Set<string>();
        assignedGrades.forEach(grade => {
            const coursesForGrade = gradeCourseAssignments[grade] || [];
            coursesForGrade.forEach(courseId => courseIds.add(courseId));
        });
        const teacherCourseIdList = Array.from(courseIds);

        // If the user is likely a teacher (has assigned courses), fetch attendance for those courses.
        if (teacherCourseIdList.length > 0) {
            return query(baseCollection, where('courseId', 'in', teacherCourseIdList));
        }
        
        // If the user is likely a student, fetch their own attendance records.
        // This is a broad assumption for the example.
        const studentCourseIds = grades.filter(g => g.studentId === user.uid).map(g => g.courseId);
        if(studentCourseIds.length > 0) {
             return query(baseCollection, where('courseId', 'in', studentCourseIds));
        }

        // Fallback for users like directors who might see all, or if no specific role matches.
        // This will rely on security rules allowing broad access for certain roles.
        return baseCollection;

    }, [firestore, user, isUserLoading, courses, grades]);
    
    const { data: attendanceData, isLoading: loading, error } = useCollection<DailyAttendance>(
      attendanceQuery,
      { enabled: !!user && !isUserLoading && !!attendanceQuery }
    );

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
