import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '../auth/AuthContext';
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from '../auth/validation';

type Fields = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function SignUpForm() {
  const { signUp } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<Fields>({ mode: 'onTouched' });
  const passwordValue = watch('password');

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    const result = await signUp(values);
    setSubmitting(false);
    if (!result.ok) {
      switch (result.error.kind) {
        case 'email_taken':
          setError('email', { message: 'That email is already in use' });
          break;
        case 'username_taken':
          setError('username', { message: 'That username is taken' });
          break;
        case 'storage':
          toast.error('Storage error — please retry');
          break;
        default:
          toast.error('Could not create account');
      }
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 mt-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-username">Username</Label>
        <Input
          id="signup-username"
          type="text"
          autoComplete="username"
          aria-invalid={!!errors.username}
          {...register('username', {
            validate: (v) => validateUsername(v) ?? true,
          })}
        />
        {errors.username && <p className="text-sm text-red-600">{errors.username.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-email">Email</Label>
        <Input
          id="signup-email"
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
        <Label htmlFor="signup-password">Password</Label>
        <Input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          {...register('password', {
            validate: (v) => validatePassword(v) ?? true,
          })}
        />
        {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-confirm">Confirm password</Label>
        <Input
          id="signup-confirm"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          {...register('confirmPassword', {
            validate: (v) =>
              !v ? 'Please confirm your password' : v === passwordValue || 'Passwords do not match',
          })}
        />
        {errors.confirmPassword && (
          <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="bg-amber-600 hover:bg-amber-700 text-white mt-2"
      >
        {submitting ? 'Creating…' : 'Create account'}
      </Button>
    </form>
  );
}
