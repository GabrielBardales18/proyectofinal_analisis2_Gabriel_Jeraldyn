
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { mockConversations, mockUsers, User } from '@/lib/mock-data';
import { SendHorizonal } from 'lucide-react';
import { cn } from '@/lib/utils';

const currentUserId = 'T1'; // Sr. Juan Perez

export default function TeacherMessagesPage() {
    const [conversations, setConversations] = useState(mockConversations.filter(c => c.participants.includes(currentUserId)));
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(conversations[0]?.id || null);
    
    const selectedConversation = conversations.find(c => c.id === selectedConversationId);

    const handleSendMessage = (text: string) => {
        if (!selectedConversationId || !text.trim()) return;

        const newMessage = {
            id: `MSG${Date.now()}`,
            senderId: currentUserId,
            text,
            timestamp: 'ahora',
        };

        const updatedConversations = conversations.map(c =>
            c.id === selectedConversationId
                ? { ...c, messages: [...c.messages, newMessage] }
                : c
        );

        setConversations(updatedConversations);
    };
    
    const getOtherParticipant = (participants: string[]): User | undefined => {
        const otherId = participants.find(p => p !== currentUserId);
        return mockUsers.find(u => u.id === otherId);
    }

  return (
    <Card className="h-[calc(100vh-10rem)]">
      <CardContent className="grid grid-cols-1 md:grid-cols-3 h-full p-0">
        <div className="col-span-1 border-r flex flex-col">
           <div className="p-4 border-b">
                <h2 className="text-xl font-semibold tracking-tight">Conversaciones</h2>
            </div>
            <ScrollArea className="flex-1">
                <div className="space-y-2 p-4">
                    {conversations.map(conv => {
                        const otherUser = getOtherParticipant(conv.participants);
                        const lastMessage = conv.messages[conv.messages.length - 1];
                        return (
                             <Button
                                key={conv.id}
                                variant={selectedConversationId === conv.id ? "secondary" : "ghost"}
                                className="w-full justify-start h-auto py-3 px-4"
                                onClick={() => setSelectedConversationId(conv.id)}
                            >
                                <Avatar className="h-10 w-10 mr-4">
                                    <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="user avatar" />
                                    <AvatarFallback>{otherUser?.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="text-left w-full overflow-hidden">
                                    <p className="font-semibold truncate">{otherUser?.name}</p>
                                    <p className="text-sm text-muted-foreground truncate">{lastMessage?.text}</p>
                                </div>
                            </Button>
                        )
                    })}
                </div>
            </ScrollArea>
        </div>

        <div className="col-span-2 flex flex-col h-full">
          {selectedConversation ? (
            <>
                <div className="p-4 border-b flex items-center gap-4">
                     <Avatar className="h-10 w-10">
                        <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="user avatar" />
                        <AvatarFallback>{getOtherParticipant(selectedConversation.participants)?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">{getOtherParticipant(selectedConversation.participants)?.name}</h2>
                         <p className="text-sm text-muted-foreground capitalize">{getOtherParticipant(selectedConversation.participants)?.role}</p>
                    </div>
                </div>
                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                        {selectedConversation.messages.map(msg => (
                            <div
                                key={msg.id}
                                className={cn(
                                    "flex items-end gap-2",
                                    msg.senderId === currentUserId ? "justify-end" : "justify-start"
                                )}
                            >
                                {msg.senderId !== currentUserId && (
                                    <Avatar className="h-8 w-8">
                                         <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="user avatar" />
                                        <AvatarFallback>{getOtherParticipant(selectedConversation.participants)?.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={cn(
                                    "max-w-xs md:max-w-md rounded-lg px-4 py-2",
                                    msg.senderId === currentUserId ? "bg-primary text-primary-foreground" : "bg-muted"
                                )}>
                                    <p>{msg.text}</p>
                                    <p className={cn("text-xs mt-1", msg.senderId === currentUserId ? "text-primary-foreground/70" : "text-muted-foreground/70")}>{msg.timestamp}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <div className="p-4 border-t">
                    <form onSubmit={(e) => {
                        e.preventDefault();
                        const input = e.currentTarget.message as HTMLInputElement;
                        handleSendMessage(input.value);
                        input.value = '';
                    }} className="flex items-center gap-2">
                        <Input name="message" placeholder="Escribe tu mensaje..." autoComplete='off'/>
                        <Button type="submit" size="icon" className="flex-shrink-0">
                            <SendHorizonal className="h-5 w-5"/>
                            <span className="sr-only">Enviar</span>
                        </Button>
                    </form>
                </div>
            </>
          ) : (
             <div className="flex flex-1 items-center justify-center">
                <p className="text-muted-foreground">Selecciona una conversación para empezar a chatear.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
