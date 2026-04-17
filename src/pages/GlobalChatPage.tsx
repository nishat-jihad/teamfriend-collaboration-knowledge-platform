import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useAppStore } from '@/store/useAppStore';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { Send, Vote, PlusCircle } from 'lucide-react';
import type { Message, PollOption } from '@shared/types';
export function GlobalChatPage() {
  const currentUser = useAppStore(s => s.currentUser);
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [isPoll, setIsPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(['', '']);
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ['global-chat'],
    queryFn: () => api<Message[]>('/api/chat/global'),
    refetchInterval: 2000,
  });
  const sendMutation = useMutation({
    mutationFn: (msg: Partial<Message>) => api('/api/chat/global', { method: 'POST', body: JSON.stringify(msg) }),
    onSuccess: () => {
      setText('');
      setIsPoll(false);
      setPollOptions(['', '']);
      queryClient.invalidateQueries({ queryKey: ['global-chat'] });
    },
  });
  const voteMutation = useMutation({
    mutationFn: (v: { messageId: string; optionId: string; userId: string }) => 
      api('/api/chat/global/vote', { method: 'POST', body: JSON.stringify(v) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['global-chat'] }),
  });
  const handleSend = () => {
    if (!text.trim() || !currentUser) return;
    const msg: Partial<Message> = {
      userId: currentUser.id,
      userName: currentUser.name,
      text: text.trim(),
      isPoll,
      pollOptions: isPoll ? pollOptions.filter(o => o.trim()).map(o => ({ id: Math.random().toString(36).substr(2, 9), text: o, votes: [] })) : undefined,
    };
    sendMutation.mutate(msg);
  };
  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="p-4 border-b-2 border-black bg-blue-600 text-white flex justify-between items-center">
        <h2 className="font-black uppercase italic tracking-tighter text-xl">Global Broadcast</h2>
        <span className="text-2xs font-bold uppercase bg-black px-2 py-0.5">Live Polling Active</span>
      </div>
      <ScrollArea className="flex-1 p-4 bg-zinc-50">
        <div className="space-y-6">
          {messages.map((m) => (
            <div key={m.id} className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-black text-xs uppercase bg-black text-white px-1.5 py-0.5">{m.userName}</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">{format(m.ts, 'HH:mm:ss')}</span>
              </div>
              <div className="card-sharp bg-white p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-sm font-medium leading-tight whitespace-pre-wrap">{m.text}</p>
                {m.isPoll && m.pollOptions && (
                  <div className="mt-4 space-y-2">
                    {m.pollOptions.map((opt) => {
                      const hasVoted = opt.votes.includes(currentUser?.id || '');
                      const totalVotes = m.pollOptions?.reduce((acc, curr) => acc + curr.votes.length, 0) || 1;
                      const percentage = Math.round((opt.votes.length / totalVotes) * 100);
                      return (
                        <button
                          key={opt.id}
                          onClick={() => currentUser && voteMutation.mutate({ messageId: m.id, optionId: opt.id, userId: currentUser.id })}
                          className={`w-full text-left p-2 border-2 border-black flex items-center justify-between transition-colors ${hasVoted ? 'bg-black text-white' : 'bg-white hover:bg-zinc-100'}`}
                        >
                          <span className="text-xs font-bold uppercase">{opt.text}</span>
                          <span className="text-xs font-black">{opt.votes.length} ({percentage}%)</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="p-4 border-t-2 border-black bg-white space-y-4">
        {isPoll && (
          <div className="space-y-2 pb-4 border-b border-black/10">
            <Label className="text-xs font-black uppercase">Poll Options</Label>
            {pollOptions.map((opt, i) => (
              <Input
                key={i}
                value={opt}
                onChange={e => {
                  const newOpts = [...pollOptions];
                  newOpts[i] = e.target.value;
                  setPollOptions(newOpts);
                }}
                placeholder={`Option ${i+1}`}
                className="border border-black h-8 text-xs font-bold uppercase"
              />
            ))}
            <button 
              onClick={() => setPollOptions([...pollOptions, ''])}
              className="text-[10px] font-black uppercase underline decoration-2 underline-offset-2"
            >
              + Add Option
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <button 
            onClick={() => setIsPoll(!isPoll)}
            className={`p-2 border-2 border-black ${isPoll ? 'bg-black text-white' : 'bg-white'}`}
          >
            <PlusCircle className="size-5" />
          </button>
          <Input 
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={isPoll ? "Poll Question..." : "Secure message..."}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 border-2 border-black font-bold focus-visible:ring-0"
          />
          <button onClick={handleSend} className="btn-sharp bg-black text-white px-4">
            <Send className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}