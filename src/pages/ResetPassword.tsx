import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Loader2, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

type ResetState = 'loading' | 'ready' | 'success' | 'error' | 'expired';

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetState, setResetState] = useState<ResetState>('loading');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check if we have a valid session from the reset link
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
        setResetState('error');
        return;
      }

      // Check URL hash for recovery token (Supabase sends tokens in hash)
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const type = hashParams.get('type');
      
      if (type === 'recovery' && accessToken) {
        // Set the session from the recovery token
        const { error: setSessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: hashParams.get('refresh_token') || '',
        });

        if (setSessionError) {
          console.error('Set session error:', setSessionError);
          if (setSessionError.message.includes('expired')) {
            setResetState('expired');
          } else {
            setResetState('error');
          }
          return;
        }
        
        setResetState('ready');
        // Clear the hash from URL for cleaner appearance
        window.history.replaceState(null, '', window.location.pathname);
      } else if (session) {
        // Already have a valid session (user might have clicked link while logged in)
        setResetState('ready');
      } else {
        // No valid token or session
        setResetState('expired');
      }
    };

    checkSession();
  }, []);

  const validatePassword = (): boolean => {
    try {
      passwordSchema.parse(newPassword);
      
      if (newPassword !== confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
      
      setError(null);
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      }
      return false;
    }
  };

  const handleUpdatePassword = async () => {
    if (!validatePassword()) return;
    
    setLoading(true);
    setError(null);
    
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    
    if (error) {
      if (error.message.includes('expired') || error.message.includes('invalid')) {
        setResetState('expired');
      } else {
        setError(error.message);
      }
      setLoading(false);
      return;
    }
    
    // Sign out to clear the session and force fresh login
    await supabase.auth.signOut();
    
    setResetState('success');
    setLoading(false);
    
    // Clear form
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleRequestNewLink = () => {
    navigate('/auth');
    toast({
      title: 'Request a new link',
      description: 'Use the "Forgot password?" option to request a new reset link.',
    });
  };

  const handleGoToSignIn = () => {
    navigate('/auth');
  };

  // Loading state
  if (resetState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--gradient-hero)' }}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-4" />
          <p className="text-white/70">Validating reset link...</p>
        </div>
      </div>
    );
  }

  // Success state
  if (resetState === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--gradient-hero)' }}>
        <div className="w-full max-w-md animate-slide-up">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 backdrop-blur-lg flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">QA Automation Studio</h1>
          </div>

          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle>Password Updated!</CardTitle>
              <CardDescription>
                Your password has been successfully updated. You can now sign in with your new password.
              </CardDescription>
            </CardHeader>
            <CardFooter className="pt-4">
              <Button className="w-full btn-gradient" onClick={handleGoToSignIn}>
                Go to Sign In
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  // Expired/Invalid token state
  if (resetState === 'expired' || resetState === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--gradient-hero)' }}>
        <div className="w-full max-w-md animate-slide-up">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 backdrop-blur-lg flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">QA Automation Studio</h1>
          </div>

          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-destructive" />
              </div>
              <CardTitle>
                {resetState === 'expired' ? 'Link Expired' : 'Invalid Link'}
              </CardTitle>
              <CardDescription>
                {resetState === 'expired' 
                  ? 'This password reset link has expired. Please request a new one.'
                  : 'This password reset link is invalid. Please request a new one.'}
              </CardDescription>
            </CardHeader>
            <CardFooter className="pt-4 flex flex-col gap-3">
              <Button className="w-full btn-gradient" onClick={handleRequestNewLink}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Request New Link
              </Button>
              <Button variant="outline" className="w-full" onClick={handleGoToSignIn}>
                Back to Sign In
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  // Ready state - show password reset form
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--gradient-hero)' }}>
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 backdrop-blur-lg flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">QA Automation Studio</h1>
          <p className="text-white/70">Set your new password</p>
        </div>

        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle>Reset Password</CardTitle>
            <CardDescription>
              Enter your new password below. Make sure it's at least 6 characters long.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-focus"
                autoComplete="new-password"
              />
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">Confirm New Password</Label>
              <Input
                id="confirm-new-password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-focus"
                autoComplete="new-password"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button
              className="w-full btn-gradient"
              onClick={handleUpdatePassword}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating Password...
                </>
              ) : (
                'Update Password'
              )}
            </Button>
            <Button variant="ghost" className="w-full" onClick={handleGoToSignIn}>
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
