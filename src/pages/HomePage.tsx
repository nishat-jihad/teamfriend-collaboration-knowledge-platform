import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { api } from '@/lib/api-client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
export function HomePage() {
  const isAuthed = useAppStore(s => s.isAuthed);
  const currentUser = useAppStore(s => s.currentUser);
  const login = useAppStore(s => s.login);
  const completeOnboarding = useAppStore(s => s.completeOnboarding);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [onboardForm, setOnboardForm] = useState({ name: '', skills: '', domain: 'Coder' });
  if (isAuthed && currentUser?.onboarded) return <Navigate to="/global" />;
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const user = await api<any>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      login(user);
      toast.success('Access granted.');
    } catch (err) {
      toast.error('Auth failed');
    } finally {
      setLoading(false);
    }
  };
  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!currentUser) return;
    setLoading(true);
    try {
      const user = await api<any>('/api/auth/onboard', {
        method: 'POST',
        body: JSON.stringify({
          ...onboardForm,
          id: currentUser.id,
          skills: onboardForm.skills.split(',').map(s => s.trim()).filter(s => s.length > 0),
        }),
      });
      completeOnboarding(user);
      toast.success('Profile synthesized.');
      navigate('/global', { replace: true });
    } catch (err) {
      toast.error('Onboarding failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-grid p-6">
      <div className="card-sharp max-w-md w-full">
        {!isAuthed ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-black uppercase italic tracking-tighter">TeamFriend Auth</h1>
              <p className="text-sm font-medium text-muted-foreground uppercase">Internal Identification Required</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="font-bold uppercase text-xs">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@company.com" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="border-2 border-black focus-visible:ring-0 focus-visible:border-blue-600 bg-white"
                />
              </div>
              <button disabled={loading} type="submit" className="btn-sharp w-full bg-blue-600 text-white">
                {loading ? 'Validating...' : 'Access Hub'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleOnboard} className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-black uppercase italic tracking-tighter">Onboarding</h1>
              <p className="text-sm font-medium text-muted-foreground uppercase">Define your operational profile</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="font-bold uppercase text-xs">Full Name</Label>
                <Input 
                  id="name" 
                  value={onboardForm.name}
                  onChange={e => setOnboardForm(f => ({ ...f, name: e.target.value }))}
                  required
                  className="border-2 border-black"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="domain" className="font-bold uppercase text-xs">Primary Domain</Label>
                <select 
                  id="domain"
                  value={onboardForm.domain}
                  onChange={e => setOnboardForm(f => ({ ...f, domain: e.target.value }))}
                  className="w-full h-10 border-2 border-black bg-white px-3 text-sm font-bold uppercase focus:border-blue-600 outline-none"
                >
                  <option>Coder</option>
                  <option>PM & Ops</option>
                  <option>Finance</option>
                  <option>SEO & Mktg</option>
                  <option>UI/UX</option>
                  <option>Legal</option>
                  <option>Data</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="skills" className="font-bold uppercase text-xs">Skills (Comma separated)</Label>
                <Input 
                  id="skills" 
                  placeholder="React, Rust, SEO..."
                  value={onboardForm.skills}
                  onChange={e => setOnboardForm(f => ({ ...f, skills: e.target.value }))}
                  className="border-2 border-black"
                />
              </div>
              <button disabled={loading} type="submit" className="btn-sharp w-full bg-green-600 text-white">
                Initialize Profile
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}