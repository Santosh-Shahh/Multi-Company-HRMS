import { useState } from 'react';
import { useAuth } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { ShieldCheck, Building2, User as UserIcon } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('super@hrms.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const login = useAuth((state) => state.login);
  const navigate = useNavigate();

  // Quick Demo Login buttons are only shown when explicitly enabled — never
  // on by default, so a real deployment doesn't ship a path that implies
  // credential-free access. When enabled, they call the real login endpoint
  // with the seeded demo accounts' actual passwords: a genuine JWT comes
  // back, so every subsequent API call works exactly as if the user had
  // typed their credentials in by hand.
  const DEMO_AUTH_ENABLED = import.meta.env.VITE_ENABLE_DEMO_AUTH === 'true';

  const DEMO_ACCOUNTS: Record<string, string> = {
    'super@hrms.com': 'admin123',
    'hr@acme.com': 'hr123456',
    'john@acme.com': 'emp123',
  };

  const executeAuth = async (inputEmail: string, inputPassword: string) => {
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email: inputEmail, password: inputPassword });
      if (res.data?.token && res.data?.user) {
        login(res.data.token, res.data.user);
        navigate('/');
        return;
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Unable to reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoEmail: string) => {
    if (!DEMO_AUTH_ENABLED) return;
    setEmail(demoEmail);
    setPassword(DEMO_ACCOUNTS[demoEmail] ?? '');
    executeAuth(demoEmail, DEMO_ACCOUNTS[demoEmail] ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email');
      return;
    }
    executeAuth(email, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md shadow-xl border-border/60">
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-1">
            <Building2 className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">HRMS Enterprise</CardTitle>
          <CardDescription>
            Multi-Tenant HR Management System Platform
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md border border-destructive/30">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Work Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="user@company.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            {/* Quick Demo Access Buttons — only shown when demo auth is explicitly enabled */}
            {DEMO_AUTH_ENABLED && (
              <div className="pt-2">
                <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Quick Demo Logins
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-2 flex flex-col items-center justify-center text-xs gap-1 hover:border-primary/50"
                    onClick={() => handleDemoLogin('super@hrms.com')}
                  >
                    <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="font-semibold">Super Admin</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-2 flex flex-col items-center justify-center text-xs gap-1 hover:border-primary/50"
                    onClick={() => handleDemoLogin('hr@acme.com')}
                  >
                    <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="font-semibold">Company HR</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-2 flex flex-col items-center justify-center text-xs gap-1 hover:border-primary/50"
                    onClick={() => handleDemoLogin('john@acme.com')}
                  >
                    <UserIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-semibold">Employee</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="pt-2">
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
