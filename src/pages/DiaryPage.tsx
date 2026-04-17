import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, Code, FileText, Plus } from 'lucide-react';
import type { DiaryEntry } from '@shared/types';
import { toast } from 'sonner';
export function DiaryPage() {
  const currentUser = useAppStore(s => s.currentUser);
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<DiaryEntry>>({ type: 'text', title: '', content: '', language: 'javascript' });
  const { data: entries = [] } = useQuery<DiaryEntry[]>({
    queryKey: ['diary', currentUser?.id],
    queryFn: () => api<DiaryEntry[]>(`/api/diary/${currentUser?.id}`),
    enabled: !!currentUser?.id,
  });
  const addMutation = useMutation({
    mutationFn: (entry: Partial<DiaryEntry>) => api(`/api/diary/${currentUser?.id}`, { method: 'POST', body: JSON.stringify(entry) }),
    onSuccess: () => {
      setShowAdd(false);
      setForm({ type: 'text', title: '', content: '', language: 'javascript' });
      queryClient.invalidateQueries({ queryKey: ['diary', currentUser?.id] });
      toast.success('Stored in vault.');
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (entryId: string) => api(`/api/diary/${currentUser?.id}/${entryId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diary', currentUser?.id] });
      toast.info('Purged from records.');
    },
  });
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-end border-b-4 border-black pb-4">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">Knowledge Vault</h1>
          <p className="font-bold text-muted-foreground uppercase text-xs">Isolated Storage for {currentUser?.name}</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-sharp bg-blue-600 text-white">
          <Plus className="size-4 mr-2" /> {showAdd ? 'Close' : 'New Entry'}
        </button>
      </div>
      {showAdd && (
        <div className="card-sharp bg-yellow-50 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-black uppercase text-xs">Entry Type</Label>
              <select 
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))}
                className="w-full h-10 border-2 border-black bg-white px-3 font-bold text-sm uppercase"
              >
                <option value="text">Text Note</option>
                <option value="code">Code Snippet</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label className="font-black uppercase text-xs">Title / Key</Label>
              <Input 
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="border-2 border-black font-bold"
              />
            </div>
          </div>
          {form.type === 'code' && (
            <div className="space-y-2">
              <Label className="font-black uppercase text-xs">Language</Label>
              <Input 
                value={form.language}
                onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
                className="border-2 border-black"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label className="font-black uppercase text-xs">Payload</Label>
            <Textarea 
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              rows={5}
              className="border-2 border-black font-mono text-sm"
            />
          </div>
          <button 
            onClick={() => addMutation.mutate(form)}
            className="btn-sharp bg-black text-white w-full"
          >
            Commit to Vault
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {entries.map((entry) => (
          <div key={entry.id} className={`card-sharp relative group ${entry.type === 'code' ? 'bg-zinc-900 text-white' : 'bg-yellow-100 text-black'}`}>
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => deleteMutation.mutate(entry.id)} className="text-red-500 hover:scale-110">
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 mb-4">
              {entry.type === 'code' ? <Code className="size-4 text-blue-400" /> : <FileText className="size-4 text-orange-600" />}
              <span className="text-2xs font-black uppercase opacity-60">{entry.type}</span>
              {entry.language && <span className="text-2xs font-black uppercase bg-blue-600 px-1">{entry.language}</span>}
            </div>
            <h3 className="font-black text-lg uppercase leading-none mb-2">{entry.title}</h3>
            <pre className={`text-xs p-2 border border-current overflow-x-auto whitespace-pre-wrap ${entry.type === 'code' ? 'font-mono' : 'font-sans'}`}>
              {entry.content}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}