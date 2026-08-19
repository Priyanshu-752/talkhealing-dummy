'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FaArrowRight, FaChevronRight, FaComments, FaPlus, FaSeedling, FaShieldAlt, FaUsers } from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useStores } from '@/models';
import { Images } from '@/public';
import { BrowsePageShell } from './browse-page-shell';
import { EmptyState } from './empty-state';
import { CommunityGridSkeleton, InlineLoadingSkeleton } from './loading-skeletons';
import { LoginRequiredDialog } from './login-required-dialog';
import { toPlainList } from './mst-snapshot';
import { sampleCommunities } from './sample-data';
import type { Community } from './types';

const PAGE_SIZE = 12;
const YOUR_COMMUNITY_PAGE_SIZE = 2;
const topics = ['All communities', 'Long-term conditions', 'Mental wellbeing', 'Treatment & recovery', 'Caregiving', "Women’s health"];

const communityCopy: Record<string, { description: string; members: string; posts: string; activity: string }> = {
  'Heart Health': {
    description: 'For life before and after diagnosis, procedures, cardiac rehabilitation, and everyday heart-healthy habits.',
    members: '18.6K', posts: '84 posts today', activity: 'Active now',
  },
  'Diabetes Support': {
    description: 'Share routines, food experiences, technology tips, setbacks, and small wins with people managing diabetes.',
    members: '24.1K', posts: '106 posts today', activity: 'Very active',
  },
  'Cancer Care': {
    description: 'A compassionate space for patients, survivors, and families navigating treatment, recovery, and uncertainty.',
    members: '16.3K', posts: '52 posts today', activity: 'Active today',
  },
  'Mental Wellbeing': {
    description: 'Peer conversations about anxiety, low mood, therapy, coping practices, and getting through difficult days.',
    members: '22.7K', posts: '97 posts today', activity: 'Very active',
  },
  'Chronic Pain': {
    description: 'Connect around pacing, flare days, work, relationships, and the emotional weight of persistent pain.',
    members: '19.4K', posts: '61 posts today', activity: 'Active today',
  },
  'Caregiver Support': {
    description: 'Honest support for the practical decisions, exhaustion, grief, love, and identity shifts of caregiving.',
    members: '14.2K', posts: '39 posts today', activity: 'Active today',
  },
  Arthritis: {
    description: 'Talk about movement, fatigue, treatments, adaptations, and daily life with different forms of arthritis.',
    members: '11.8K', posts: '31 posts today', activity: 'Active today',
  },
  "Women’s Health": {
    description: 'Patient-led conversations across reproductive health, hormones, menopause, diagnosis, and recovery.',
    members: '20.5K', posts: '72 posts today', activity: 'Very active',
  },
};

type CommunityPageResult = {
  data?: {
    count?: number;
    next?: string | null;
    results?: unknown;
  };
};

function formatConversationCount(value?: number | string | null) {
  const count = Number(value || 0);
  if (!Number.isFinite(count) || count <= 0) return 'No new conversations';
  return `${count} new ${count === 1 ? 'conversation' : 'conversations'}`;
}

function formatLatestActivity(value?: string | null) {
  if (!value) return 'No recent activity';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently active';
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return 'Active now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getMembershipLabel(community: Community) {
  return community.current_user_role || (community.is_member ? 'Member' : 'Join');
}

function getCommunityCopy(community: Community, index: number) {
  const name = community.community_name || 'Community';
  const known = communityCopy[name];
  if (known) return known;
  const postCount = Number(community.post_count || 0);
  return {
    description: community.description || 'A patient-led space to share experiences, ask questions, and find support from people who understand.',
    members: typeof community.member_count === 'number' || typeof community.member_count === 'string' ? String(community.member_count) : `${8 + index}.4K`,
    posts: Number.isFinite(postCount) ? `${postCount} ${postCount === 1 ? 'conversation' : 'conversations'}` : `${32 + index * 9} conversations`,
    activity: formatLatestActivity(community.latest_activity_on),
  };
}

export const CommunityListPage = observer(({ onlyMine = false }: { onlyMine?: boolean }) => {
  const { communityStore, userStore } = useStores();
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [yourCommunities, setYourCommunities] = useState<Community[]>([]);
  const [yourCommunityCount, setYourCommunityCount] = useState(0);
  const [communityCount, setCommunityCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const loadCommunityPage = useCallback(async (nextPage: number, append: boolean, search = debouncedSearchText) => {
    if (onlyMine && !userStore.is_logged_in) {
      setCommunities([]);
      setCommunityCount(0);
      setHasMore(false);
      setPage(1);
      setLoginOpen(true);
      return;
    }

    const searchParam = search.trim();
    const result = onlyMine
      ? await communityStore.getMyCommunities({ page: nextPage, page_size: PAGE_SIZE, ...(searchParam ? { search: searchParam } : {}) })
      : await communityStore.getCommunity(nextPage, PAGE_SIZE, searchParam);
    const pageData = (result as CommunityPageResult)?.data;
    const nextCommunities = toPlainList<Community>(pageData?.results);

    setCommunities((current) => {
      if (!append) return nextCommunities;
      const seen = new Set(current.map((community) => community.id || community.community_name));
      return [...current, ...nextCommunities.filter((community) => {
        const key = community.id || community.community_name;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })];
    });
    setCommunityCount(typeof pageData?.count === 'number' ? pageData.count : nextCommunities.length);
    setHasMore(Boolean(pageData?.next));
    setPage(nextPage);
  }, [communityStore, debouncedSearchText, onlyMine, userStore.is_logged_in]);

  const loadYourCommunities = useCallback(async () => {
    if (!userStore.is_logged_in || onlyMine) {
      setYourCommunities([]);
      setYourCommunityCount(0);
      return;
    }

    const result = await communityStore.getMyCommunities({ page: 1, page_size: YOUR_COMMUNITY_PAGE_SIZE });
    const pageData = (result as CommunityPageResult)?.data;
    setYourCommunities(toPlainList<Community>(pageData?.results));
    setYourCommunityCount(typeof pageData?.count === 'number' ? pageData.count : 0);
  }, [communityStore, onlyMine, userStore.is_logged_in]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearchText(searchText.trim()), 350);
    return () => window.clearTimeout(timeout);
  }, [searchText]);

  useEffect(() => {
    setLoading(true);
    loadCommunityPage(1, false, debouncedSearchText).finally(() => setLoading(false));
  }, [debouncedSearchText, loadCommunityPage]);

  useEffect(() => {
    loadYourCommunities();
  }, [loadYourCommunities]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    await loadCommunityPage(page + 1, true);
    setLoadingMore(false);
  }, [hasMore, loadCommunityPage, loadingMore, page]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMore) return;
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMore();
    }, { rootMargin: '240px' });
    intersectionObserver.observe(node);
    return () => intersectionObserver.disconnect();
  }, [hasMore, loadMore]);

  const openCreateCommunity = () => {
    if (!userStore.is_logged_in) {
      setLoginOpen(true);
      return;
    }
    router.push('/community/create');
  };

  const visibleCommunities = communities.length ? communities : onlyMine || debouncedSearchText ? [] : sampleCommunities;
  const visibleCommunityCount = communities.length ? communityCount : onlyMine || debouncedSearchText ? 0 : sampleCommunities.length;

  return (
    <BrowsePageShell
      title={onlyMine ? 'Your communities' : 'Communities'}
      description={onlyMine ? 'Communities you own, moderate, or have joined, sorted by the latest conversations.' : 'Find people who understand what you are going through. Join a health community to share experiences, ask questions, and learn from one another.'}
      searchPlaceholder="Search by condition or topic"
      topics={topics}
      searchValue={searchText}
      onSearchChange={setSearchText}
      headerAction={<Button onClick={openCreateCommunity}><FaPlus size={17} /> Create a community</Button>}
    >
      {loading ? <CommunityGridSkeleton /> : visibleCommunities.length === 0 ? <EmptyState title={onlyMine ? 'No joined communities found' : 'No communities found'} /> : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
          <main className="min-w-0">
            {!onlyMine && yourCommunities.length > 0 && (
              <section className="mb-7">
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-[21px] font-bold tracking-[-0.02em]">Your communities</h2>
                    <p className="text-sm text-[#7a827b]">Quickly return to the conversations you follow.</p>
                  </div>
                  {yourCommunityCount > YOUR_COMMUNITY_PAGE_SIZE && (
                    <Button variant="ghost" size="sm" asChild>
                      <Link href="/community/my">
                        See all
                        <FaArrowRight size={14} />
                      </Link>
                    </Button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {yourCommunities.map((community) => {
                    const name = community.community_name || 'Community';
                    return (
                      <Link key={community.id || name} href={`/community/${encodeURIComponent(community.id || name)}`}>
                        <Card className="flex items-center gap-3 p-3 transition hover:border-[#91aa99]">
                          <img src={community.community_img || Images.communityCardImage} alt="" className="h-11 w-11 rounded-[10px] object-cover" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold">{name}</span>
                            <span className="block text-xs font-bold text-[#277455]">
                              {getMembershipLabel(community)} - {community.member_count || 0} members
                            </span>
                            <span className="block text-xs text-[#7a827b]">{formatConversationCount(community.new_conversation_count)}</span>
                            {/* {community.latest_post_preview && <span className="block truncate text-[11px] text-[#8a928a]">{community.latest_post_preview}</span>} */}
                          </span>
                          <FaChevronRight size={20} className="shrink-0 text-[#277455]" />
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            <section>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-[21px] font-bold tracking-[-0.02em]">{onlyMine ? 'All your communities' : 'Explore communities'}</h2>
                  <p className="text-sm text-[#7a827b]">{onlyMine ? 'Sorted by the latest activity across posts and discussions.' : 'Patient-led spaces for specific health experiences.'}</p>
                </div>
                <span className="shrink-0 text-sm text-[#7a827b]">{visibleCommunityCount} communities</span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {visibleCommunities.map((community, index) => {
                  const name = community.community_name || 'Community';
                  const copy = getCommunityCopy(community, index);
                  const joined = Boolean(community.is_member || community.membership_status === 'Approved');
                  return (
                    <Link key={community.id || name} href={`/community/${encodeURIComponent(community.id || name)}`}>
                      <Card className="h-full overflow-hidden transition hover:-translate-y-0.5 hover:border-[#91aa99] hover:shadow-[0_12px_28px_rgba(36,53,39,0.1)]">
                        <img src={community.community_img || Images.communityCardImage} alt={name} className="h-[122px] w-full object-cover" />
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-[17px] font-bold leading-6">{name}</h3>
                            <span className={`shrink-0 rounded-[10px] border px-3 py-1.5 text-xs font-bold ${joined ? 'border-[#0f5a3a] bg-[#0f5a3a] text-white' : 'border-[#cbd6cd] bg-white text-[#27694d]'}`}>
                              {onlyMine ? getMembershipLabel(community) : joined ? 'Joined' : 'Join'}
                            </span>
                          </div>
                          <p className="mt-3 min-h-[63px] text-xs leading-5 text-[#687068]">{copy.description}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#7a827b]">
                            <span className="inline-flex items-center gap-1"><FaUsers size={13} /> {copy.members} members</span>
                            <span className="inline-flex items-center gap-1"><FaComments size={13} /> {copy.posts}</span>
                            {onlyMine && <span>{formatConversationCount(community.new_conversation_count)}</span>}
                          </div>
                          {onlyMine && community.latest_post_preview && (
                            <p className="mt-2 truncate text-[11px] text-[#8a928a]">{community.latest_post_preview}</p>
                          )}
                          <div className="mt-3 flex items-center justify-between border-t border-[#edf0eb] pt-3 text-xs font-bold">
                            <span className="inline-flex items-center gap-1 text-[#277455]">View community <FaArrowRight size={14} /></span>
                            <span className="text-[#7a827b]">{copy.activity}</span>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
              {communities.length > 0 && <div ref={loadMoreRef} className="min-h-8" />}
              {communities.length > 0 && loadingMore && <div className="mt-5"><InlineLoadingSkeleton rows={2} /></div>}
            </section>
          </main>

          <aside className="space-y-4">
            <Card className="border-[#dce6d6] bg-[#eef3e9] p-4">
              <FaSeedling className="text-[#0f5a3a]" size={25} />
              <h2 className="mt-3 text-lg font-bold">A space to feel understood</h2>
              <p className="mt-2 text-xs leading-5 text-[#687068]">Communities are led by lived experience. Read first, join when ready, and share only what feels comfortable.</p>
            </Card>
            <Card className="p-5">
              <FaShieldAlt className="text-[#0f5a3a]" size={25} />
              <h2 className="mt-4 text-lg font-bold">Before you join</h2>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-xs leading-5 text-[#687068]">
                <li>Peer support is not medical advice.</li>
                <li>Protect personal and identifying information.</li>
                <li>Be kind across different health experiences.</li>
              </ul>
            </Card>
          </aside>
        </div>
      )}

      <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </BrowsePageShell>
  );
});
