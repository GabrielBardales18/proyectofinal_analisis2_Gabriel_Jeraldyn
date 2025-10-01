
'use client';

import React, { createContext, useState, ReactNode } from 'react';
import { mockConversations, Conversation, Message } from '@/lib/mock-data';

interface ConversationsContextType {
    conversations: Conversation[];
    handleSendMessage: (text: string, conversationId: string, senderId: string) => void;
    handleStartNewConversation: (recipientId: string, text: string, senderId: string) => string | undefined;
}

export const ConversationsContext = createContext<ConversationsContextType>({
    conversations: [],
    handleSendMessage: () => {},
    handleStartNewConversation: () => undefined,
});

export const ConversationsProvider = ({ children }: { children: ReactNode }) => {
    const [conversations, setConversations] = useState<Conversation[]>(mockConversations);

    const handleSendMessage = (text: string, conversationId: string, senderId: string) => {
        if (!text.trim()) return;

        const newMessage: Message = {
            id: `MSG${Date.now()}`,
            senderId: senderId,
            text,
            timestamp: 'ahora',
        };

        setConversations(prev => 
            prev.map(c => 
                c.id === conversationId 
                    ? { ...c, messages: [...c.messages, newMessage] } 
                    : c
            )
        );
    };

    const handleStartNewConversation = (recipientId: string, text: string, senderId: string): string | undefined => {
        if(!recipientId || !text.trim()) return undefined;

        const existingConversation = conversations.find(c => 
            c.participants.includes(recipientId) && c.participants.includes(senderId)
        );

        if (existingConversation) {
            handleSendMessage(text, existingConversation.id, senderId);
            return existingConversation.id;
        }

        const newConversation: Conversation = {
            id: `CONV${Date.now()}`,
            participants: [senderId, recipientId],
            messages: [
                {
                    id: `MSG${Date.now()}`,
                    senderId: senderId,
                    text,
                    timestamp: 'ahora',
                },
            ],
        };

        setConversations(prev => [...prev, newConversation]);
        return newConversation.id;
    }


    return (
        <ConversationsContext.Provider value={{ conversations, handleSendMessage, handleStartNewConversation }}>
            {children}
        </ConversationsContext.Provider>
    );
};
