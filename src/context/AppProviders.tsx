
'use client';

import { ReactNode } from 'react';
import { StudentsProvider } from './StudentsContext';
import { GradesProvider } from './GradesContext';
import { AttendanceProvider } from './AttendanceContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StudentsProvider>
      <GradesProvider>
        <AttendanceProvider>
          {children}
        </AttendanceProvider>
      </GradesProvider>
    </StudentsProvider>
  );
}
