
'use client';

import React, { createContext, useState, ReactNode, useContext } from 'react';
import { mockCalendarEvents, CalendarEvent } from '@/lib/mock-data';
import { NotificationsContext } from './NotificationsContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CalendarContextType {
    events: CalendarEvent[];
    addEvent: (newEvent: Omit<CalendarEvent, 'id'>, senderId: string) => void;
    updateEvent: (updatedEvent: CalendarEvent) => void;
    deleteEvent: (eventId: string) => void;
}

export const CalendarContext = createContext<CalendarContextType>({
    events: [],
    addEvent: () => {},
    updateEvent: () => {},
    deleteEvent: () => {},
});

export const CalendarProvider = ({ children }: { children: ReactNode }) => {
    const [events, setEvents] = useState<CalendarEvent[]>(mockCalendarEvents);
    const { addNotification } = useContext(NotificationsContext);

    const addEvent = (newEventData: Omit<CalendarEvent, 'id'>, senderId: string) => {
        const newEvent: CalendarEvent = {
            ...newEventData,
            id: `E${Date.now()}`,
        };
        setEvents(prev => [...prev, newEvent].sort((a, b) => a.date.getTime() - b.date.getTime()));

        // Automatically create a notification
        addNotification({
            title: `Nuevo Evento: ${newEvent.title}`,
            description: `Se ha agregado un nuevo evento para el ${format(newEvent.date, "PPP", { locale: es })}.`,
            senderId: senderId,
            recipient: {
                type: 'all',
                id: 'all',
            },
            date: `enviado ${format(new Date(), "PPP 'a las' p", { locale: es })}`,
        });
    };

    const updateEvent = (updatedEvent: CalendarEvent) => {
        setEvents(prev => prev.map(e => (e.id === updatedEvent.id ? updatedEvent : e)).sort((a, b) => a.date.getTime() - b.date.getTime()));
    }

    const deleteEvent = (eventId: string) => {
        setEvents(prev => prev.filter(e => e.id !== eventId));
    }

    return (
        <CalendarContext.Provider value={{ events, addEvent, updateEvent, deleteEvent }}>
            {children}
        </CalendarContext.Provider>
    );
};
