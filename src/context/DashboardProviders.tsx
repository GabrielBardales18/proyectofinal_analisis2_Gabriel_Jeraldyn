
'use client';

import { StudentsProvider } from './StudentsContext';
import { GradesProvider } from './GradesContext';
import { AttendanceProvider } from './AttendanceContext';

export function DashboardProviders({ children }: { children: React.ReactNode }) {
  return (
    <StudentsProvider>
      <GradesProvider>
        <AttendanceProvider>{children}</AttendanceProvider>
      </GradesProvider>
    </StudentsProvider>
  );
}
