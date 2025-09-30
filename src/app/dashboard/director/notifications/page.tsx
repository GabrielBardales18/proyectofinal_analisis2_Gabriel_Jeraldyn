
'use client';

import { useContext, useState } from 'react';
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
import { mockCourses, mockTeachers } from '@/lib/mock-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NotificationsContext } from '@/context/NotificationsContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';

const currentDirectorId = 'D1';

export default function DirectorNotificationsPage() {
  const { notifications, addNotification } = useContext(NotificationsContext);
  const [recipientType, setRecipientType] = useState<'all' | 'course' | 'teacher'>('all');
  const [recipientId, setRecipientId] = useState('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !recipientId) {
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
        senderId: currentDirectorId,
        recipient: {
          type: recipientType,
          id: recipientId,
        },
        date: `enviado ${format(new Date(), "PPP 'a las' p", { locale: es })}`,
      });

      setTitle('');
      setDescription('');
      setRecipientType('all');
      setRecipientId('all');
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

  const handleRecipientTypeChange = (type: 'all' | 'course' | 'teacher') => {
      setRecipientType(type);
      setRecipientId(type === 'all' ? 'all' : '');
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Historial de Notificaciones</CardTitle>
          <CardDescription>
            Revisa todos los mensajes que se han enviado a los estudiantes y padres.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {notifications.map((notification) => (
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

      <Card className="lg:col-span-2 h-fit">
        <CardHeader>
          <CardTitle>Enviar Notificación</CardTitle>
          <CardDescription>
            Transmitir un mensaje a estudiantes, padres o profesores.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="space-y-2">
              <Label>Destinatario</Label>
              <RadioGroup value={recipientType} onValueChange={handleRecipientTypeChange} className="flex space-x-4">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="all" />
                    <Label htmlFor="all" className="font-normal">Todos</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="course" id="course" />
                    <Label htmlFor="course" className="font-normal">Curso</Label>
                </div>
                 <div className="flex items-center space-x-2">
                    <RadioGroupItem value="teacher" id="teacher" />
                    <Label htmlFor="teacher" className="font-normal">Profesor</Label>
                </div>
              </RadioGroup>
            </div>
            
            {recipientType === 'course' && (
                <div className="space-y-2">
                <Label htmlFor="course-select">Curso</Label>
                <Select value={recipientId} onValueChange={setRecipientId}>
                    <SelectTrigger id="course-select">
                        <SelectValue placeholder="Seleccione un curso" />
                    </SelectTrigger>
                    <SelectContent>
                        {mockCourses.map(course => (
                            <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                </div>
            )}

            {recipientType === 'teacher' && (
                <div className="space-y-2">
                <Label htmlFor="teacher-select">Profesor</Label>
                <Select value={recipientId} onValueChange={setRecipientId}>
                    <SelectTrigger id="teacher-select">
                        <SelectValue placeholder="Seleccione un profesor" />
                    </SelectTrigger>
                    <SelectContent>
                        {mockTeachers.map(teacher => (
                            <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input id="title" placeholder="Ej: Calificaciones publicadas" value={title} onChange={(e) => setTitle(e.target.value)} required />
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
