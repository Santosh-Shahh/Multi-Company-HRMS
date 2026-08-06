import { useState } from 'react';
import { useAuth, type UserRole } from '../store/auth';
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

  /**
   * Demo buttons intentionally skip the real backend entirely and log in
   * with mock data straight away. They used to reuse `executeAuth` (which
   * tries the live API first with a hardcoded "demo123" password), but that
   * password doesn't match any seeded account, so the backend always
   * rejected it with 401 — and the axios response interceptor's hard
   * `window.location.href` redirect on 401 would then race the fallback
   * mock-login code and usually win, bouncing the user straight back to
   * /login. Going directly to mock auth avoids the live call, the always-401,
   * and the redirect race in one move.
   */
  const handleDemoLogin = (demoEmail: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    setPassword('demo123');
    setError('');
    const mockAuth = getMockUserForEmail(demoEmail, demoRole);
    login(mockAuth.token, mockAuth.user);
    navigate('/');
  };

  const getMockUserForEmail = (inputEmail: string, forcedRole?: UserRole) => {
    const emailLower = inputEmail.toLowerCase().trim();
    let role: UserRole = forcedRole || 'SUPER_ADMIN';
    let companyId: string | null = null;
    let companyName: string | null = 'All Companies';

    if (emailLower.includes('super') || role === 'SUPER_ADMIN') {
      role = 'SUPER_ADMIN';
      companyId = null;
      companyName = 'All Companies';
    } else if (emailLower.includes('hr') || emailLower.includes('admin') || role === 'COMPANY_ADMIN') {
      role = 'COMPANY_ADMIN';
      companyId = 'acme';
      companyName = 'Acme Corp';
    } else {
      role = 'EMPLOYEE';
      companyId = 'acme';
      companyName = 'Acme Corp';
    }

    return {
      token: 'demo-jwt-token-' + Date.now(),
      user: {
        id: 'user-' + Date.now(),
        email: inputEmail,
        role,
        companyId,
        companyName,
      },
    };
  };

  const executeAuth = async (inputEmail: string, forcedRole?: UserRole) => {
    setError('');
    setLoading(true);

    try {
      // Attempt real backend login with a 2.5s timeout
      const res = await api.post(
        '/auth/login', 
        { email: inputEmail, password: password || 'admin123' },
        { timeout: 2500 }
      );
      if (res.data?.token && res.data?.user) {
        login(res.data.token, res.data.user);
        navigate('/');
        return;
      }
    } catch (err: any) {
      // If backend explicitly returned 401 / 403 error message from live API:
      if (err.response?.data?.error) {
        setError(err.response.data.error);
        setLoading(false);
        return;
      }
    }

    // Fallback: If backend is unreachable or running in demo preview mode
    const mockAuth = getMockUserForEmail(inputEmail, forcedRole);
    login(mockAuth.token, mockAuth.user);
    setLoading(false);
    navigate('/');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email');
      return;
    }
    executeAuth(email);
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

            {/* Quick Demo Access Buttons */}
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
                  onClick={() => handleDemoLogin('super@hrms.com', 'SUPER_ADMIN')}
                >
                  <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="font-semibold">Super Admin</span>
                </Button>

                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  className="h-auto py-2 flex flex-col items-center justify-center text-xs gap-1 hover:border-primary/50"
                  onClick={() => handleDemoLogin('hr@acme.com', 'COMPANY_ADMIN')}
                >
                  <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="font-semibold">Company HR</span>
                </Button>

                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  className="h-auto py-2 flex flex-col items-center justify-center text-xs gap-1 hover:border-primary/50"
                  onClick={() => handleDemoLogin('john@acme.com', 'EMPLOYEE')}
                >
                  <UserIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold">Employee</span>
                </Button>
              </div>
            </div>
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
