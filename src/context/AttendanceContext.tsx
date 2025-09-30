
'use client'

import React, { createContext, useState, ReactNode } from 'react';
import { mockAttendance, DailyAttendance } from '@/lib/mock-data';

interface AttendanceContextType {
    dailyAttendances: DailyAttendance[];
    saveAttendance: (newAttendance: DailyAttendance) => void;
}

export const AttendanceContext = createContext<AttendanceContextType>({
    dailyAttendances: [],
    saveAttendance: () => {},
});

export const AttendanceProvider = ({ children }: { children: ReactNode }) => {
    const [dailyAttendances, setDailyAttendances] = useState<DailyAttendance[]>(mockAttendance);

    const saveAttendance = (newAttendance: DailyAttendance) => {
        setDailyAttendances(prev => {
            const existingIndex = prev.findIndex(
                att => att.courseId === newAttendance.courseId && att.date === newAttendance.date
            );

            if (existingIndex !== -1) {
                // Update existing record
                const updatedAttendances = [...prev];
                updatedAttendances[existingIndex] = newAttendance;
                return updatedAttendances;
            } else {
                // Add new record
                return [...prev, newAttendance];
            }
        });
    };

    return (
        <AttendanceContext.Provider value={{ dailyAttendances, saveAttendance }}>
            {children}
        </AttendanceContext.Provider>
    );
};
