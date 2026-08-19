'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FaArrowRight,
  FaBookOpen,
  FaBookmark,
  FaChartLine,
  FaFileAlt,
  FaHeartbeat,
  FaHome,
  FaImage,
  FaLeaf,
  FaPen,
  FaRegBookmark,
  FaShieldAlt,
  FaUsers,
  FaVideo,
} from 'react-icons/fa';
import { FaArrowTrendUp, FaHeartPulse } from 'react-icons/fa6';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useStores } from '@/models';
import { Images } from '@/public';
import { isCommunityOwner } from './community-access';
import { CreatePostDialog } from './create-post-dialog';
import { EmptyState } from './empty-state';
import { InlineLoadingSkeleton, PostListSkeleton } from './loading-skeletons';
import { LoginRequiredDialog } from './login-required-dialog';
import { PostCard } from './post-card';
import { PostDialog } from './post-dialog';
import { applyPostReaction, getPostReaction } from './post-utils';
import { ResearchSummaryDialog } from './research-summary-dialog';
import { toPlain, toPlainList } from './mst-snapshot';
import { showToast } from './toast-message';
import { sampleCommunities, samplePosts } from './sample-data';
import type { Community, Post, ResearchDetail } from './types';

const PAGE_SIZE = 10;
const SUGGESTED_COMMUNITY_PAGE_SIZE = 5;

const leftNavItems = [
  { label: 'Home', href: '/', icon: FaHome, active: true },
  { label: 'Communities', href: '/community', icon: FaUsers },
  { label: 'Research', href: '/latest-research', icon: FaBookOpen },
  { label: 'Saved', href: '/saved', icon: FaRegBookmark },
];

const trendingConversations = [
  { label: 'Heart Health', count: '1.2K', icon: FaHeartbeat },
  { label: 'Diabetes Support', count: '934', icon: FaLeaf },
  { label: 'Cancer Care', count: '812', icon: FaHeartPulse, active: true },
  { label: 'Mental Wellbeing', count: '689', icon: FaShieldAlt },
  { label: 'Arthritis', count: '512', icon: FaUsers },
  { label: 'Caregiver Support', count: '421', icon: FaHeartbeat },
  { label: 'Chronic Pain', count: '398', icon: FaFileAlt },
];

type HomePostPageResult = {
  data?: {
    count?: number;
    next?: string | null;
    results?: unknown;
  };
};

export const FeedPage = observer(() => {
  const { homeStore, communityStore, userStore } = useStores();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const debouncedSearchText = '';
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postDialogOpen, setPostDialogOpen] = useState(false);
  const [postDialogMessage, setPostDialogMessage] = useState('');
  const [selectedResearch, setSelectedResearch] = useState<ResearchDetail | null>(null);
  const [researchDialogOpen, setResearchDialogOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createMode, setCreateMode] = useState<'text' | 'photo' | 'video' | 'research'>('text');
  const [loginOpen, setLoginOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [quickPostContent, setQuickPostContent] = useState('');
  const [quickPostLoading, setQuickPostLoading] = useState(false);
  const [quickPostMessage, setQuickPostMessage] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const communities = useMemo(
    () => toPlainList<Community>(communityStore.communityData?.results),
    [communityStore.communityData?.results]
  );
  const currentUserId = userStore.loggedInUserData?.user?.id || userStore.userData?.id || '';
  const postableCommunities = useMemo(
    () =>
      (communities.length ? communities : sampleCommunities).filter((community) => {
        if (community.is_archived) return false;
        if (community.posting_paused_until) {
          const pausedUntil = new Date(community.posting_paused_until);
          if (!Number.isNaN(pausedUntil.getTime()) && pausedUntil > new Date() && !isCommunityOwner(community, currentUserId)) {
            return false;
          }
        }
        return (
          community.commmunity_type === 'Public' ||
          isCommunityOwner(community, currentUserId) ||
          community.membership_status === 'Approved'
        );
      }),
    [communities, currentUserId]
  );
  const visibleCommunities = communities.length ? communities : sampleCommunities;
  const visiblePosts = posts.length ? posts : samplePosts;
  const sharedPostId = searchParams.get('post') || '';
  const sharedResearchId = searchParams.get('research') || '';

  const replaceSharedParam = useCallback((key: 'post' | 'research', value?: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('post');
    params.delete('research');
    if (value) params.set(key, value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const openPostDialog = useCallback((post: Post, syncUrl = true) => {
    setSelectedPost(toPlain<Post>(post));
    setPostDialogMessage('');
    setPostDialogOpen(true);
    if (syncUrl && post.id) replaceSharedParam('post', post.id);
  }, [replaceSharedParam]);

  const closePostDialog = useCallback(() => {
    setPostDialogOpen(false);
    setSelectedPost(null);
    setPostDialogMessage('');
    replaceSharedParam('post', null);
  }, [replaceSharedParam]);

  const closeResearchDialog = useCallback(() => {
    setResearchDialogOpen(false);
    setSelectedResearch(null);
    replaceSharedParam('research', null);
  }, [replaceSharedParam]);

  const loadPostPage = useCallback(async (nextPage: number, append: boolean, search: string) => {
    const result = await homeStore.getPostInIdHomeData(nextPage, PAGE_SIZE, search.trim());
    const pageData = (result as HomePostPageResult)?.data;
    const nextPosts = toPlainList<Post>(pageData?.results);

    setPosts((currentPosts) => {
      if (!append) return nextPosts;
      const seen = new Set(currentPosts.map((post) => post.id || post.content));
      return [
        ...currentPosts,
        ...nextPosts.filter((post) => {
          const key = post.id || post.content;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        }),
      ];
    });
    setHasMore(Boolean(pageData?.next));
    setPage(nextPage);
  }, [homeStore]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setPosts([]);
    setHasMore(false);
    setPage(1);
    await Promise.all([
      loadPostPage(1, false, debouncedSearchText),
      communityStore.getCommunity(1, SUGGESTED_COMMUNITY_PAGE_SIZE),
    ]);
    setLoading(false);
  }, [communityStore, debouncedSearchText, loadPostPage]);

  useEffect(() => {
    const handleCreatedPost = () => {
      refresh();
    };

    window.addEventListener('talk:post-created', handleCreatedPost);
    return () => window.removeEventListener('talk:post-created', handleCreatedPost);
  }, [refresh]);

  useEffect(() => {
    communityStore.getCommunity(1, SUGGESTED_COMMUNITY_PAGE_SIZE);
  }, [communityStore]);

  useEffect(() => {
    setLoading(true);
    loadPostPage(1, false, debouncedSearchText).finally(() => setLoading(false));
  }, [debouncedSearchText, loadPostPage]);

  useEffect(() => {
    let cancelled = false;

    const openSharedPost = async () => {
      if (!sharedPostId) return;
      const existing = visiblePosts.find((post) => post.id === sharedPostId);
      if (existing) {
        openPostDialog(existing, false);
        return;
      }

      const result = await communityStore.getCommunityPostDetail(sharedPostId);
      if (cancelled) return;
      if (result?.ok) {
        openPostDialog((result as any).data as Post, false);
      } else {
        setSelectedPost(null);
        setPostDialogMessage('This post is private, unavailable, or you do not have access to it.');
        setPostDialogOpen(true);
      }
    };

    openSharedPost();

    return () => {
      cancelled = true;
    };
  }, [communityStore, openPostDialog, sharedPostId, visiblePosts]);

  useEffect(() => {
    let cancelled = false;

    const openSharedResearch = async () => {
      if (!sharedResearchId) return;
      const result = await communityStore.getResearchDetail(sharedResearchId);
      if (cancelled) return;
      if (result?.ok) {
        setSelectedResearch((result as any).data as ResearchDetail);
        setResearchDialogOpen(true);
      }
    };

    openSharedResearch();

    return () => {
      cancelled = true;
    };
  }, [communityStore, sharedResearchId]);

  const reactToPost = async (postId: string, reaction: 'Like' | 'Dislike') => {
    const currentReaction = getPostReaction(posts.find((post) => post.id === postId) || selectedPost || ({} as Post));
    const result = await communityStore.postLikeDislike({ post: postId, reaction_type: reaction });
    if (result?.ok) {
      setPosts((current) =>
        current.map((post) => (post.id === postId ? applyPostReaction(post, reaction) : post))
      );
      setSelectedPost((current) =>
        current?.id === postId ? applyPostReaction(current, reaction) : current
      );
      showToast(currentReaction === reaction ? 'Like removed.' : 'Post liked.', 'success');
    } else {
      showToast('Unable to update reaction. Please try again.', 'error');
    }
  };

  const openCreatePost = (mode: 'text' | 'photo' | 'video' | 'research' = 'text') => {
    if (!userStore.is_logged_in) {
      setLoginOpen(true);
      return;
    }
    setCreateMode(mode);
    setCreateOpen(true);
  };

  const submitQuickPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userStore.is_logged_in) {
      setLoginOpen(true);
      return;
    }
    if (!quickPostContent.trim()) {
      setQuickPostMessage('Please write something before posting.');
      return;
    }

    setQuickPostLoading(true);
    setQuickPostMessage('');
    const result = await communityStore.postInCommunityContent({
      content: quickPostContent.trim(),
      post_type: 'Individual Post',
      content_type: 'Text',
    });
    setQuickPostLoading(false);

    if (result?.ok) {
      setQuickPostContent('');
      await refresh();
      showToast('Post shared.', 'success');
    } else {
      setQuickPostMessage('Unable to create the post. Please try again.');
      showToast('Unable to create the post. Please try again.', 'error');
    }
  };

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    await loadPostPage(page + 1, true, debouncedSearchText);
    setLoadingMore(false);
  }, [debouncedSearchText, hasMore, loadPostPage, loadingMore, page]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '240px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return (
    <div className="mx-auto grid w-full max-w-[1400px] gap-5 px-4 py-4 sm:px-10 lg:h-[calc(90vh)] lg:grid-cols-[260px_minmax(0,970px)_310px] lg:overflow-hidden lg:py-6 xl:gap-4">
      <aside className="no-scrollbar hidden min-h-0 overflow-y-auto pr-1 lg:block">
        <div className="space-y-16">
          <div className="space-y-3">
            <nav className="grid gap-2 text-[15px] font-semibold text-[#59625b]">
              {leftNavItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex min-h-[52px] items-center gap-3 rounded-[10px] px-4 transition ${
                      item.active ? 'bg-[#eef2e8] !text-[#0f5a3a]' : 'hover:bg-[#f4f6f0]'
                    }`}
                  >
                    <Icon size={22} color='#0f5a3a' />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-3 px-3 text-[#59625b]">
              <FaArrowTrendUp size={17} />
              <p className="text-sm font-bold">Trending conversations</p>
            </div>
            <div className="grid gap-2">
              {trendingConversations.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[10px] px-3 text-left transition ${
                      item.active
                        ? 'bg-[#eef5ea] text-[#0f5a3a]'
                        : 'text-[#59625b] hover:bg-[#f4f6f0]'
                    }`}
                  >
                    <Icon size={18} className="shrink-0 text-[#78967f]" />
                    <span className="min-w-0 flex-1 truncate text-base font-normal">{item.label}</span>
                    <span className="rounded-[9px] bg-[#eef2e8] px-2.5 py-1 text-xs font-bold text-[#687068]">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <Link
              href="/community"
              className="mt-4 mx-3 flex min-h-[45px] items-center justify-between rounded-[12px] border border-[#d9ddd2] bg-white px-5 text-base font-bold !text-[#20231f] shadow-[0_4px_12px_rgba(36,53,39,0.04)] transition hover:border-[#bfc8ba] hover:bg-[#fdfdfb]"
            >
              <span>View all topics</span>
              <FaArrowRight size={22} className="shrink-0" />
            </Link>
          </div>
        </div>
      </aside>

      <section className="no-scrollbar min-h-0 min-w-0 overflow-y-auto lg:pr-1">
        <Card className="mb-4 rounded-[16px] p-4 shadow-none">
          <form onSubmit={submitQuickPost}>
          <div className="flex items-start gap-3">
            <img
              src={userStore.loggedInUserData?.user?.avatar || Images.default_profile_avatar}
              alt=""
              className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-[0_0_0_1px_#d9ddd2]"
            />
            <Textarea
              value={quickPostContent}
              onChange={(event) => {
                setQuickPostContent(event.target.value);
                setQuickPostMessage('');
              }}
              onFocus={() => {
                if (!userStore.is_logged_in) {
                  setLoginOpen(true);
                }
              }}
              placeholder="Your health story may help someone feel less alone."
              className="min-h-[52px] flex-1 resize-none rounded-[12px] border border-[#e6e9e2] bg-[#fbfcf8] px-4 py-3 text-[15px] font-medium text-[#20231f] shadow-none placeholder:text-[#7a827b] focus:border-[#0f5a3a]"
            />
          </div>
          {quickPostMessage && <p className="mt-2 pl-[56px] text-sm text-red-600">{quickPostMessage}</p>}
          <div className="mt-5 grid grid-cols-3 gap-2 sm:ml-[60px] sm:flex sm:items-center">
            <Button type="button" variant="outline" className="min-w-0 text-[#59625b] px-4 text-sm" onClick={() => openCreatePost('photo')}>
              <FaImage className="h-[18px] w-[18px] shrink-0" color='#59625b' />
              Photo
            </Button>
            <Button type="button" variant="outline" className="min-w-0 text-[#59625b] px-4 text-sm" onClick={() => openCreatePost('video')}>
              <FaVideo className="h-[18px] w-[18px] shrink-0" color='#59625b' />
              Video
            </Button>
            <Button type="button" variant="outline" className="min-w-0 px-4 text-[#59625b] text-sm" onClick={() => openCreatePost('research')}>
              <FaFileAlt className="h-[18px] w-[18px] shrink-0" color='#59625b' />
              Research
            </Button>
            <Button
              type="submit"
              className="col-span-3 px-6 text-sm sm:ml-auto"
              disabled={quickPostLoading || !quickPostContent.trim()}
            >
              <FaPen size={17} />
              {quickPostLoading ? 'Posting...' : 'Post'}
            </Button>
          </div>
          </form>
        </Card>

        {loading ? (
          <PostListSkeleton count={4} />
        ) : visiblePosts.length === 0 ? (
          <EmptyState title="No posts yet" description="Try another search or create a new post." />
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <PostCard
                key={post.id || post.content}
                post={post}
                variant="feed"
                onOpen={(nextPost) => openPostDialog(nextPost)}
                onReact={reactToPost}
              />
            ))}
            {posts.length > 0 && <div ref={loadMoreRef} className="min-h-8" />}
            {posts.length > 0 && loadingMore && (
              <InlineLoadingSkeleton rows={2} />
            )}
          </div>
        )}
      </section>

      <aside className="no-scrollbar min-h-0 overflow-y-auto lg:block lg:pl-1">
        <div className="space-y-6">
          <SuggestedCommunities communities={visibleCommunities} />
          <Card className="rounded-[16px] bg-[#eef5ea] p-6 shadow-none">
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-full bg-[#0f5a3a] text-white">
              <FaShieldAlt size={27} />
            </div>
            <h2 className="text-lg font-bold text-[#20231f]">Community safety</h2>
            <p className="mt-2 text-base font-bold leading-6 text-[#20231f]">
              This is peer support, not medical advice.
            </p>
            <p className="mt-3 text-sm font-normal leading-6 text-[#59625b]">
              Please be kind and respectful. Do not share personal information. In a crisis, contact your local emergency services.
            </p>
            <Link href="/community" className="mt-5 inline-flex items-center gap-3 text-base font-bold !text-[#0f5a3a]">
              Learn more about safety
              <FaArrowRight size={21} />
            </Link>
          </Card>
        </div>
      </aside>

      <PostDialog post={selectedPost} open={postDialogOpen} onClose={closePostDialog} onReact={reactToPost} notFoundMessage={postDialogMessage} />
      <ResearchSummaryDialog
        summary={selectedResearch ? {
          type: selectedResearch.evidence_type || 'Research explained',
          title: selectedResearch.title || 'Research summary',
          summary: selectedResearch.summary || selectedResearch.description || selectedResearch.content || '',
          found: selectedResearch.found || '',
          studied: selectedResearch.studied || '',
          limitations: selectedResearch.limitations || '',
          source: selectedResearch.source || '',
          research_link: selectedResearch.research_link || '',
        } : null}
        open={researchDialogOpen}
        onClose={closeResearchDialog}
      />
      <CreatePostDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        communities={postableCommunities}
        onCreated={() => {
          refresh();
          showToast(createMode === 'research' ? 'Research shared.' : 'Post shared.', 'success');
        }}
        initialMode={createMode}
      />
      <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
});

function SuggestedCommunities({ communities }: { communities: Community[] }) {
  const visibleCommunities = (communities.length ? communities : sampleCommunities).slice(0, 5);

  return (
    <Card className="rounded-[16px] p-5 shadow-none">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h3 className="max-w-[160px] text-lg font-bold leading-7 text-[#101511]">Suggested communities</h3>
        <Link href="/community" className="mt-2 text-xs font-bold leading-5 !text-[#0f5a3a]">
          View
          <br />
          all
        </Link>
      </div>

      <div className="grid gap-5">
        {visibleCommunities.map((community) => {
          const name = community.community_name || 'Community';
          const joined = Boolean(community.is_member || community.membership_status === 'Approved');
          const memberCount = community.member_count ?? 0;

          return (
            <Link
              key={community.id || name}
              href={`/community/${encodeURIComponent(community.id || name)}`}
              className="grid grid-cols-[56px_minmax(0,1fr)_60px] items-center gap-3"
            >
              <img
                src={community.community_img || Images.communityCardImage}
                alt={name}
                className="h-14 w-14 rounded-[11px] object-cover"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-[#101511]">{name}</span>
                <span className="mt-1 block text-xs text-[#59625b]">
                  {memberCount} members
                </span>
              </span>
              <span
                className={`inline-flex min-h-10 items-center justify-center rounded-[11px] text-xs font-semibold ${
                  joined
                    ? 'bg-[#0f5a3a] text-white'
                    : 'border border-[#78967f] bg-white text-[#0f5a3a]'
                }`}
              >
                {joined ? 'Joined' : 'Join'}
              </span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
