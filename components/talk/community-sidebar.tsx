'use client';

import Link from 'next/link';
import { FaArrowRight, FaUsers } from 'react-icons/fa';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Images } from '@/public';
import { sampleCommunities } from './sample-data';
import type { Community } from './types';

export function CommunitySidebar({
  communities,
  title = 'Diseases & communities',
  activeName,
}: {
  communities: Community[];
  title?: string;
  activeName?: string;
}) {
  const visibleCommunities = communities.length ? communities : sampleCommunities;

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#20231f]">{title}</p>
            <p className="text-xs font-medium text-[#687068]">Browse patient spaces</p>
          </div>
          <FaUsers className="text-[#0f5a3a]" size={20} />
        </div>

        <div className="grid gap-2">
          {visibleCommunities.slice(0, 8).map((community) => {
            const name = community.community_name || 'Community';
            return (
              <Link
                key={community.id || name}
                href={`/community/${encodeURIComponent(community.id || name)}`}
                className={`flex items-center gap-3 rounded-[12px] border p-2 transition hover:border-[#78967f] hover:bg-[#f4f6f0] ${
                  activeName === name ? 'border-[#78967f] bg-[#eef2e8]' : 'border-transparent'
                }`}
              >
                <img
                  src={community.community_img || Images.communityCardImage}
                  alt={name}
                  className="h-12 w-12 rounded-[11px] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#20231f]">{name}</p>
                  <p className="text-xs text-[#687068]">{community.commmunity_type || 'Public'} community</p>
                </div>
                <span className="rounded-full border border-[#d9ddd2] px-2.5 py-1 text-xs font-bold text-[#0f5a3a]">
                  {community.is_member ? 'Joined' : 'Join'}
                </span>
              </Link>
            );
          })}

          {visibleCommunities.length === 0 && (
            <p className="rounded-[10px] bg-[#f4f6f0] p-3 text-sm text-[#687068]">No communities found.</p>
          )}
        </div>

        <Button variant="outline" className="mt-4 w-full" asChild>
          <Link href="/community">
            View all communities
            <FaArrowRight size={16} />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
