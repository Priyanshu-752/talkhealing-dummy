'use client';

import Link from 'next/link';
import { FaLock, FaTimes } from 'react-icons/fa';
import { Button } from '@/components/ui/button';

export function LoginRequiredDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
      <div className="w-full max-w-sm rounded-[16px] bg-white p-5 text-center shadow-2xl">
        <div className="flex justify-end">
          <button type="button" className="rounded-full p-2 hover:bg-[#eef2e8]" onClick={onClose} aria-label="Close">
            <FaTimes size={18} />
          </button>
        </div>
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2e8] text-[#0f5a3a]">
          <FaLock size={22} />
        </span>
        <h2 className="mt-4 text-xl font-bold text-[#20231f]">Login required</h2>
        <p className="mt-2 text-sm leading-6 text-[#687068]">
          Please login first to join, like, dislike, follow, comment, or create posts.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="outline" asChild>
            <Link href="/signup" onClick={onClose}>Sign up</Link>
          </Button>
          <Button asChild>
            <Link href="/login" className='!text-white' onClick={onClose}>Login</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
