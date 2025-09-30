
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { mockConversations, mockUsers, User, mockTeachers, mockDirector, Conversation } from '@/lib/mock-data';
import { SendHorizonal, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const currentUserId = '1'; // Ana Martinez

export default function StudentMessagesPage() {
    const [conversations, setConversations] = useState(mockConversations.filter(c => c.participants.includes(currentUserId)));
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(conversations[0]?.id || null);
    const [isNewMessageDialogOpen, setIsNewMessageDialogOpen] = useState(false);
    
    const selectedConversation = conversations.find(c => c.id === selectedConversationId);

    const handleSendMessage = (text: string, conversationId: string | null = selectedConversationId) => {
        if (!conversationId || !text.trim()) return;

        const newMessage = {
            id: `MSG${Date.now()}`,
            senderId: currentUserId,
            text,
            timestamp: 'ahora',
        };

        const updatedConversations = conversations.map(c =>
            c.id === conversationId
                ? { ...c, messages: [...c.messages, newMessage] }
                : c
        );
        setConversations(updatedConversations);
    };

    const handleStartNewConversation = (recipientId: string, text: string) => {
        if(!recipientId || !text.trim()) return;
        
        // Check if a conversation already exists
        const existingConversation = conversations.find(c => c.participants.includes(recipientId));
        if (existingConversation) {
            handleSendMessage(text, existingConversation.id);
            setSelectedConversationId(existingConversation.id);
            return;
        }

        const newConversation: Conversation = {
            id: `CONV${Date.now()}`,
            participants: [currentUserId, recipientId],
            messages: [
                {
                    id: `MSG${Date.now()}`,
                    senderId: currentUserId,
                    text,
                    timestamp: 'ahora',
                },
            ],
        };

        setConversations(prev => [...prev, newConversation]);
        setSelectedConversationId(newConversation.id);
    }
    
    const getOtherParticipant = (participants: string[]): User | undefined => {
        const otherId = participants.find(p => p !== currentUserId);
        return mockUsers.find(u => u.id === otherId);
    }

  return (
    <>
    <Card className="h-[calc(100vh-10rem)]">
      <CardContent className="grid grid-cols-1 md:grid-cols-3 h-full p-0">
        <div className="col-span-1 border-r flex flex-col">
           <div className="p-4 border-b flex justify-between items-center">
                <h2 className="text-xl font-semibold tracking-tight">Conversaciones</h2>
                 <Button size="icon" variant="ghost" onClick={() => setIsNewMessageDialogOpen(true)}>
                    <PlusCircle className="h-6 w-6"/>
                    <span className="sr-only">Nuevo Mensaje</span>
                </Button>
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
                <div className="text-center">
                    <p className="text-muted-foreground mb-4">Selecciona una conversación o empieza una nueva.</p>
                     <Button onClick={() => setIsNewMessageDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Nuevo Mensaje
                    </Button>
                </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
     <NewMessageDialog 
        isOpen={isNewMessageDialogOpen}
        onClose={() => setIsNewMessageDialogOpen(false)}
        onSendMessage={(recipientId, message) => {
            handleStartNewConversation(recipientId, message);
            setIsNewMessageDialogOpen(false);
        }}
        />
    </>
  );
}


function NewMessageDialog({ isOpen, onClose, onSendMessage }: { isOpen: boolean, onClose: () => void, onSendMessage: (recipientId: string, message: string) => void }) {
    
    const staff = [...mockTeachers, mockDirector];

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const recipientId = formData.get('recipient') as string;
        const message = formData.get('message') as string;
        onSendMessage(recipientId, message);
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>Nuevo Mensaje</DialogTitle>
                    <DialogDescription>
                        Envía un mensaje a un profesor o al director.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="recipient" className="text-right">Para:</Label>
                             <Select name="recipient" required>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Seleccione un destinatario" />
                                </SelectTrigger>
                                <SelectContent>
                                    {staff.map(user => (
                                        <SelectItem key={user.id} value={user.id}>{user.name} - <span className='capitalize text-muted-foreground'>{user.role}</span></SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label htmlFor="message" className="text-right pt-2">Mensaje:</Label>
                            <Textarea id="message" name="message" required className="col-span-3 min-h-[100px]" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button type="submit">
                            <SendHorizonal className="mr-2 h-4 w-4" />
                            Enviar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )

}
