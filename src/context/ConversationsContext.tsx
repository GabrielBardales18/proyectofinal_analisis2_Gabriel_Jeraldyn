
'use client';

import React, { createContext, ReactNode } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  getDocs,
  arrayUnion,
  serverTimestamp,
  Timestamp,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { useFirestore, useCollection, WithId, useMemoFirebase, useUser } from '@/firebase';
import { Conversation, Message } from '@/lib/mock-data';

// Type for a message object stored in Firestore
type FirestoreMessage = Omit<Message, 'id' | 'timestamp'> & {
    timestamp: any; // Will be a Firestore Timestamp
};

// Type used in the UI
type UIMessage = Omit<Message, 'timestamp'> & {
    timestamp: string; // Formatted string
    serverTimestamp: Timestamp | null;
};

type UIConversation = Omit<Conversation, 'messages'> & {
    messages: UIMessage[];
};

interface ConversationsContextType {
    conversations: WithId<UIConversation>[];
    handleSendMessage: (text: string, conversationId: string, senderId: string) => void;
    handleStartNewConversation: (recipientId: string, text: string, senderId: string) => Promise<string | undefined>;
    deleteConversation: (conversationId: string) => void;
    loading: boolean;
    error: Error | null;
}

export const ConversationsContext = createContext<ConversationsContextType>({
    conversations: [],
    handleSendMessage: () => {},
    handleStartNewConversation: async () => undefined,
    deleteConversation: () => {},
    loading: true,
    error: null,
});

function formatTimestamp(timestamp: any): string {
    if (!timestamp?.toDate) return 'ahora';
    const date = timestamp.toDate();
    const diff = (new Date().getTime() - date.getTime()) / 1000; // difference in seconds
    if (diff < 60) return 'ahora';
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
}


export const ConversationsProvider = ({ children }: { children: ReactNode }) => {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    
    // Correctly query for conversations where the current user is a participant.
    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'conversations'), where('participants', 'array-contains', user.uid));
    }, [firestore, user]);

    const { data: conversationsData, isLoading: loading, error } = useCollection<Conversation>(
      conversationsQuery,
      { enabled: !!user && !isUserLoading && !!conversationsQuery } // Ensure query runs only when ready
    );

    const conversations: WithId<UIConversation>[] = (conversationsData || []).map(conv => ({
        ...conv,
        messages: (conv.messages || []).map(msg => ({
            ...msg,
            timestamp: formatTimestamp(msg.timestamp),
            serverTimestamp: msg.timestamp instanceof Timestamp ? msg.timestamp : null
        })).sort((a,b) => {
            const timeA = a.serverTimestamp?.toMillis() || 0;
            const timeB = b.serverTimestamp?.toMillis() || 0;
            return timeA - timeB;
        })
    }));
    
    const handleSendMessage = async (text: string, conversationId: string, senderId: string) => {
        if (!firestore || !text.trim()) return;

        const conversationRef = doc(firestore, 'conversations', conversationId);

        const newMessage: FirestoreMessage = {
            senderId,
            text,
            timestamp: serverTimestamp(),
        };

        try {
            await updateDoc(conversationRef, {
                messages: arrayUnion(newMessage)
            });
        } catch(e) {
            console.error("Error sending message: ", e);
        }
    };

    const handleStartNewConversation = async (recipientId: string, text: string, senderId: string): Promise<string | undefined> => {
        if(!firestore || !recipientId || !text.trim()) return undefined;
    
        const conversationsRef = collection(firestore, 'conversations');
        // Firestore queries for array equality require the exact same order.
        // So we must query for both possible participant orders.
        const q1 = query(conversationsRef, where('participants', '==', [senderId, recipientId]));
        const q2 = query(conversationsRef, where('participants', '==', [recipientId, senderId]));
    
        try {
            const [querySnapshot1, querySnapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);
            const existingConversationDoc = querySnapshot1.docs[0] || querySnapshot2.docs[0];
    
            // If a conversation already exists, just send the message.
            if (existingConversationDoc) {
                await handleSendMessage(text, existingConversationDoc.id, senderId);
                return existingConversationDoc.id;
            }
    
            // If no conversation exists, create a new one.
            const newMessage: FirestoreMessage = {
                senderId,
                text,
                timestamp: serverTimestamp(),
            };
    
            const newConversationData = {
                participants: [senderId, recipientId].sort(), // Sort to ensure consistent participant order
                createdAt: serverTimestamp(),
                messages: [newMessage], // Include the first message directly
            };
    
            const docRef = await addDoc(conversationsRef, newConversationData);
            return docRef.id;
    
        } catch (e) {
            console.error("Error starting new conversation: ", e);
            throw e;
        }
    }

    const deleteConversation = async (conversationId: string) => {
        if (!firestore) return;
        try {
            const conversationRef = doc(firestore, 'conversations', conversationId);
            await deleteDoc(conversationRef);
        } catch (e) {
            console.error("Error deleting conversation: ", e);
            throw e;
        }
    };

    const isLoading = loading || isUserLoading;

    return (
        <ConversationsContext.Provider value={{ conversations, handleSendMessage, handleStartNewConversation, deleteConversation, loading: isLoading, error }}>
            {children}
        </ConversationsContext.Provider>
    );
};
