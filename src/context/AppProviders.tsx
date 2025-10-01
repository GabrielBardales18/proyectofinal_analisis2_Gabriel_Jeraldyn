
'use client';

import { ReactNode } from 'react';
import { StudentsProvider } from './StudentsContext';
import { GradesProvider } from './GradesContext';
import { AttendanceProvider } from './AttendanceContext';
import { NotificationsProvider } from './NotificationsContext';
import { CalendarProvider } from './CalendarContext';
import { UsersProvider } from './UsersContext';
import { ConversationsProvider } from './ConversationsContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <UsersProvider>
      <StudentsProvider>
        <GradesProvider>
          <AttendanceProvider>
            <NotificationsProvider>
              <CalendarProvider>
                <ConversationsProvider>
                  {children}
                </ConversationsProvider>
              </CalendarProvider>
            </NotificationsProvider>
          </AttendanceProvider>
        </GradesProvider>
      </StudentsProvider>
    </UsersProvider>
  );
}
