
'use client';

import { StudentsProvider } from '@/context/StudentsContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudentsProvider>{children}</StudentsProvider>;
}
