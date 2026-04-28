import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '../auth/AuthContext';
import { validateEmail } from '../auth/validation';

type Fields = { email: string; password: string };

export function SignInForm() {
  const { signIn } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Fields>({ mode: 'onTouched' });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setSubmitting(true);
    const result = await signIn({ email, password });
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.kind === 'storage') toast.error('Storage error — please retry');
      else toast.error('Invalid email or password');
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 mt-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signin-email">Email</Label>
        <Input
          id="signin-email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register('email', {
            validate: (v) => validateEmail(v) ?? true,
          })}
        />
        {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signin-password">Password</Label>
        <Input
          id="signin-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="bg-amber-600 hover:bg-amber-700 text-white mt-2"
      >
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
