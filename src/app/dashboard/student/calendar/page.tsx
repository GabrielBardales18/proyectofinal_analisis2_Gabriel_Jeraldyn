
'use client';

import { useState, useContext } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Calendar } from "@/components/ui/calendar";
import { Briefcase, PartyPopper, FerrisWheel } from 'lucide-react';
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { CalendarContext } from "@/context/CalendarContext";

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

export default function StudentCalendarPage() {
  const { events } = useContext(CalendarContext);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const eventsOnSelectedDate = events.filter(
    event => format(event.date, 'yyyy-MM-dd') === (selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '')
  );

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const upcomingEvents = events
    .filter(event => event.date >= startOfToday)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Calendario escolar</CardTitle>
                <CardDescription>Consulta las fechas y eventos importantes del ciclo escolar.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="rounded-md border"
                    locale={es}
                    modifiers={{
                        event: events.map(e => e.date)
                    }}
                    modifiersStyles={{
                        event: { 
                            position: 'relative',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                         }
                    }}
                    components={{
                        DayContent: (dayProps) => {
                            const isEvent = events.some(e => format(e.date, 'yyyy-MM-dd') === format(dayProps.date, 'yyyy-MM-dd'));
                            return (
                                <div className="relative h-full w-full flex items-center justify-center">
                                    {dayProps.date.getDate()}
                                    {isEvent && <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />}
                                </div>
                            )
                        }
                    }}
                />
            </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <Card>
                <CardHeader>
                    <CardTitle>Próximas actividades</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-4">
                        {upcomingEvents.length > 0 ? (
                            upcomingEvents.map(event => (
                                <li key={event.id} className="flex items-start gap-4 p-3 rounded-lg border">
                                    <div className={cn("mt-1 rounded-full p-2", categoryColors[event.category])}>
                                        {categoryIcons[event.category]}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold">{event.title}</p>
                                        <p className="text-sm text-muted-foreground">{format(event.date, "PPP", { locale: es })}</p>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No hay eventos próximos.</p>
                        )}
                    </ul>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}

    