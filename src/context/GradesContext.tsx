
'use client'

import React, { createContext, useState, ReactNode } from 'react';
import { mockGrades, Grade } from '@/lib/mock-data';

interface GradesContextType {
    grades: Grade[];
    updateGrade: (updatedGrade: Grade) => void;
}

export const GradesContext = createContext<GradesContextType>({
    grades: [],
    updateGrade: () => {},
});

export const GradesProvider = ({ children }: { children: ReactNode }) => {
    const [grades, setGrades] = useState<Grade[]>(mockGrades);

    const updateGrade = (updatedGrade: Grade) => {
        setGrades(prevGrades =>
            prevGrades.map(g =>
                g.studentId === updatedGrade.studentId && g.courseId === updatedGrade.courseId
                    ? updatedGrade
                    : g
            )
        );
    };

    return (
        <GradesContext.Provider value={{ grades, updateGrade }}>
            {children}
        </GradesContext.Provider>
    );
};

    