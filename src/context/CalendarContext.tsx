
'use client';

import React, { createContext, useState, ReactNode } from 'react';
import { mockCalendarEvents, CalendarEvent } from '@/lib/mock-data';

interface CalendarContextType {
    events: CalendarEvent[];
    addEvent: (newEvent: Omit<CalendarEvent, 'id'>) => void;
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

    const addEvent = (newEventData: Omit<CalendarEvent, 'id'>) => {
        const newEvent: CalendarEvent = {
            ...newEventData,
            id: `E${Date.now()}`,
        };
        setEvents(prev => [...prev, newEvent].sort((a, b) => a.date.getTime() - b.date.getTime()));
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
