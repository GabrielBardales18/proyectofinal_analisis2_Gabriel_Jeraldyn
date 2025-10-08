
'use client';

import { useContext, useMemo } from 'react';
import { Bell } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { NotificationsContext } from '@/context/NotificationsContext';
import { GradesContext } from '@/context/GradesContext';
import { useUser } from '@/firebase';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function StudentNotificationsPage() {
  const { notifications } = useContext(NotificationsContext);
  const { grades } = useContext(GradesContext);
  const { user } = useUser();

  // Filter notifications: show 'all' notifications and those for courses the student is in.
  const relevantNotifications = useMemo(() => {
    if (!user) return [];
    
    return notifications.filter(n => {
        if (n.recipient.type === 'all') return true;
        if (n.recipient.type === 'course') {
          const studentCourses = grades.filter(g => g.studentId === user.uid).map(g => g.courseId);
          return studentCourses.includes(n.recipient.id);
        }
        return false;
    });
  }, [notifications, grades, user]);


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
                    {`enviado ${format(new Date(notification.date), "PPP 'a las' p", { locale: es })}`}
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

    