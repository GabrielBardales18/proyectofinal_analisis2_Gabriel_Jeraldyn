
'use client';

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Briefcase, PartyPopper, FerrisWheel } from 'lucide-react';
import { mockCalendarEvents, CalendarEvent } from "@/lib/mock-data";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

const categoryIcons = {
  reunion: <Briefcase className="h-5 w-5" />,
  academico: <FerrisWheel className="h-5 w-5" />,
  feriado: <PartyPopper className="h-5 w-5" />,
  actividad: <FerrisWheel className="h-5 w-5" />,
};

const categoryColors = {
  reunion: 'bg-blue-100 text-blue-800',
  academico: 'bg-purple-100 text-purple-800',
  feriado: 'bg-green-100 text-green-800',
  actividad: 'bg-yellow-100 text-yellow-800',
};

export default function TeacherCalendarPage() {
  const [events] = useState<CalendarEvent[]>(mockCalendarEvents);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const eventsOnSelectedDate = events.filter(
    event => format(event.date, 'yyyy-MM-dd') === (selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '')
  );

  return (
    <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Calendario Escolar</CardTitle>
                    <CardDescription>Consulta las fechas y eventos importantes del ciclo escolar.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        className="rounded-md border w-full"
                        locale={es}
                        modifiers={{
                            event: events.map(e => e.date)
                        }}
                        modifiersStyles={{
                            event: { 
                                border: '2px solid hsl(var(--primary))',
                                borderRadius: '50%',
                             }
                        }}
                    />
                </CardContent>
            </Card>
        </div>
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>Eventos para {selectedDate ? format(selectedDate, 'PPP', { locale: es }) : '...'}</CardTitle>
                </CardHeader>
                <CardContent>
                     <ul className="space-y-4">
                        {eventsOnSelectedDate.length > 0 ? (
                            eventsOnSelectedDate.map(event => (
                                <li key={event.id} className="flex items-start gap-4 p-3 rounded-lg border">
                                    <div className={cn("mt-1 rounded-full p-2", categoryColors[event.category])}>
                                        {categoryIcons[event.category]}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold">{event.title}</p>
                                        {event.description && <p className="text-sm text-muted-foreground">{event.description}</p>}
                                    </div>
                                </li>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No hay eventos para esta fecha.</p>
                        )}
                    </ul>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
