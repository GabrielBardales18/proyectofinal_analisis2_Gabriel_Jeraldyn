

'use client';

import { useMemo, useContext, useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { gradeCourseAssignments, teacherGradeAssignments } from '@/lib/mock-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NotificationsContext } from '@/context/NotificationsContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore } from '@/firebase';
import { UsersContext } from '@/context/UsersContext';
import { CoursesContext } from '@/context/CoursesContext';
import { collection, getDocs, query, or, where } from 'firebase/firestore';

export default function NotificationsPage() {
    const { addNotification } = useContext(NotificationsContext);
    const { users } = useContext(UsersContext);
    const { courses } = useContext(CoursesContext);
    const { user } = useUser();
    const firestore = useFirestore();
    const [relevantNotifications, setRelevantNotifications] = useState<any[]>([]);
    
    const [courseId, setCourseId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const { toast } = useToast();

    const teacherCourses = useMemo(() => {
        if (!user) return [];
        const teacherId = user.uid as keyof typeof teacherGradeAssignments;
        const assignedGrades = teacherGradeAssignments[teacherId] || [];
        const courseIds = new Set<string>();
        assignedGrades.forEach(grade => {
            const coursesForGrade = gradeCourseAssignments[grade] || [];
            coursesForGrade.forEach(courseId => courseIds.add(courseId));
        });
        return courses.filter(course => courseIds.has(course.id));
    }, [user, courses]);

    useEffect(() => {
      const fetchNotifications = async () => {
        if (!user || !firestore) return;
        const teacherCourseIds = teacherCourses.map(c => c.id);
        const notificationsRef = collection(firestore, 'notifications');
        
        const q = query(notificationsRef, 
          or(
            where('recipient.type', '==', 'all'),
            where('recipient.id', '==', user.uid),
            ...(teacherCourseIds.length > 0 ? [where('recipient.id', 'in', teacherCourseIds)] : [])
          )
        );

        const querySnapshot = await getDocs(q);
        const fetched: any[] = [];
        querySnapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() });
        });
        setRelevantNotifications(fetched.sort((a,b) => b.createdAt.toDate() - a.createdAt.toDate()));
      }

      fetchNotifications();
    }, [user, firestore, teacherCourses, addNotification]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description || !courseId || !user) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Por favor, complete todos los campos.',
            });
            return;
        }

        try {
            addNotification({
                title,
                description,
                senderId: user.uid,
                recipient: { type: 'course', id: courseId },
                date: new Date().toISOString(),
            });

            setTitle('');
            setDescription('');
            setCourseId('');
            toast({
                title: 'Éxito',
                description: '¡Notificación enviada exitosamente!',
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'No se pudo enviar la notificación.',
            });
        }
    };
    
    const getSenderRole = (senderId: string) => {
        const user = users.find(u => u.id === senderId);
        return user?.role;
    }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Historial de Notificaciones</CardTitle>
          <CardDescription>
            Revisa los mensajes que has enviado y los anuncios del director.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {relevantNotifications.map((notification) => {
              const senderRole = getSenderRole(notification.senderId);
              return (
              <li key={notification.id} className="flex items-start gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
                <div className={cn(
                    "mt-1 rounded-full p-2 text-primary-foreground",
                    senderRole === 'director' ? 'bg-secondary text-secondary-foreground' : 'bg-primary'
                )}>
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
            )})}
          </ul>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 h-fit">
        <CardHeader>
          <CardTitle>Enviar Notificación</CardTitle>
          <CardDescription>
            Transmitir un mensaje a todos los estudiantes y padres de un curso.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                  <Label htmlFor="course">Curso</Label>
                  <Select value={courseId} onValueChange={setCourseId}>
                      <SelectTrigger id="course">
                          <SelectValue placeholder="Seleccione un curso" />
                      </SelectTrigger>
                      <SelectContent>
                          {teacherCourses.map(course => (
                              <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input id="title" placeholder="Ej: Recordatorio de Examen" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Mensaje</Label>
              <Textarea
                id="message"
                placeholder="Escribe tu mensaje aquí."
                className="min-h-[120px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              <Bell className="mr-2 h-4 w-4" />
              Enviar Notificación
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
