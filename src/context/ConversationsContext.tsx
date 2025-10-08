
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
    if (!timestamp) return 'ahora';
    // This is a simple formatter. For production, you'd use a robust library like date-fns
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
        messages: conv.messages.map(msg => ({
            ...msg,
            timestamp: formatTimestamp(msg.timestamp)
        })).sort((a,b) => a.timestamp.localeCompare(b.timestamp)) // Basic sort, may need improvement
    }));
    
    const handleSendMessage = async (text: string, conversationId: string, senderId: string) => {
        if (!firestore || !text.trim()) return;

        const conversationRef = doc(firestore, 'conversations', conversationId);

        const newMessage: FirestoreMessage = {
            senderId,
            text,
            timestamp: Timestamp.now(), // Use client-side timestamp to resolve arrayUnion issue.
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
        // Check if a conversation already exists
        const q = query(conversationsRef, 
            where('participants', '==', [senderId, recipientId].sort())
        );

        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const existingConversation = querySnapshot.docs[0];
            await handleSendMessage(text, existingConversation.id, senderId);
            return existingConversation.id;
        }

        const newConversationData = {
            participants: [senderId, recipientId].sort(),
            messages: [], // Create with an empty array
            createdAt: serverTimestamp(),
        };
        
        try {
            // Step 1: Create the conversation document with an empty messages array.
            const docRef = await addDoc(conversationsRef, newConversationData);
            
            // Step 2: Add the first message to the newly created conversation.
            await handleSendMessage(text, docRef.id, senderId);

            return docRef.id;
        } catch (e) {
            console.error("Error starting new conversation: ", e);
            return undefined;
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
