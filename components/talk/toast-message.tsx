'use client';

import { useEffect, useRef, useState } from 'react';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error';

type ToastPayload = {
  message: string;
  type: ToastType;
};

const TOAST_EVENT = 'talk:toast';

export function showToast(message: string, type: ToastType = 'success') {
  if (typeof window === 'undefined' || !message) return;
  window.dispatchEvent(new CustomEvent<ToastPayload>(TOAST_EVENT, { detail: { message, type } }));
}

export function ToastViewport() {
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastPayload>).detail;
      if (!detail?.message) return;

      setToast(detail);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setToast(null), 3500);
    };

    window.addEventListener(TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return toast ? <ToastMessage message={toast.message} type={toast.type} /> : null;
}

export function ToastMessage({
  message,
  type,
}: {
  message: string;
  type: ToastType;
}) {
  if (!message) return null;

  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 z-[60] flex max-w-sm items-center gap-3 rounded-lg border bg-white px-4 py-3 text-sm font-semibold shadow-2xl',
        type === 'success' ? 'border-[#cbd9c5] text-[#0f5a3a]' : 'border-[#ffd1d1] text-[#b42318]'
      )}
      role="status"
    >
      {type === 'success' ? <FaCheckCircle size={18} /> : <FaTimesCircle size={18} />}
      <span>{message}</span>
    </div>
  );
}
