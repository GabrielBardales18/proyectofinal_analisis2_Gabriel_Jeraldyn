
'use client';

import { useContext } from 'react';
import { Bell } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { NotificationsContext } from '@/context/NotificationsContext';
import { mockGrades, mockStudents } from '@/lib/mock-data';

const currentStudentId = '1111222220101';

export default function StudentNotificationsPage() {
  const { notifications } = useContext(NotificationsContext);
  const student = mockStudents.find(s => s.id === currentStudentId);

  // Filter notifications: show 'all' notifications and those for courses the student is in.
  const relevantNotifications = notifications.filter(n => {
      if (n.recipient.type === 'all') return true;
      if (n.recipient.type === 'course') {
        const studentCourses = mockGrades.filter(g => g.studentId === currentStudentId).map(g => g.courseId);
        return studentCourses.includes(n.recipient.id);
      }
      return false;
  });


  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Notificaciones</CardTitle>
          <CardDescription>
            Revisa todas las actualizaciones y mensajes de la escuela.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {relevantNotifications.map((notification) => (
              <li key={notification.id} className="flex items-start gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
                <div className="mt-1 rounded-full bg-primary p-2 text-primary-foreground">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{notification.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {notification.description}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {notification.date}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
