'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useStores } from '@/models';
import { Images } from '@/public';

function errorText(error: unknown) {
  if (!error) return 'Something went wrong. Please try again.';
  if (typeof error === 'string') return error;
  if (Array.isArray(error)) return error.join(', ');
  if (typeof error === 'object') return Object.values(error as Record<string, unknown>).flat().join(', ');
  return String(error);
}

export function LoginPage() {
  const { userStore } = useStores();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    const result = await userStore.loginUser(email, password);
    setLoading(false);

    if (result?.ok) {
      router.push('/');
    } else if (result?.error?.email?.includes('E-mail is not verified.')) {
      router.push('/signup?step=verifyEmail');
    } else {
      setMessage(errorText(result?.error));
    }
  };

  return (
    <AuthLayout title="Login" subtitle="Welcome back to TalkHealing">
      <form className="space-y-4" onSubmit={submit}>
        <Input type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <PasswordInput value={password} onChange={setPassword} placeholder="Password" />
        {message && <p className="text-sm text-red-600">{message}</p>}
        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </Button>
      </form>
      <div className="mt-4 flex justify-center">
        <GoogleLogin
          onSuccess={(response) => {
            if (!response.credential) return;
            userStore.loginGoogle(response.credential).then((result) => {
              if (result?.ok) router.push('/');
              else setMessage(errorText(result?.error));
            });
          }}
          onError={() => setMessage('Google login failed.')}
        />
      </div>
      <p className="mt-5 text-center text-sm text-[#687068]">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-bold text-[#0f5a3a]">Sign up</Link>
      </p>
    </AuthLayout>
  );
}

export function SignupPage() {
  const searchParams = useSearchParams();
  const verify = searchParams.get('step') === 'verifyEmail';
  const { userStore } = useStores();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submitSignup = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    const result = await userStore.signupUser(email, fullName, password, password);
    setLoading(false);
    if (result?.ok) router.push('/signup?step=verifyEmail');
    else setMessage(errorText(result?.error));
  };

  const submitOtp = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    const result = await userStore.verifyEmail(otp);
    setLoading(false);
    if (result?.ok) router.push('/login');
    else setMessage('Invalid OTP. Please check your email and try again.');
  };

  return (
    <AuthLayout title={verify ? 'Verify email' : 'Sign up'} subtitle="Create your TalkHealing account">
      {verify ? (
        <form className="space-y-4" onSubmit={submitOtp}>
          <Input value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="Enter OTP" maxLength={6} required />
          {message && <p className="text-sm text-red-600">{message}</p>}
          <Button className="w-full" type="submit" disabled={loading}>{loading ? 'Verifying...' : 'Verify email'}</Button>
          <button
            type="button"
            className="w-full text-sm font-bold text-[#0f5a3a]"
            onClick={() => userStore.resendVerificationEmail()}
          >
            Resend code
          </button>
        </form>
      ) : (
        <form className="space-y-4" onSubmit={submitSignup}>
          <Input placeholder="Full name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
          <Input type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <PasswordInput value={password} onChange={setPassword} placeholder="Password" />
          {message && <p className="text-sm text-red-600">{message}</p>}
          <Button className="w-full" type="submit" disabled={loading}>{loading ? 'Creating...' : 'Sign up'}</Button>
        </form>
      )}
      <p className="mt-5 text-center text-sm text-[#687068]">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-[#0f5a3a]">Login</Link>
      </p>
    </AuthLayout>
  );
}

function PasswordInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="flex items-center rounded-[10px] border border-[#d9ddd2] bg-white pr-3 transition focus-within:border-[#0f5a3a] focus-within:ring-2 focus-within:ring-[#0f5a3a]/15">
      <Input
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        className="border-0 pr-2 shadow-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-full text-[#687068] hover:bg-[#eef2e8] hover:text-[#20231f]"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
      </button>
    </label>
  );
}

function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className="hidden lg:block">
        <img src={Images.public_health} alt="" className="mx-auto max-h-[520px] w-full object-contain" />
      </div>
      <Card className="mx-auto w-full max-w-md p-6">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mb-6 mt-2 text-sm text-[#687068]">{subtitle}</p>
        {children}
      </Card>
    </div>
  );
}
