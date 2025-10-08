
'use client'

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  addDoc,
} from 'firebase/firestore';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser } from '@/firebase';
import { Course } from '@/lib/mock-data';

interface CoursesContextType {
    courses: WithId<Course>[];
    addCourse: (newCourse: Omit<Course, 'id'>) => void;
    loading: boolean;
    error: Error | null;
}

export const CoursesContext = createContext<CoursesContextType>({
    courses: [],
    addCourse: () => {},
    loading: true,
    error: null,
});

export const CoursesProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    
    const coursesCollection = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'courses') : null, [firestore, user]);
    const { data: coursesData, isLoading: loading, error } = useCollection<Course>(
      coursesCollection,
      { enabled: !!user && !isUserLoading && !!coursesCollection }
    );

    const courses = coursesData || [];

    const addCourse = async (courseData: Omit<Course, 'id'>) => {
      if (!firestore) return;
      try {
        await addDoc(collection(firestore, 'courses'), courseData);
      } catch (e) {
        console.error("Error adding course: ", e);
      }
    };

    const isLoading = loading || isUserLoading;

    return (
        <CoursesContext.Provider value={{ courses, addCourse, loading: isLoading, error }}>
            {children}
        </CoursesContext.Provider>
    );
};
