'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  FaArrowLeft,
  FaFileAlt,
  FaGlobe,
  FaHeartbeat,
  FaImage,
  FaLock,
  FaPen,
  FaSearch,
  FaTimes,
  FaVideo,
} from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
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
import { ResearchSummaryDialog } from './research-summary-dialog';
import { showToast } from './toast-message';
import { applyPostReaction, getCommunityName, getPostReaction } from './post-utils';
import { toPlain, toPlainList } from './mst-snapshot';
import type { Community, Post, ResearchDetail } from './types';

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const PAGE_SIZE = 10;
type CreatePostMode = 'text' | 'photo' | 'video' | 'research';

function displayCount(value: number | string | null | undefined) {
  return value === null || value === undefined || value === '' ? '0' : String(value);
}

type PostPageResult = {
  data?: {
    count?: number;
    next?: string | null;
    results?: unknown;
  };
};

function getErrorMessage(error: unknown) {
  if (!error) return 'Unable to create the post. Please try again.';
  if (typeof error === 'string') return error;
  if (Array.isArray(error)) return error.join(', ');
  if (typeof error === 'object') {
    return Object.entries(error as Record<string, unknown>)
      .map(([field, value]) => {
        const text = Array.isArray(value) ? value.join(', ') : String(value);
        return field === 'detail' ? text : text;
      })
      .join(' ');
  }
  return String(error);
}

export const CommunityDetailPage = observer(() => {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeValue = decodeURIComponent(String(params?.slug || ''));
  const { communityStore, userStore } = useStores();
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [postDialogMessage, setPostDialogMessage] = useState('');
  const [selectedResearch, setSelectedResearch] = useState<ResearchDetail | null>(null);
  const [researchDialogOpen, setResearchDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [detailCommunity, setDetailCommunity] = useState<Community | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createMode, setCreateMode] = useState<CreatePostMode>('text');
  const [loginOpen, setLoginOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<'Public' | 'Private'>('Public');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editMessage, setEditMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [postPage, setPostPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);
  const [postCount, setPostCount] = useState(0);
  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [membershipId, setMembershipId] = useState<string | null>(null);
  const [membershipStatus, setMembershipStatus] = useState<string | null>(null);
  const [timelineFilter, setTimelineFilter] = useState<'Latest' | 'Most helpful' | 'Research'>('Latest');
  const [quickPostContent, setQuickPostContent] = useState('');
  const [quickPostMessage, setQuickPostMessage] = useState('');
  const [quickPostLoading, setQuickPostLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const replaceSharedParam = (key: 'post' | 'research', value?: string | null) => {
    const query = new URLSearchParams(searchParams.toString());
    query.delete('post');
    query.delete('research');
    if (value) query.set(key, value);
    const nextQuery = query.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  };

  const openPostDialog = (post: Post, syncUrl = true) => {
    setSelectedPost(toPlain<Post>(post));
    setPostDialogMessage('');
    setDialogOpen(true);
    if (syncUrl && post.id) replaceSharedParam('post', post.id);
  };

  const closePostDialog = () => {
    setDialogOpen(false);
    setSelectedPost(null);
    setPostDialogMessage('');
    replaceSharedParam('post', null);
  };

  const closeResearchDialog = () => {
    setResearchDialogOpen(false);
    setSelectedResearch(null);
    replaceSharedParam('research', null);
  };

  const loadPostPage = async (communityId: string, page: number, append: boolean, search = debouncedSearchText) => {
    const filterParams =
      timelineFilter === 'Research'
        ? { content_type: 'Research' }
        : timelineFilter === 'Most helpful'
          ? { sort: 'most_helpful' }
          : { sort: 'latest' };
    const result = await communityStore.getPostInIdCommunityData(communityId, page, PAGE_SIZE, search.trim(), filterParams);
    const postPageData = (result as PostPageResult)?.data;
    const nextPosts = toPlainList<Post>(postPageData?.results);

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
    setPostCount(typeof postPageData?.count === 'number' ? postPageData.count : nextPosts.length);
    setHasMorePosts(Boolean(postPageData?.next));
    setPostPage(page);
  };

  const refresh = async (joinedOverride = hasJoined) => {
    setLoading(true);
    setPosts([]);
    setHasMorePosts(false);
    setPostPage(1);
    setPostCount(0);
    await communityStore.getCommunity();

    const listedCommunities = toPlainList<Community>(communityStore.communityData?.results);
    const listedCommunity = listedCommunities.find(
      (community) => community.id === routeValue || community.community_name === routeValue
    );
    const communityId = listedCommunity?.id || (isUuid(routeValue) ? routeValue : '');

    const detailAndUserRequests = [];
    if (communityId) detailAndUserRequests.push(communityStore.getIdSpecificCommunity(communityId));
    if (userStore.is_logged_in && !userStore.userData && !userStore.loggedInUserData) {
      detailAndUserRequests.push(userStore.getLoginUserData());
    }
    const results = await Promise.allSettled(detailAndUserRequests);

    const detailLoaded = communityId ? results.some((result) => result.status === 'fulfilled' && result.value?.ok) : false;
    const detail = detailLoaded ? toPlain<Community>(communityStore.idCommunityData) : null;
    const nextCommunity = detail?.id ? detail : listedCommunity || null;
    const nextUserId = userStore.loggedInUserData?.user?.id || userStore.userData?.id || '';
    const nextMembershipStatus = detail?.membership_status || listedCommunity?.membership_status || null;
    const nextHasJoined = Boolean(joinedOverride || nextMembershipStatus === 'Approved');
    const locked = nextCommunity?.commmunity_type === 'Private' && !isCommunityOwner(nextCommunity, nextUserId) && !nextHasJoined;

    setDetailCommunity(nextCommunity);
    setHasJoined(nextHasJoined);
    setMembershipStatus(nextMembershipStatus);
    setMembershipId(detail?.membership_id || null);
    if (communityId && !locked) {
      await loadPostPage(communityId, 1, false);
    }
    setLoading(false);
  };

  useEffect(() => {
    setHasJoined(false);
    setMembershipId(null);
    setMembershipStatus(null);
    setLeaveConfirmOpen(false);
    refresh(false);
  }, [routeValue]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearchText(searchText.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchText]);

  const communities = useMemo(() => {
    return toPlainList<Community>(communityStore.communityData?.results);
  }, [communityStore.communityData?.results]);
  const current =
    detailCommunity ||
    communities.find((community) => community.id === routeValue || community.community_name === routeValue);
  const currentName = current?.community_name || routeValue || 'Community';
  const isLoggedIn = Boolean(userStore.is_logged_in);
  const currentUser = userStore.loggedInUserData?.user || userStore.userData;
  const currentUserId = isLoggedIn ? userStore.loggedInUserData?.user?.id || userStore.userData?.id || '' : '';
  const isAdmin = isCommunityOwner(current, currentUserId);
  const isArchived = Boolean(current?.is_archived);
  const isPrivateLocked = current?.commmunity_type === 'Private' && !isAdmin && !hasJoined;
  const postingDisabled = isArchived || isPrivateLocked;
  const isPendingApproval = membershipStatus === 'Pending';
  const postCommunities = useMemo(() => {
    if (!current) return communities;
    const exists = communities.some((community) => community.id === current.id);
    return exists ? communities : [current, ...communities];
  }, [communities, current]);

  useEffect(() => {
    if (!current || editOpen) return;
    setEditName(current.community_name || '');
    setEditType(current.commmunity_type === 'Private' ? 'Private' : 'Public');
    setEditFile(null);
    setEditMessage('');
  }, [current?.id, current?.community_name, current?.commmunity_type, current?.author, editOpen]);

  useEffect(() => {
    if (!current?.id || isPrivateLocked || loading) return;
    setLoading(true);
    loadPostPage(current.id, 1, false, debouncedSearchText).finally(() => setLoading(false));
  }, [debouncedSearchText, timelineFilter]);

  const visiblePosts = useMemo(() => {
    const currentId = current?.id || '';
    return posts
      .filter((post) => {
        if (!currentId) return getCommunityName(post) === currentName;
        if (post.community && typeof post.community === 'object') {
          return post.community.id === currentId || post.community.community_name === currentName;
        }
        return post.community === currentId || post.community === currentName || getCommunityName(post) === currentName;
      });
  }, [posts, current?.id, currentName]);
  const sharedPostId = searchParams.get('post') || '';
  const sharedResearchId = searchParams.get('research') || '';

  const communityDescription = current?.description || 'No community description has been added yet.';
  const memberCount = displayCount(current?.member_count);
  const activeMemberCount = displayCount(current?.active_member_count);
  const founded = current?.created_on ? new Date(current.created_on).getFullYear().toString() : '-';
  const conversationCount = displayCount(current?.post_count ?? postCount);
  const guidelines = (current?.guidelines || '')
    .split('\n')
    .map((guideline) => guideline.replace(/^\s*\d+\.\s*/, '').trim())
    .filter(Boolean);
  const moderators = current?.moderators || [];
  const submitCommunityUpdate = async (event: FormEvent) => {
    event.preventDefault();
    if (!current?.id || !editName.trim()) return;

    const formData = new FormData();
    formData.append('community_name', editName.trim());
    formData.append('commmunity_type', editType);
    if (editFile) formData.append('community_img', editFile);

    setSaving(true);
    setEditMessage('');
    const result = await communityStore.updateCommunity(current.id, formData);
    setSaving(false);

    if (result?.ok) {
      const updated = toPlain<Community>(communityStore.idCommunityData);
      setDetailCommunity(updated?.id ? updated : current);
      await communityStore.getCommunity();
      setEditOpen(false);
      showToast('Community updated.', 'success');
    } else {
      setEditMessage('Unable to update community. Please check the details and try again.');
      showToast('Unable to update community. Please check the details and try again.', 'error');
    }
  };

  const reactToPost = async (postId: string, reaction: 'Like' | 'Dislike') => {
    if (isPrivateLocked) return;
    const currentReaction = getPostReaction(posts.find((post) => post.id === postId) || selectedPost || ({} as Post));
    const result = await communityStore.postLikeDislike({ post: postId, reaction_type: reaction });
    if (result?.ok) {
      setPosts((currentPosts) =>
        currentPosts.map((post) => (post.id === postId ? applyPostReaction(post, reaction) : post))
      );
      setSelectedPost((current) =>
        current?.id === postId ? applyPostReaction(current, reaction) : current
      );
      showToast(currentReaction === reaction ? 'Like removed.' : 'Post liked.', 'success');
    } else {
      showToast('Unable to update reaction. Please try again.', 'error');
    }
  };

  const openCreatePost = (mode: CreatePostMode = 'text') => {
    if (isArchived) {
      showToast('This community is archived and does not accept new posts.', 'error');
      return;
    }
    if (!isLoggedIn) {
      setLoginOpen(true);
      return;
    }
    setCreateMode(mode);
    setCreateOpen(true);
  };

  const submitQuickPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isArchived) {
      showToast('This community is archived and does not accept new posts.', 'error');
      return;
    }
    if (isPrivateLocked) return;
    if (!isLoggedIn) {
      setLoginOpen(true);
      return;
    }
    if (!current?.id) {
      setQuickPostMessage('Community is still loading. Please try again.');
      return;
    }
    if (!quickPostContent.trim()) {
      setQuickPostMessage('Please write something before posting.');
      return;
    }

    setQuickPostLoading(true);
    setQuickPostMessage('');
    const result = await communityStore.postInCommunityContent({
      community: current.id,
      content: quickPostContent.trim(),
      post_type: 'Community Post',
      content_type: 'Text',
    });
    setQuickPostLoading(false);

    if (result?.ok) {
      setQuickPostContent('');
      await loadPostPage(current.id, 1, false);
      showToast('Post shared.', 'success');
    } else {
      const message = getErrorMessage((result as any)?.error);
      setQuickPostMessage(message);
      showToast(message, 'error');
    }
  };

  const loadMorePosts = async () => {
    if (!current?.id || loadingMorePosts || !hasMorePosts || isPrivateLocked) return;
    const nextPage = postPage + 1;
    setLoadingMorePosts(true);
    await loadPostPage(current.id, nextPage, true);
    setLoadingMorePosts(false);
  };

  const joinCommunity = async () => {
    if (!current?.id) return;
    if (!isLoggedIn || !currentUserId) {
      setLoginOpen(true);
      return;
    }

    setJoining(true);
    const result = await communityStore.createCommunityMember(current.id, currentUserId);
    setJoining(false);

    if (result?.ok) {
      const joinedMembershipId = 'data' in result ? result.data?.id || null : null;
      const joinedStatus = 'data' in result ? result.data?.member_approval_type || 'Approved' : 'Approved';
      const approved = joinedStatus === 'Approved';
      setHasJoined(approved);
      setMembershipId(joinedMembershipId);
      setMembershipStatus(joinedStatus);
      setDetailCommunity((community) =>
        community ? { ...community, is_member: approved, membership_id: joinedMembershipId, membership_status: joinedStatus } : community
      );
      showToast(approved ? 'Joined community.' : 'Request sent for approval.', 'success');
      if (approved) {
        await loadPostPage(current.id, 1, false);
      }
    } else {
      showToast('Unable to join this community. Please try again.', 'error');
    }
  };

  const leaveCommunity = async () => {
    if (!current?.id || !membershipId) {
      setLeaveConfirmOpen(false);
      showToast('Unable to leave this community. Please refresh and try again.', 'error');
      return;
    }

    setLeaving(true);
    const result = await communityStore.deleteCommunityMember(membershipId);
    setLeaving(false);

    if (result?.ok) {
      setHasJoined(false);
      setMembershipId(null);
      setMembershipStatus(null);
      setLeaveConfirmOpen(false);
      setDetailCommunity((community) =>
        community ? { ...community, is_member: false, membership_id: null, membership_status: null } : community
      );
      showToast('Left community.', 'success');
      if (current.commmunity_type === 'Private') {
        setPosts([]);
        setPostCount(0);
        setHasMorePosts(false);
      }
    } else {
      showToast('Unable to leave this community. Please try again.', 'error');
    }
  };

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMorePosts || isPrivateLocked) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMorePosts();
        }
      },
      { rootMargin: '240px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMorePosts, loadingMorePosts, isPrivateLocked, postPage, current?.id]);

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
        setDialogOpen(true);
      }
    };

    openSharedPost();

    return () => {
      cancelled = true;
    };
  }, [sharedPostId, visiblePosts, communityStore]);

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
  }, [sharedResearchId, communityStore]);

  return (
    <div className="min-h-screen bg-[#faf9f4]">
      <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Link href="/community" className="mb-5 inline-flex items-center gap-2 text-sm font-bold !text-[#277455] hover:!text-[#0f5a3a]">
          <FaArrowLeft size={17} />
          All communities
        </Link>

        <Card className="mb-6 overflow-hidden rounded-[19px]">
          <div className="relative h-[180px] bg-[#eef2e8] sm:h-[235px]">
            <img
              src={current?.community_img || Images.communityCardImage}
              alt={currentName}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="z-10 -mt-5 flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-[20px] border-4 border-white bg-[#f0f5ec] text-[#0f5a3a] shadow-[0_8px_18px_rgba(36,53,39,0.13)]">
              <FaHeartbeat size={36} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <h1 className="text-[29px] font-bold leading-tight tracking-[-0.035em] text-[#20231f] sm:text-[32px]">
                    {currentName}
                  </h1>
                  <p className="mt-1 text-sm text-[#7a827b]">
                    {memberCount} members <span className="px-1">·</span> {conversationCount} conversations today
                  </p>
                  {isArchived && (
                    <span className="mt-2 inline-flex rounded-full border border-[#e7b4aa] bg-[#fff3ef] px-2.5 py-1 text-xs font-bold text-[#a63a2f]">
                      Archived
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap !item-end gap-2 lg:ml-auto lg:shrink-0 lg:justify-end">
                  {isAdmin ? (
                    <Button asChild variant="outline" size="md" className="!font-semibold !text-md">
                      <Link href={`/community/${encodeURIComponent(current?.id || routeValue)}/manage`}>
                        Manage community
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      size="md"
                      className={hasJoined ? 'border border-[#c23b32] bg-[#c23b32] text-white hover:bg-[#a8322b] !font-semibold !text-md' : ''}
                      onClick={hasJoined ? () => setLeaveConfirmOpen(true) : joinCommunity}
                      disabled={joining || leaving || !current?.id || isPendingApproval}
                    >
                      {joining ? 'Joining...' : leaving ? 'Leaving...' : hasJoined ? 'Leave' : isPendingApproval ? 'Pending approval' : 'Join'}
                    </Button>
                  )}
                  <Button size="md" className='!font-semibold !text-md' onClick={() => openCreatePost()} disabled={!current?.id || postingDisabled}>
                    <FaPen size={15} color='#fff' />
                    Create a post
                  </Button>
                </div>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_316px]">
          <section className="min-w-0">
            {isPrivateLocked ? (
              <Card className="flex flex-col items-center p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2e8] text-[#0f5a3a]"><FaLock size={22} /></span>
                <h2 className="mt-4 text-xl font-bold">Private community</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#687068]">
                  {isPendingApproval ? 'Your request is waiting for approval from the community owner.' : 'Join this community to view posts, create posts, comment, and react.'}
                </p>
                <Button className="mt-5" onClick={joinCommunity} disabled={joining || !current?.id || isPendingApproval}>{joining ? 'Joining...' : isPendingApproval ? 'Pending approval' : 'Join now'}</Button>
              </Card>
            ) : (
              <>
                {isArchived && (
                  <Card className="mb-5 border-[#efb8af] bg-[#fff8f5] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#a63a2f]">
                        <FaLock size={18} />
                      </span>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#963327]">This community is archived</h2>
                        <p className="mt-1 text-sm leading-6 text-[#7a5a53]">
                          Posts, photo posts, videos, and research submissions are disabled until the community is restored.
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
                <Card className="mb-5 p-4 sm:p-5">
                  <form onSubmit={submitQuickPost}>
                    <div className="flex items-start gap-3">
                      <img
                        src={currentUser?.avatar || Images.default_profile_avatar}
                        alt={currentUser?.full_name || 'Your profile'}
                        className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-[0_0_0_1px_#d9ddd2]"
                      />
                      <Textarea
                        value={quickPostContent}
                        onChange={(event) => {
                          setQuickPostContent(event.target.value);
                          setQuickPostMessage('');
                        }}
                        onFocus={() => {
                          if (!isLoggedIn) setLoginOpen(true);
                        }}
                        placeholder={`Share something with ${currentName}...`}
                        disabled={isArchived}
                        className="min-h-[52px] flex-1 resize-none rounded-[12px] border border-[#e6e9e2] bg-[#fbfcf8] px-4 py-3 text-[15px] font-medium text-[#20231f] shadow-none placeholder:text-[#7a827b] focus:border-[#0f5a3a] disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#7a827b]"
                      />
                    </div>
                    {quickPostMessage && <p className="mt-2 pl-[52px] text-sm text-red-600">{quickPostMessage}</p>}
                    <div className="mt-5 grid grid-cols-3 gap-2 sm:ml-[52px] sm:flex sm:items-center">
                      <button type="button" onClick={() => openCreatePost('photo')} disabled={isArchived} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#e6e9e2] px-3 text-sm font-bold text-[#59625b] hover:bg-[#f4f6f0] disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#9aa39a]"><FaImage className="h-[18px] w-[18px] shrink-0" /> Photo</button>
                      <button type="button" onClick={() => openCreatePost('video')} disabled={isArchived} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#e6e9e2] px-3 text-sm font-bold text-[#59625b] hover:bg-[#f4f6f0] disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#9aa39a]"><FaVideo className="h-[18px] w-[18px] shrink-0" /> Video</button>
                      <button type="button" onClick={() => openCreatePost('research')} disabled={isArchived} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#e6e9e2] px-3 text-sm font-bold text-[#59625b] hover:bg-[#f4f6f0] disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#9aa39a]"><FaFileAlt className="h-[18px] w-[18px] shrink-0" /> Research</button>
                      <Button type="submit" size="sm" className="col-span-3 w-full sm:ml-auto sm:w-auto" disabled={quickPostLoading || !current?.id || isArchived || !quickPostContent.trim()}><FaPen size={15} /> {quickPostLoading ? 'Posting...' : 'Post'}</Button>
                    </div>
                  </form>
                </Card>

                <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-[20px] font-bold tracking-[-0.025em] text-[#20231f]">Community timeline</h2>
                  <div className="flex flex-wrap justify-end gap-2">
                    <label className="flex h-10 items-center gap-2 rounded-full border border-[#e1e5de] bg-white px-3 text-[#7a827b]">
                      <FaSearch size={15} />
                      <Input value={searchText} onChange={(event) => setSearchText(event.target.value)} className="h-8 w-[200px] border-0 bg-transparent p-0 text-xs shadow-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" placeholder="Search" aria-label="Search timeline" />
                    </label>
                    <div className="no-scrollbar flex gap-2 overflow-x-auto">
                      {(['Latest', 'Most helpful', 'Research'] as const).map((filter) => (
                        <button key={filter} type="button" onClick={() => setTimelineFilter(filter)} className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-[13px] font-bold transition ${timelineFilter === filter ? 'border-[#0f5a3a] bg-[#0f5a3a] text-white' : 'border-[#e1e5de] bg-white text-[#59625b] hover:border-[#98ae9c]'}`}>
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {loading ? <PostListSkeleton count={3} compactCommunity /> : visiblePosts.length === 0 ? <EmptyState title="No posts yet" description="This community has no posts matching this view." /> : (
                  <div className="space-y-3">
                    {visiblePosts.map((post, index) => (
                      <PostCard
                        key={post.id || `${post.content || 'post'}-${index}`}
                        post={post}
                        variant="feed"
                        compactCommunity
                        onOpen={(nextPost) => openPostDialog(nextPost)}
                        onReact={reactToPost}
                        onDeleted={(postId) => setPosts((current) => current.filter((item) => item.id !== postId))}
                      />
                    ))}
                    {posts.length > 0 && <div ref={loadMoreRef} className="min-h-8" />}
                    {posts.length > 0 && loadingMorePosts && <InlineLoadingSkeleton rows={2} />}
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="space-y-4">
            <Card className="p-5">
              <h2 className="text-[17px] font-bold text-[#20231f]">About this community</h2>
              <p className="mt-3 text-sm leading-5 text-[#687068]">{communityDescription}</p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div><p className="text-[18px] font-bold text-[#277455]">{memberCount}</p><p className="text-xs text-[#7a827b]">members</p></div>
                <div><p className="text-[18px] font-bold text-[#277455]">{activeMemberCount}</p><p className="text-xs text-[#7a827b]">active members</p></div>
              </div>
              <p className="mt-5 flex items-center gap-1.5 text-xs text-[#687068]"><FaGlobe size={14} /> Global community <span>·</span> Founded {founded}</p>
            </Card>

            <Card className="p-5">
              <h2 className="text-[17px] font-bold text-[#20231f]">Community guidelines</h2>
              <ol className="mt-3 space-y-3 text-xs font-medium leading-4 text-[#687068]">
                {guidelines.length === 0 ? (
                  <li>No guidelines have been added yet.</li>
                ) : guidelines.map((guideline, index) => (
                  <li key={`${guideline}-${index}`} className="flex gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef3e9] text-xs font-bold text-[#78967f]">{index + 1}</span><span>{guideline}</span></li>
                ))}
              </ol>
            </Card>

            <Card className="p-5">
              <h2 className="text-[17px] font-bold text-[#20231f]">Moderators</h2>
              <div className="mt-4 space-y-3">
                {moderators.length === 0 ? (
                  <p className="text-sm text-[#7a827b]">No moderators assigned yet.</p>
                ) : moderators.map((moderator, index) => {
                  const user = moderator.user;
                  return (
                    <div key={moderator.membership_id || user?.id || `${user?.full_name || 'moderator'}-${index}`} className="flex items-center gap-3"><img src={user?.avatar || Images.default_profile_avatar} alt="" className="h-9 w-9 rounded-full object-cover" /><div><p className="text-sm font-bold text-[#30352f]">{user?.full_name || 'Moderator'}</p><p className="text-xs text-[#7a827b]">{moderator.role || 'Community moderator'}</p></div></div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-[17px] font-bold text-[#20231f]">Related communities</h2>
              <div className="mt-4 space-y-3">
                {communities.filter((community) => community.community_name !== currentName).slice(0, 2).map((community, index) => (
                  <Link key={community.id || `${community.community_name || 'community'}-${index}`} href={`/community/${encodeURIComponent(community.id || community.community_name || '')}`} className="flex items-center gap-3 hover:opacity-80">
                    <img src={community.community_img || Images.communityCardImage} alt="" className="h-10 w-10 rounded-[9px] object-cover" />
                    <span><span className="block text-sm font-bold text-[#30352f]">{community.community_name}</span><span className="block text-xs text-[#7a827b]">{displayCount(community.member_count)} members</span></span>
                  </Link>
                ))}
              </div>
            </Card>
          </aside>
        </div>
      </div>
      <PostDialog post={selectedPost} open={dialogOpen} onClose={closePostDialog} onReact={reactToPost} notFoundMessage={postDialogMessage} />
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
        communities={postCommunities}
        initialCommunityId={current?.id || ''}
        lockCommunity
        initialMode={createMode}
        onCreated={() => {
          refresh();
          showToast(createMode === 'research' ? 'Research shared.' : 'Post shared.', 'success');
        }}
        onError={(message) => showToast(message, 'error')}
      />
      <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />

      {leaveConfirmOpen && current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
          <div className="w-full max-w-md rounded-[16px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="font-bold text-[#20231f]">Leave community?</p>
                <p className="mt-1 text-sm leading-6 text-[#687068]">
                  You will no longer be a member of {currentName}.
                </p>
              </div>
              <button
                type="button"
                className="cursor-pointer rounded-full p-2 hover:bg-[#eef2e8]"
                onClick={() => setLeaveConfirmOpen(false)}
                aria-label="Close"
              >
                <FaTimes size={18} />
              </button>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setLeaveConfirmOpen(false)} disabled={leaving}>
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={leaveCommunity} disabled={leaving}>
                {leaving ? 'Leaving...' : 'Leave'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {editOpen && current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
          <form onSubmit={submitCommunityUpdate} className="w-full max-w-lg rounded-[16px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-bold">Edit community</p>
                <p className="text-sm text-[#687068]">Update details, visibility, or image.</p>
              </div>
              <button type="button" className="cursor-pointer rounded-full p-2 hover:bg-[#eef2e8]" onClick={() => setEditOpen(false)}>
                <FaTimes size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <Input value={editName} onChange={(event) => setEditName(event.target.value)} placeholder="Community name" />
              <label className="block text-sm font-semibold text-[#20231f]">
                <span className="mb-1 block">Community type</span>
                <Select
                  value={editType}
                  onChange={(event) => setEditType(event.target.value as 'Public' | 'Private')}
                >
                  <option value="Public">Public</option>
                  <option value="Private">Private</option>
                </Select>
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-[10px] border border-dashed border-[#d9ddd2] p-4 text-sm">
                <span className="flex items-center gap-2 text-[#687068]">
                  <FaImage size={18} />
                  {editFile ? editFile.name : 'Replace image'}
                </span>
                <Input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => setEditFile(event.target.files?.[0] || null)}
                />
              </label>
              {editMessage && <p className="text-sm text-red-600">{editMessage}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving || !editName.trim()}>{saving ? 'Saving...' : 'Save changes'}</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
});
