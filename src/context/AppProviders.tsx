
'use client';

import { ReactNode } from 'react';
import { StudentsProvider } from './StudentsContext';
import { GradesProvider } from './GradesContext';
import { AttendanceProvider } from './AttendanceContext';
import { NotificationsProvider } from './NotificationsContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StudentsProvider>
      <GradesProvider>
        <AttendanceProvider>
          <NotificationsProvider>
            {children}
          </NotificationsProvider>
        </AttendanceProvider>
      </GradesProvider>
    </StudentsProvider>
  );
}
