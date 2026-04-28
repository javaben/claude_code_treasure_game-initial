export type SignUpInput = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUsername(v: string): string | null {
  if (!v) return 'Username is required';
  if (!USERNAME_RE.test(v)) return '3–20 characters, letters, numbers, or underscore';
  return null;
}

export function validateEmail(v: string): string | null {
  if (!v) return 'Email is required';
  if (!EMAIL_RE.test(v)) return 'Enter a valid email address';
  return null;
}

export function validatePassword(v: string): string | null {
  if (!v) return 'Password is required';
  if (v.length < 8) return 'At least 8 characters';
  if (!/[a-zA-Z]/.test(v)) return 'Must contain a letter';
  if (!/\d/.test(v)) return 'Must contain a number';
  return null;
}

export function validateSignUp(input: SignUpInput): FieldErrors<keyof SignUpInput> {
  const errors: FieldErrors<keyof SignUpInput> = {};
  const u = validateUsername(input.username);
  const e = validateEmail(input.email);
  const p = validatePassword(input.password);
  if (u) errors.username = u;
  if (e) errors.email = e;
  if (p) errors.password = p;
  if (!input.confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (input.confirmPassword !== input.password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateSignIn(input: SignInInput): FieldErrors<keyof SignInInput> {
  const errors: FieldErrors<keyof SignInInput> = {};
  if (!input.email) errors.email = 'Email is required';
  if (!input.password) errors.password = 'Password is required';
  return errors;
}

export function isEmpty(errors: object): boolean {
  return Object.keys(errors).length === 0;
}
