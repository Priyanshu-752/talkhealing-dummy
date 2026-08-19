'use client';

import { useRouter } from 'next/navigation';
import { CreateCommunityPage } from '@/components/talk/create-community-page';

export default function CreateCommunity() {
  const router = useRouter();
  return <CreateCommunityPage onCancel={() => router.push('/community')} />;
}
