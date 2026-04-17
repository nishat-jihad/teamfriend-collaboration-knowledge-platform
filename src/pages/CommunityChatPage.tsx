import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useAppStore } from '@/store/useAppStore';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { Send, Lock } from 'lucide-react';
import type { Message } from '@shared/types';
export function CommunityChatPage() {
  const { id } = useParams();
  const currentUser = useAppStore(s => s.currentUser);
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ['community-chat', id],
    queryFn: () => api<Message[]>(`/api/chat/community/${id}`),
    refetchInterval: 2000,
  });
  const sendMutation = useMutation({
    mutationFn: (msg: Partial<Message>) => api(`/api/chat/community/${id}`, { method: 'POST', body: JSON.stringify(msg) }),
    onSuccess: () => {
      setText('');
      queryClient.invalidateQueries({ queryKey: ['community-chat', id] });
    },
  });
  const isMember = currentUser?.domain.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-') === id || id === 'coder';
  const handleSend = () => {
    if (!text.trim() || !currentUser || !isMember) return;
    const msg: Partial<Message> = {
      userId: currentUser.id,
      userName: currentUser.name,
      text: text.trim(),
    };
    sendMutation.mutate(msg);
  };
  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="p-4 border-b-2 border-black bg-orange-600 text-white flex justify-between items-center">
        <h2 className="font-black uppercase italic tracking-tighter text-xl">{id?.replace('-', ' ')} Hub</h2>
        {!isMember && (
          <span className="flex items-center gap-1 text-2xs font-bold uppercase bg-black px-2 py-0.5">
            <Lock className="size-3" /> External Access
          </span>
        )}
      </div>
      <ScrollArea className="flex-1 p-4 bg-zinc-50">
        <div className="space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-20 opacity-20 font-black uppercase text-4xl italic -rotate-12 select-none">
              SILENT CHANNEL
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-black text-xs uppercase">{m.userName}</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">{format(m.ts, 'HH:mm')}</span>
              </div>
              <div className={`p-3 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${m.userId === currentUser?.id ? 'bg-orange-50' : 'bg-white'}`}>
                <p className="text-sm font-medium leading-tight">{m.text}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="p-4 border-t-2 border-black bg-white">
        {!isMember ? (
          <div className="bg-red-600 text-white p-4 font-black uppercase text-center text-sm border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            READ-ONLY: You are not a member of this community
          </div>
        ) : (
          <div className="flex gap-2">
            <Input 
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Post update..."
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              className="flex-1 border-2 border-black font-bold focus-visible:ring-0"
            />
            <button onClick={handleSend} className="btn-sharp bg-black text-white px-6">
              <Send className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}