'use client';

import { useEffect, useState } from 'react';
import type { FormEvent, HTMLAttributes, ReactNode } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { IconType } from 'react-icons';
import {
  FaArrowLeft,
  FaArrowRight,
  FaChartBar,
  FaCheck,
  FaClock,
  FaExclamationTriangle,
  FaEye,
  FaFileSignature,
  FaFlag,
  FaHeartbeat,
  FaSearch,
  FaShieldAlt,
  FaSlidersH,
  FaTrash,
  FaUserPlus,
  FaUsers,
} from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useStores } from '@/models';
import { Images } from '@/public';
import { isCommunityOwner } from './community-access';
import { AdminWorkspaceSkeleton } from './loading-skeletons';
import { toPlain, toPlainList } from './mst-snapshot';
import { PostDialog } from './post-dialog';
import { applyPostReaction, getPostReaction } from './post-utils';
import { ResearchSummaryDialog } from './research-summary-dialog';
import { showToast } from './toast-message';
import type { Community, Post, ResearchDetail } from './types';

type AdminSection = 'overview' | 'moderation' | 'members' | 'settings';
type ModerationFilter = 'All' | 'Pending' | 'Reported' | 'Auto-flagged' | 'Approval' | 'Kept';
type MemberFilter = 'All' | 'Moderators' | 'Members' | 'Restricted';
type MemberRole = 'Owner' | 'Moderator' | 'Member' | 'Restricted';

const ADMIN_PAGE_SIZE = 10;
const MEMBER_SEARCH_DEBOUNCE_MS = 650;

type MemberRow = {
  name: string;
  meta: string;
  joined: string;
  detail: string;
  role: MemberRole;
  avatar: string;
  membershipId?: string;
};

type ModerationReport = {
  id?: string;
  targetType?: string;
  targetId?: string;
  label: string;
  person: string;
  detail: string;
  reason: string;
  quote: string;
  action: string;
  type: 'Reported' | 'Auto-flagged' | 'Approval';
  status: 'Pending' | 'Kept' | 'Removed' | 'Rejected' | 'Approved';
};

type AdminSummary = {
  pending_reviews_count?: number;
  reported_items_count?: number;
  pending_member_requests_count?: number;
  typical_response_time?: string;
  needs_attention?: Array<{
    id?: string;
    title?: string;
    detail?: string;
    action?: string;
    target_section?: AdminSection;
  }>;
  recent_activity?: Array<{
    id?: string;
    label?: string;
    created_on?: string;
    actor?: { avatar?: string | null } | null;
  }>;
};

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const toDateTimeLocal = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const getPostResearchId = (post: Post) => {
  if (typeof post.research === 'string') return post.research;
  if (typeof post.research === 'object' && post.research?.id) return post.research.id;
  return post.research_detail?.id || '';
};

const isResearchPost = (post: Post) =>
  post.content_type === 'Research' || Boolean(getPostResearchId(post) || post.research_title || post.research_link);

const getResearchDialogData = (research: ResearchDetail | null) =>
  research
    ? {
        type: research.evidence_type || 'Research explained',
        title: research.title || 'Research summary',
        summary: research.summary || research.description || research.content || '',
        found: research.found || '',
        studied: research.studied || '',
        limitations: research.limitations || '',
        source: research.source || '',
        research_link: research.research_link || '',
      }
    : null;

const navigation: Array<{ id: AdminSection; label: string; icon: IconType; badge?: string }> = [
  { id: 'overview', label: 'Overview', icon: FaChartBar },
  { id: 'moderation', label: 'Moderation', icon: FaShieldAlt },
  { id: 'members', label: 'Members', icon: FaUsers },
  { id: 'settings', label: 'Settings', icon: FaSlidersH },
];

const quickActions: Array<{ label: string; icon: IconType; target: AdminSection }> = [
  { label: 'Review reports', icon: FaFlag, target: 'moderation' },
  { label: 'Manage members', icon: FaUsers, target: 'members' },
  { label: 'Edit guidelines', icon: FaFileSignature, target: 'settings' },
];

function SectionHeading({
  title,
  description,
  right,
}: {
  title: string;
  description: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-[27px] font-bold tracking-[-0.04em] text-[#20231f]">{title}</h2>
        <p className="mt-1 text-sm text-[#7a827b]">{description}</p>
      </div>
      {right}
    </div>
  );
}

function AdminCard({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Card
      className={`rounded-[17px] shadow-[0_7px_22px_rgba(36,53,39,0.045)] ${className}`}
      {...props}
    />
  );
}

function ConfirmationDialog({
  title,
  description,
  confirmLabel,
  confirmTone = 'default',
  disabled,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  confirmTone?: 'default' | 'danger';
  disabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#17231b]/45 px-4 py-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-confirmation-title"
        className="w-full max-w-md rounded-[16px] border border-[#d9ddd2] bg-white p-5 shadow-[0_22px_70px_rgba(20,31,22,0.24)]"
      >
        <h3 id="community-confirmation-title" className="text-[20px] font-bold text-[#20231f]">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-6 text-[#59625b]">{description}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" disabled={disabled} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={disabled}
            className={
              confirmTone === 'danger'
                ? 'bg-[#a63a2f] text-white hover:bg-[#8f2f26]'
                : undefined
            }
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export const CommunityAdminWorkspace = observer(() => {
  const params = useParams();
  const router = useRouter();
  const routeValue = decodeURIComponent(String(params?.slug || ''));
  const { communityStore, userStore } = useStores();
  const [community, setCommunity] = useState<Community | null>(null);
  const [section, setSection] = useState<AdminSection>('overview');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState('');
  const [visibility, setVisibility] = useState('Public');
  const [description, setDescription] = useState('');
  const [guidelines, setGuidelines] = useState('');
  const [reviewFirstPost, setReviewFirstPost] = useState(false);
  const [reviewResearchPosts, setReviewResearchPosts] = useState(false);
  const [pausePosting, setPausePosting] = useState(false);
  const [postingPausedUntil, setPostingPausedUntil] = useState('');
  const [postingPausedReason, setPostingPausedReason] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [adminActionMessage, setAdminActionMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [adminSummary, setAdminSummary] = useState<AdminSummary | null>(null);
  const [apiMembers, setApiMembers] = useState<MemberRow[]>([]);
  const [apiModerationReports, setApiModerationReports] = useState<ModerationReport[]>([]);
  const [adminRefreshKey, setAdminRefreshKey] = useState(0);
  const [moderationFilter, setModerationFilter] = useState<ModerationFilter>('All');
  const [moderationPage, setModerationPage] = useState(1);
  const [moderationTotal, setModerationTotal] = useState(0);
  const [openingReportId, setOpeningReportId] = useState('');
  const [selectedModerationReport, setSelectedModerationReport] = useState<ModerationReport | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postDialogOpen, setPostDialogOpen] = useState(false);
  const [postDialogMessage, setPostDialogMessage] = useState('');
  const [selectedResearch, setSelectedResearch] = useState<ResearchDetail | null>(null);
  const [researchDialogOpen, setResearchDialogOpen] = useState(false);
  const [memberFilter, setMemberFilter] = useState<MemberFilter>('All');
  const [memberSearch, setMemberSearch] = useState('');
  const [debouncedMemberSearch, setDebouncedMemberSearch] = useState('');
  const [memberPage, setMemberPage] = useState(1);
  const [memberTotal, setMemberTotal] = useState(0);

  const loggedInUser = userStore.loggedInUserData?.user;
  const isLoggedIn = Boolean(userStore.is_logged_in || userStore.loggedInUserData || userStore.userData);
  const currentUserId = loggedInUser?.id || userStore.userData?.id || '';
  const currentUserName = loggedInUser?.full_name || 'there';
  const isAdmin = isCommunityOwner(community, currentUserId);
  const communityName = community?.community_name || routeValue || 'Community';

  useEffect(() => {
    if (userStore.is_logged_in === false) {
      router.replace('/login');
    }
  }, [router, userStore.is_logged_in]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!isLoggedIn) return;

      setLoading(true);
      setLoadError('');

      if (!userStore.userData && !userStore.loggedInUserData) {
        await userStore.getLoginUserData();
      }

      await communityStore.getCommunity();

      const listed = toPlainList<Community>(communityStore.communityData?.results);
      const listedCommunity = listed.find(
        (item) => item.id === routeValue || item.community_name === routeValue
      );
      const communityId = listedCommunity?.id || (isUuid(routeValue) ? routeValue : '');

      if (communityId) {
        await communityStore.getIdSpecificCommunity(communityId);
      }

      if (cancelled) return;

      const detail = toPlain<Community>(communityStore.idCommunityData);
      const nextCommunity = detail?.id ? detail : listedCommunity || null;

      if (!nextCommunity) {
        setLoadError('We could not find this community.');
      }

      setCommunity(nextCommunity);
      setName(nextCommunity?.community_name || '');
      setVisibility(nextCommunity?.commmunity_type || 'Public');
      setDescription(nextCommunity?.description || '');
      setGuidelines(
        nextCommunity?.guidelines ||
          '1. Share your experience, not a diagnosis for someone else.\n2. Respect different treatments, bodies, and recovery timelines.\n3. Protect private information and report harmful content.'
      );
      setReviewFirstPost(Boolean(nextCommunity?.review_first_post));
      setReviewResearchPosts(Boolean(nextCommunity?.review_research_posts));
      setPausePosting(Boolean(nextCommunity?.posting_paused_until));
      setPostingPausedUntil(toDateTimeLocal(nextCommunity?.posting_paused_until));
      setPostingPausedReason(nextCommunity?.posting_paused_reason || '');
      setLoading(false);
    };

    load().catch(() => {
      if (!cancelled) {
        setLoadError('Unable to load this community right now.');
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [communityStore, isLoggedIn, routeValue, userStore]);

  useEffect(() => {
    let cancelled = false;

    const loadSummary = async () => {
      if (!community?.id || !isAdmin || (section !== 'overview' && section !== 'moderation')) return;
      const result = await communityStore.getCommunityAdminSummary(community.id);
      if (!cancelled && result?.ok) {
        setAdminSummary((result as any).data as AdminSummary);
      }
    };

    loadSummary();

    return () => {
      cancelled = true;
    };
  }, [adminRefreshKey, community?.id, communityStore, isAdmin, section]);

  useEffect(() => {
    let cancelled = false;

    const loadModeration = async () => {
      if (!community?.id || !isAdmin || section !== 'moderation') return;
      const moderationParams: Record<string, any> = {
        page: moderationPage,
        page_size: ADMIN_PAGE_SIZE,
      };
      if (moderationFilter === 'Pending' || moderationFilter === 'Kept') {
        moderationParams.status = moderationFilter;
      } else if (moderationFilter !== 'All') {
        moderationParams.type = moderationFilter;
      }

      const result = await communityStore.getCommunityModeration(community.id, moderationParams);
      if (cancelled || !result?.ok) return;

      const data = (result as any).data;
      const rows = toPlainList<any>(data?.results).map((report) => ({
        id: report.id,
        targetType: report.target_type,
        targetId: report.target_id,
        label: report.reason || report.detail || 'Moderation item',
        person: report.person?.full_name || 'Community member',
        detail: report.detail || report.target_type || '',
        reason: report.reason || '',
        quote: report.quote || '',
        action: report.action_label || 'Review',
        type: (report.type || report.source || 'Reported') as ModerationReport['type'],
        status: (report.status || 'Pending') as ModerationReport['status'],
      }));
      setApiModerationReports(rows);
      setModerationTotal(typeof data?.count === 'number' ? data.count : rows.length);
    };

    loadModeration();

    return () => {
      cancelled = true;
    };
  }, [adminRefreshKey, community?.id, communityStore, isAdmin, moderationFilter, moderationPage, section]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedMemberSearch(memberSearch.trim());
    }, MEMBER_SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeout);
  }, [memberSearch]);

  useEffect(() => {
    let cancelled = false;

    const loadMembers = async () => {
      if (!community?.id || !isAdmin || (section !== 'members' && section !== 'settings')) return;
      const memberParams: Record<string, any> = {
        status: 'Approved',
        page: section === 'members' ? memberPage : 1,
        page_size: ADMIN_PAGE_SIZE,
      };
      if (section === 'members' && memberFilter !== 'All') {
        memberParams.role =
          memberFilter === 'Moderators' ? 'Moderator' : memberFilter === 'Members' ? 'Member' : 'Restricted';
      }
      if (section === 'members' && debouncedMemberSearch) {
        memberParams.search = debouncedMemberSearch;
      }

      const result = await communityStore.getCommunityMembers(community.id, memberParams);
      if (cancelled) return;
      if (!result?.ok) {
        if (section === 'members') {
          setApiMembers([]);
          setMemberTotal(0);
        }
        return;
      }

      const data = (result as any).data;
      const rows = toPlainList<any>(data?.results).map((membership) => ({
        name: membership.member_detail?.full_name || 'Community member',
        meta: membership.member_detail?.email || membership.role || 'Member',
        joined: membership.created_on ? `Joined ${new Date(membership.created_on).toLocaleDateString()}` : 'Joined',
        detail: membership.member_approval_type || 'Approved',
        role: (membership.role || 'Member') as MemberRole,
        avatar: membership.member_detail?.avatar || Images.default_profile_avatar,
        membershipId: membership.id,
      }));
      setApiMembers(rows);
      if (section === 'members') {
        setMemberTotal(typeof data?.count === 'number' ? data.count : rows.length);
      }
    };

    loadMembers();

    return () => {
      cancelled = true;
    };
  }, [
    adminRefreshKey,
    community?.id,
    communityStore,
    debouncedMemberSearch,
    isAdmin,
    memberFilter,
    memberPage,
    section,
  ]);

  const backHref = `/community/${encodeURIComponent(community?.id || routeValue)}`;
  const communityImage = community?.community_img || Images.communityCardImage;

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!community?.id || !name.trim()) return;

    setSaving(true);
    setSaveMessage(null);

    if (pausePosting && !postingPausedUntil) {
      const nextMessage = 'Choose when posting should resume.';
      setSaveMessage({ text: nextMessage, error: true });
      showToast(nextMessage, 'error');
      setSaving(false);
      return;
    }

    const formData = new FormData();
    formData.append('community_name', name.trim());
    formData.append('commmunity_type', visibility);
    formData.append('description', description.trim());
    formData.append('guidelines', guidelines.trim());

    if (imageFile) {
      formData.append('community_img', imageFile);
    }

    const result = await communityStore.updateCommunity(community.id, formData);

    const controlsResult = result?.ok && community?.id
      ? await communityStore.updateCommunityPostingControls(community.id, {
          review_first_post: reviewFirstPost,
          review_research_posts: reviewResearchPosts,
          posting_paused_until: pausePosting && postingPausedUntil ? new Date(postingPausedUntil).toISOString() : '',
          posting_paused_reason: pausePosting ? postingPausedReason.trim() : '',
        })
      : null;

    if (result?.ok && (!controlsResult || controlsResult.ok)) {
      const updated = toPlain<Community>(communityStore.idCommunityData);
      const nextCommunity = updated?.id
        ? updated
        : {
            ...community,
            community_name: name.trim(),
            commmunity_type: visibility,
            description: description.trim(),
            guidelines: guidelines.trim(),
            review_first_post: reviewFirstPost,
            review_research_posts: reviewResearchPosts,
            posting_paused_until: pausePosting && postingPausedUntil ? new Date(postingPausedUntil).toISOString() : null,
            posting_paused_reason: pausePosting ? postingPausedReason.trim() : '',
          };

      setCommunity(nextCommunity);
      setName(nextCommunity.community_name || name.trim());
      setVisibility(nextCommunity.commmunity_type || visibility);
      setDescription(nextCommunity.description || description.trim());
      setGuidelines(nextCommunity.guidelines || guidelines.trim());
      setReviewFirstPost(Boolean(nextCommunity.review_first_post));
      setReviewResearchPosts(Boolean(nextCommunity.review_research_posts));
      setPausePosting(Boolean(nextCommunity.posting_paused_until));
      setPostingPausedUntil(toDateTimeLocal(nextCommunity.posting_paused_until));
      setPostingPausedReason(nextCommunity.posting_paused_reason || '');
      setImageFile(null);
      setSaveMessage({ text: 'Community settings saved.' });
      showToast('Community settings saved.', 'success');
      await communityStore.getCommunity();
      setAdminRefreshKey((key) => key + 1);
    } else {
      const nextMessage = 'Unable to update community. Please check your details and try again.';
      setSaveMessage({ text: nextMessage, error: true });
      showToast(nextMessage, 'error');
    }

    setSaving(false);
  };

  const handleModerationAction = async (moderationId: string, status: 'Kept' | 'Removed' | 'Approved') => {
    const action = status === 'Removed' ? 'remove_post' : status === 'Approved' ? 'approve_post' : 'keep_post';
    const result = await communityStore.updateCommunityModeration(moderationId, { status, action });
    setAdminActionMessage(
      result?.ok
        ? { text: 'Moderation item updated.' }
        : { text: 'Unable to update moderation item.', error: true }
    );
    showToast(result?.ok ? 'Moderation item updated.' : 'Unable to update moderation item.', result?.ok ? 'success' : 'error');
    if (result?.ok) setAdminRefreshKey((key) => key + 1);
  };

  const handleOpenModerationDetails = async (report: ModerationReport) => {
    if (!report.targetId) {
      const nextMessage = 'This moderation item does not include a content reference.';
      setAdminActionMessage({ text: nextMessage, error: true });
      showToast(nextMessage, 'error');
      return;
    }

    const reportKey = report.id || report.targetId;
    const targetType = String(report.targetType || '').toLowerCase();
    setOpeningReportId(reportKey);
    setSelectedModerationReport(report);
    setAdminActionMessage(null);

    try {
      if (targetType.includes('research')) {
        const result = await communityStore.getResearchDetail(report.targetId);
        if (result?.ok) {
          setSelectedResearch((result as any).data as ResearchDetail);
          setResearchDialogOpen(true);
        } else {
          const nextMessage = 'Unable to open this research item.';
          setAdminActionMessage({ text: nextMessage, error: true });
          showToast(nextMessage, 'error');
        }
        return;
      }

      if (targetType.includes('post')) {
        const result = await communityStore.getCommunityPostDetail(report.targetId);
        if (!result?.ok) {
          setSelectedPost(null);
          setPostDialogMessage('This post is private, unavailable, or you do not have access to it.');
          setPostDialogOpen(true);
          return;
        }

        const post = toPlain<Post>((result as any).data);
        const researchId = post ? getPostResearchId(post) : '';
        if (post && isResearchPost(post) && researchId) {
          const researchResult = await communityStore.getResearchDetail(researchId);
          if (researchResult?.ok) {
            setSelectedResearch((researchResult as any).data as ResearchDetail);
            setResearchDialogOpen(true);
            return;
          }
        }

        setSelectedPost(post || null);
        setPostDialogMessage('');
        setPostDialogOpen(true);
        return;
      }

      const nextMessage = 'Details are available for reported posts and research items.';
      setAdminActionMessage({ text: nextMessage, error: true });
      showToast(nextMessage, 'error');
    } finally {
      setOpeningReportId('');
    }
  };

  const closeModerationPostDialog = () => {
    setPostDialogOpen(false);
    setSelectedPost(null);
    setPostDialogMessage('');
    setSelectedModerationReport(null);
  };

  const closeModerationResearchDialog = () => {
    setResearchDialogOpen(false);
    setSelectedResearch(null);
    setSelectedModerationReport(null);
  };

  const reactToModerationPost = async (postId: string, reaction: 'Like' | 'Dislike') => {
    const currentReaction = getPostReaction(selectedPost || ({} as Post));
    const result = await communityStore.postLikeDislike({ post: postId, reaction_type: reaction });
    if (result?.ok) {
      setSelectedPost((current) =>
        current?.id === postId ? applyPostReaction(current, reaction) : current
      );
      showToast(currentReaction === reaction ? 'Like removed.' : 'Post liked.', 'success');
    } else {
      showToast('Unable to update reaction. Please try again.', 'error');
    }
  };

  const handleRoleChange = async (membershipId: string, role: 'Moderator' | 'Member' | 'Restricted') => {
    const result = await communityStore.updateCommunityMemberRole(membershipId, role);
    setAdminActionMessage(
      result?.ok ? { text: 'Member role updated.' } : { text: 'Unable to update member role.', error: true }
    );
    showToast(result?.ok ? 'Member role updated.' : 'Unable to update member role.', result?.ok ? 'success' : 'error');
    if (result?.ok) setAdminRefreshKey((key) => key + 1);
  };

  const handleTransferOwnership = async (membershipId: string) => {
    if (!community?.id) return false;
    const result = await communityStore.transferCommunityOwnership(community.id, membershipId);
    setAdminActionMessage(
      result?.ok
        ? { text: 'Ownership transferred.' }
        : { text: 'Unable to transfer ownership.', error: true }
    );
    showToast(result?.ok ? 'Ownership transferred.' : 'Unable to transfer ownership.', result?.ok ? 'success' : 'error');
    if (result?.ok) setAdminRefreshKey((key) => key + 1);
    return Boolean(result?.ok);
  };

  const handleArchiveToggle = async () => {
    if (!community?.id) return false;
    const nextArchived = !community.is_archived;
    const result = await communityStore.archiveCommunity(community.id, nextArchived);
    setAdminActionMessage(
      result?.ok
        ? { text: nextArchived ? 'Community archived.' : 'Community restored.' }
        : { text: 'Unable to update archive status.', error: true }
    );
    showToast(
      result?.ok ? (nextArchived ? 'Community archived.' : 'Community restored.') : 'Unable to update archive status.',
      result?.ok ? 'success' : 'error'
    );
    if (result?.ok) {
      const updated = toPlain<Community>(communityStore.idCommunityData);
      setCommunity(updated?.id ? updated : { ...community, is_archived: nextArchived });
      setAdminRefreshKey((key) => key + 1);
    }
    return Boolean(result?.ok);
  };

  const moderationPendingCount = adminSummary?.pending_reviews_count ?? 0;
  const navigationItems = navigation.map((item) =>
    item.id === 'moderation'
      ? { ...item, badge: moderationPendingCount > 0 ? String(moderationPendingCount) : undefined }
      : item
  );

  if (!isLoggedIn || loading) {
    return <AdminWorkspaceSkeleton />;
  }

  if (loadError || !community) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#faf9f4] p-6">
        <div className="text-center">
          <p className="text-lg font-bold text-[#20231f]">{loadError || 'Community not found'}</p>
          <Link href="/community" className="mt-4 inline-flex font-bold text-[#277455]">
            Back to communities
          </Link>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#faf9f4] p-6">
        <div className="text-center">
          <p className="text-lg font-bold text-[#20231f]">
            Only the community owner can manage this space.
          </p>
          <Link href={backHref} className="mt-4 inline-flex font-bold text-[#277455]">
            Back to {communityName}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f4] px-4 py-7 text-[#20231f] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1280px]">
        <Link
          href={backHref}
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold !text-[#277455] hover:!text-[#0f5a3a]"
        >
          <FaArrowLeft size={17} /> Back to {communityName}
        </Link>

        <AdminCard className="mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-[17px] bg-[#eef3e9] text-[#0f5a3a]">
            {community.community_img ? (
              <img src={communityImage} alt="" className="h-full w-full object-cover" />
            ) : (
              <FaHeartbeat size={30} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-[28px] font-bold tracking-[-0.04em] sm:text-[31px]">
              {communityName} admin
            </h1>
            <p className="text-sm text-[#7a827b]">
              Community owner workspace - Manage your community
            </p>
          </div>

          <Button asChild variant="outline" className="shrink-0">
            <Link href={backHref}>
              <FaEye size={17} /> View community
            </Link>
          </Button>
        </AdminCard>

        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[17px] border border-[#d9ddd2] bg-white p-3 shadow-[0_7px_22px_rgba(36,53,39,0.045)]">
            <nav aria-label="Community management sections" className="space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-left text-sm !font-bold transition ${
                      active
                        ? 'bg-[#eef3e9] text-[#0f5a3a]'
                        : 'text-[#59625b] hover:bg-[#f5f7f2]'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={19} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="rounded-full bg-[#f9e8db] px-2 py-0.5 text-xs text-[#a96747]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="min-w-0">
            {section === 'overview' && (
              <OverviewSection
                communityName={communityName}
                userName={currentUserName}
                summary={adminSummary}
                onNavigate={setSection}
              />
            )}
            {adminActionMessage && (
              <div
                className={`mb-4 rounded-[12px] border px-4 py-3 text-sm font-bold ${
                  adminActionMessage.error
                    ? 'border-[#efb8af] bg-[#fff5f2] text-[#a63a2f]'
                    : 'border-[#cfe1c8] bg-[#f2f7ef] text-[#277455]'
                }`}
              >
                {adminActionMessage.text}
              </div>
            )}
            {section === 'moderation' && (
              <ModerationSection
                reports={apiModerationReports}
                activeFilter={moderationFilter}
                page={moderationPage}
                pageSize={ADMIN_PAGE_SIZE}
                total={moderationTotal}
                onFilterChange={(filter) => {
                  setModerationFilter(filter);
                  setModerationPage(1);
                }}
                onPageChange={setModerationPage}
                onModerationAction={handleModerationAction}
                onOpenDetails={handleOpenModerationDetails}
                openingReportId={openingReportId}
              />
            )}
            {section === 'members' && (
              <MembersSection
                rows={apiMembers}
                activeFilter={memberFilter}
                search={memberSearch}
                page={memberPage}
                pageSize={ADMIN_PAGE_SIZE}
                total={memberTotal}
                onFilterChange={(filter) => {
                  setMemberFilter(filter);
                  setMemberPage(1);
                }}
                onSearchChange={(search) => {
                  setMemberSearch(search);
                  setMemberPage(1);
                }}
                onPageChange={setMemberPage}
                onRoleChange={handleRoleChange}
              />
            )}
            {section === 'settings' && (
              <SettingsSection
                community={community}
                communityName={communityName}
                name={name}
                visibility={visibility}
                description={description}
                guidelines={guidelines}
                reviewFirstPost={reviewFirstPost}
                reviewResearchPosts={reviewResearchPosts}
                pausePosting={pausePosting}
                postingPausedUntil={postingPausedUntil}
                postingPausedReason={postingPausedReason}
                members={apiMembers}
                imageFile={imageFile}
                saving={saving}
                saveMessage={saveMessage}
                onNameChange={setName}
                onVisibilityChange={setVisibility}
                onDescriptionChange={setDescription}
                onGuidelinesChange={setGuidelines}
                onReviewFirstPostChange={setReviewFirstPost}
                onReviewResearchPostsChange={setReviewResearchPosts}
                onPausePostingChange={setPausePosting}
                onPostingPausedUntilChange={setPostingPausedUntil}
                onPostingPausedReasonChange={setPostingPausedReason}
                onImageChange={setImageFile}
                onSave={saveSettings}
                onTransferOwnership={handleTransferOwnership}
                onArchiveToggle={handleArchiveToggle}
              />
            )}
          </section>
        </div>
      </div>
      <PostDialog
        post={selectedPost}
        open={postDialogOpen}
        onClose={closeModerationPostDialog}
        onReact={reactToModerationPost}
        notFoundMessage={postDialogMessage}
        moderationContext={selectedModerationReport ? {
          label: selectedModerationReport.label,
          reason: selectedModerationReport.reason,
          detail: selectedModerationReport.detail,
        } : null}
      />
      <ResearchSummaryDialog
        summary={getResearchDialogData(selectedResearch)}
        open={researchDialogOpen}
        onClose={closeModerationResearchDialog}
        moderationContext={selectedModerationReport ? {
          label: selectedModerationReport.label,
          reason: selectedModerationReport.reason,
          detail: selectedModerationReport.detail,
        } : null}
      />
    </main>
  );
});

function OverviewSection({
  communityName,
  userName,
  summary,
  onNavigate,
}: {
  communityName: string;
  userName: string;
  summary: AdminSummary | null;
  onNavigate: (section: AdminSection) => void;
}) {
  const stats = [
    { icon: FaShieldAlt, number: String(summary?.pending_reviews_count ?? 0), label: 'pending reviews', tone: 'bg-[#fbede3] text-[#a96747]' },
    { icon: FaFlag, number: String(summary?.reported_items_count ?? 0), label: 'member reports', tone: 'bg-[#fbede3] text-[#a96747]' },
    { icon: FaUserPlus, number: String(summary?.pending_member_requests_count ?? 0), label: 'member requests', tone: 'bg-[#eef3e9] text-[#0f5a3a]' },
    { icon: FaClock, number: summary?.typical_response_time || '-', label: 'typical response time', tone: 'bg-[#eef3e9] text-[#0f5a3a]' },
  ];
  const visibleAttentionItems = (summary?.needs_attention || []).map((item) => ({
      icon: item.target_section === 'members' ? FaUsers : FaExclamationTriangle,
      title: item.title || 'Needs attention',
      detail: item.detail || '',
      action: item.action || 'Review',
      target: item.target_section || 'moderation',
    }));
  const visibleActivity = summary?.recent_activity || [];

  return (
    <>
      <SectionHeading
        title={`Good morning, ${userName}`}
        description={`Here is what needs attention in ${communityName} today.`}
        right={<span className="text-sm text-[#7a827b]">Updated just now</span>}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <AdminCard key={stat.label} className="p-5">
              <span
                className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-[11px] ${stat.tone}`}
              >
                <Icon size={20} />
              </span>
              <p className="text-[25px] font-bold">{stat.number}</p>
              <p className="text-sm text-[#7a827b]">{stat.label}</p>
            </AdminCard>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <AdminCard className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#edf0ea] p-5">
            <div>
              <h3 className="text-[19px] font-bold">Needs attention</h3>
              <p className="text-sm text-[#7a827b]">Ordered by urgency</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('moderation')}
              className="text-sm font-bold text-[#59625b]"
            >
              View queue
            </button>
          </div>

          <div>
            {visibleAttentionItems.length === 0 ? (
              <div className="p-5 text-sm text-[#7a827b]">No items need attention right now.</div>
            ) : visibleAttentionItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3 border-b border-[#edf0ea] p-4 last:border-0"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#fbede3] text-[#a96747]">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="text-xs text-[#7a827b]">{item.detail}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="!font-semibold !text-[#0f5a3a]"
                    size="sm"
                    onClick={() => onNavigate(item.target)}
                  >
                    {item.action}
                  </Button>
                </div>
              );
            })}
          </div>
        </AdminCard>

        <div className="space-y-5">
          <AdminCard className="p-5">
            <h3 className="text-[19px] font-bold">Quick actions</h3>
            <p className="mb-4 text-sm text-[#7a827b]">Common admin tasks</p>

            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  type="button"
                  key={action.label}
                  onClick={() => onNavigate(action.target)}
                  className="mb-2 flex min-h-12 w-full items-center gap-2 rounded-[11px] bg-[#f2f6ee] px-4 text-left font-bold text-[#277455] last:mb-0"
                >
                  <Icon size={18} />
                  <span className="flex-1 !font-semibold">{action.label}</span>
                  <FaArrowRight size={18} />
                </button>
              );
            })}
          </AdminCard>

          <AdminCard className="p-5">
            <h3 className="text-[19px] font-bold">Recent activity</h3>
            <p className="mb-4 text-sm text-[#7a827b]">Actions by your moderator team</p>

            {visibleActivity.length === 0 ? (
              <p className="border-t border-[#edf0ea] py-3 text-sm text-[#7a827b]">No recent activity yet.</p>
            ) : visibleActivity.map((activity) => (
              <div
                key={activity.id || activity.label}
                className="flex items-center gap-3 border-t border-[#edf0ea] py-3 first:border-0"
              >
                <img
                  src={activity.actor?.avatar || Images.default_profile_avatar}
                  alt=""
                  className="h-9 w-9 rounded-full object-cover"
                />
                <div>
                  <p className="text-xs font-bold">{activity.label}</p>
                  <p className="text-xs text-[#7a827b]">
                    {activity.created_on ? new Date(activity.created_on).toLocaleString() : ''}
                  </p>
                </div>
              </div>
            ))}
          </AdminCard>
        </div>
      </div>
    </>
  );
}

function ModerationSection({
  reports,
  activeFilter,
  page,
  pageSize,
  total,
  onFilterChange,
  onPageChange,
  onModerationAction,
  onOpenDetails,
  openingReportId,
}: {
  reports: ModerationReport[];
  activeFilter: ModerationFilter;
  page: number;
  pageSize: number;
  total: number;
  onFilterChange: (filter: ModerationFilter) => void;
  onPageChange: (page: number) => void;
  onModerationAction: (moderationId: string, status: 'Kept' | 'Removed' | 'Approved') => void;
  onOpenDetails: (report: ModerationReport) => void;
  openingReportId: string;
}) {
  const filters: ModerationFilter[] = ['All', 'Pending', 'Reported', 'Auto-flagged', 'Approval', 'Kept'];

  return (
    <>
      <SectionHeading
        title="Moderation queue"
        description="Review reports and automated safety flags with context."
        right={<span className="text-sm text-[#7a827b]">{reports.filter((report) => report.status === 'Pending').length} awaiting review</span>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = activeFilter === filter;

          return (
            <button
              type="button"
              key={filter}
              onClick={() => onFilterChange(filter)}
              className={`rounded-full border px-4 py-2 text-sm font-bold ${
                active
                  ? 'border-[#0f5a3a] bg-[#0f5a3a] text-white'
                  : 'border-[#d9ddd2] bg-white text-[#687068]'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {reports.length === 0 ? (
          <AdminCard className="p-6 text-center text-sm text-[#7a827b]">
            No moderation items match this filter.
          </AdminCard>
        ) : reports.map((report) => {
          const isJoinRequest = report.targetType === 'Join Request';
          const reportKey = report.id || report.targetId || report.label;
          const targetType = String(report.targetType || '').toLowerCase();
          const canOpenDetails = Boolean(report.targetId) && (targetType.includes('post') || targetType.includes('research'));
          const openingDetails = openingReportId === reportKey;
          const approveStatus = report.type === 'Approval' ? 'Approved' : 'Kept';
          const removeLabel = isJoinRequest
            ? 'Reject request'
            : `Remove ${report.action.includes('reply') ? 'reply' : 'post'}`;

          return (
          <AdminCard key={report.id || report.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-bold text-[#a96747]">
                <FaFlag size={16} />
                {report.label}
              </p>
              <span className="rounded-full bg-[#fbede3] px-3 py-1 text-xs font-bold text-[#a96747]">
                {report.status === 'Pending' ? 'Needs review' : report.status}
              </span>
            </div>

            <p className="mt-2 text-xs font-bold text-[#7a827b]">
              {report.type} - {report.targetType || 'Item'}
            </p>
            {report.reason && (
              <p className="mt-3 rounded-[10px] border border-[#f0ded4] bg-[#fff8f4] px-3 py-2 text-sm leading-5 text-[#8b563e]">
                <span className="font-bold">Reason: </span>
                {report.reason}
              </p>
            )}

            <div className="mt-4 flex items-center gap-3">
              <img
                src={Images.default_profile_avatar}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-bold">{report.person}</p>
                <p className="text-xs text-[#7a827b]">{report.detail}</p>
              </div>
            </div>

            <p className="mt-4 rounded-[11px] bg-[#f2f6ee] p-4 text-sm leading-6 text-[#59625b]">
              {report.quote}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#edf0ea] pt-4">
              <Button
                size="sm"
                disabled={!report.id || report.status !== 'Pending'}
                onClick={() => report.id && onModerationAction(report.id, approveStatus)}
              >
                <FaCheck size={16} /> {report.action}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="!text-[#a96747]"
                disabled={!report.id || report.status !== 'Pending'}
                onClick={() => report.id && onModerationAction(report.id, 'Removed')}
              >
                <FaTrash size={16} /> {removeLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="ml-auto !text-[#687068]"
                disabled={!canOpenDetails || openingDetails}
                onClick={() => onOpenDetails(report)}
              >
                <FaEye size={16} />
                {openingDetails ? 'Opening...' : 'Open details'}
              </Button>
            </div>
          </AdminCard>
        );
        })}
      </div>
      <PaginationControls
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
      />
    </>
  );
}

function MembersSection({
  rows,
  activeFilter,
  search,
  page,
  pageSize,
  total,
  onFilterChange,
  onSearchChange,
  onPageChange,
  onRoleChange,
}: {
  rows: MemberRow[];
  activeFilter: MemberFilter;
  search: string;
  page: number;
  pageSize: number;
  total: number;
  onFilterChange: (filter: MemberFilter) => void;
  onSearchChange: (search: string) => void;
  onPageChange: (page: number) => void;
  onRoleChange: (membershipId: string, role: 'Moderator' | 'Member' | 'Restricted') => void;
}) {
  const filters: MemberFilter[] = ['All', 'Moderators', 'Members', 'Restricted'];

  return (
    <>
      <SectionHeading
        title="Members"
        description="Search the community and manage access or moderator roles."
        right={<span className="text-sm text-[#7a827b]">{rows.length} loaded members</span>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-11 max-w-[390px] flex-1 items-center gap-2 rounded-[11px] border border-[#d9ddd2] bg-white px-4 text-[#687068]">
          <FaSearch size={18} />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 border-0 p-0 shadow-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="Search members"
            aria-label="Search members"
          />
        </label>

        <div className="flex gap-2 overflow-x-auto">
          {filters.map((filter) => {
            const active = activeFilter === filter;

            return (
              <button
                type="button"
                key={filter}
                onClick={() => onFilterChange(filter)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${
                  active
                    ? 'border-[#0f5a3a] bg-[#0f5a3a] text-white'
                    : 'border-[#d9ddd2] bg-white text-[#687068]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      <AdminCard className="overflow-hidden">
        <div>
          {rows.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#7a827b]">
              No members match this view.
            </div>
          ) : rows.map((row) => {
            const isOwner = row.role === 'Owner';

            return (
              <div
                key={row.membershipId || row.name}
                className="grid gap-3 border-b border-[#edf0ea] p-4 last:border-0 sm:grid-cols-[minmax(0,1.2fr)_minmax(150px,0.8fr)_150px_90px] sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <img src={row.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-bold">{row.name}</p>
                    <p className="text-xs text-[#7a827b]">{row.meta}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-bold">{row.joined}</p>
                  <p className="text-xs text-[#7a827b]">{row.detail}</p>
                </div>

                <select
                  defaultValue={row.role}
                  disabled={isOwner}
                  aria-label={`${row.name} role`}
                  onChange={(event) => {
                    if (row.membershipId) {
                      onRoleChange(row.membershipId, event.target.value as 'Moderator' | 'Member' | 'Restricted');
                    }
                  }}
                  className="h-11 rounded-[10px] border border-[#d9ddd2] bg-white px-3 text-sm font-bold disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#7a827b]"
                >
                  {isOwner ? (
                    <option value="Owner">Owner</option>
                  ) : (
                    <>
                      <option value="Moderator">Moderator</option>
                      <option value="Member">Member</option>
                      <option value="Restricted">Restricted</option>
                    </>
                  )}
                </select>

                <button type="button" className="text-left text-sm font-bold text-[#687068] sm:text-center">
                  View profile
                </button>
              </div>
            );
          })}
        </div>
      </AdminCard>
      <PaginationControls
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
      />
    </>
  );
}

function PaginationControls({
  page,
  pageSize,
  total,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-[14px] border border-[#d9ddd2] bg-white px-4 py-3 text-sm text-[#687068] sm:flex-row sm:items-center sm:justify-between">
      <span>
        Showing {start}-{end} of {total}
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          Previous
        </Button>
        <span className="px-2 text-xs font-bold text-[#59625b]">
          Page {page} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function SettingsSection({
  community,
  communityName,
  name,
  visibility,
  description,
  guidelines,
  reviewFirstPost,
  reviewResearchPosts,
  pausePosting,
  postingPausedUntil,
  postingPausedReason,
  members,
  imageFile,
  saving,
  saveMessage,
  onNameChange,
  onVisibilityChange,
  onDescriptionChange,
  onGuidelinesChange,
  onReviewFirstPostChange,
  onReviewResearchPostsChange,
  onPausePostingChange,
  onPostingPausedUntilChange,
  onPostingPausedReasonChange,
  onImageChange,
  onSave,
  onTransferOwnership,
  onArchiveToggle,
}: {
  community: Community;
  communityName: string;
  name: string;
  visibility: string;
  description: string;
  guidelines: string;
  reviewFirstPost: boolean;
  reviewResearchPosts: boolean;
  pausePosting: boolean;
  postingPausedUntil: string;
  postingPausedReason: string;
  members: MemberRow[];
  imageFile: File | null;
  saving: boolean;
  saveMessage: { text: string; error?: boolean } | null;
  onNameChange: (value: string) => void;
  onVisibilityChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onGuidelinesChange: (value: string) => void;
  onReviewFirstPostChange: (value: boolean) => void;
  onReviewResearchPostsChange: (value: boolean) => void;
  onPausePostingChange: (value: boolean) => void;
  onPostingPausedUntilChange: (value: string) => void;
  onPostingPausedReasonChange: (value: string) => void;
  onImageChange: (file: File | null) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onTransferOwnership: (membershipId: string) => Promise<boolean> | boolean;
  onArchiveToggle: () => Promise<boolean> | boolean;
}) {
  const transferCandidates = members.filter((member) => member.role !== 'Owner' && member.membershipId);
  const [selectedTransferId, setSelectedTransferId] = useState('');
  const [pendingTransfer, setPendingTransfer] = useState<MemberRow | null>(null);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [ownershipBusy, setOwnershipBusy] = useState(false);
  const [ownershipMessage, setOwnershipMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const selectedTransferMember = transferCandidates.find((member) => member.membershipId === selectedTransferId) || null;

  const confirmTransfer = async () => {
    if (!pendingTransfer?.membershipId) return;
    setOwnershipBusy(true);
    setOwnershipMessage(null);
    let ok = false;
    try {
      ok = await onTransferOwnership(pendingTransfer.membershipId);
    } finally {
      setOwnershipBusy(false);
    }
    if (ok) {
      setOwnershipMessage({ text: `Ownership transferred to ${pendingTransfer.name}.` });
      setSelectedTransferId('');
      setPendingTransfer(null);
      return;
    }
    setOwnershipMessage({ text: 'Unable to transfer ownership. Please try again.', error: true });
  };

  const confirmArchive = async () => {
    setOwnershipBusy(true);
    setOwnershipMessage(null);
    const wasArchived = community.is_archived;
    let ok = false;
    try {
      ok = await onArchiveToggle();
    } finally {
      setOwnershipBusy(false);
    }
    if (ok) {
      setOwnershipMessage({ text: wasArchived ? 'Community restored.' : 'Community archived.' });
      setArchiveDialogOpen(false);
      return;
    }
    setOwnershipMessage({ text: 'Unable to update archive status. Please try again.', error: true });
  };

  return (
    <>
      <SectionHeading
        title="Community settings"
        description="Keep the community identity and visibility clear."
      />

      <form onSubmit={onSave} className="space-y-4">
        <AdminCard className="p-5 sm:p-6">
          <h3 className="text-[19px] font-bold">Community identity</h3>
          <p className="mt-1 text-sm text-[#7a827b]">
            What members see when they discover {communityName}.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-bold">
              Community name
              <Input
                value={name}
                onChange={(event) => onNameChange(event.target.value)}
                className="mt-2 !font-normal"
                required
              />
            </label>

            <label className="block text-sm font-bold">
              Visibility
              <select
                value={visibility}
                onChange={(event) => onVisibilityChange(event.target.value)}
                className="mt-2 h-11 w-full rounded-[10px] border border-[#d9ddd2] bg-white px-4 text-sm !font-normal outline-none focus:border-[#0f5a3a]"
              >
                <option value="Public">Public - anyone can read</option>
                <option value="Private">Private - members only</option>
                <option value="Restricted">Restricted - approved members</option>
              </select>
            </label>
          </div>

          <label className="mt-4 block text-sm font-bold">
            Description
            <Textarea
              value={description}
              onChange={(event) => onDescriptionChange(event.target.value)}
              className="mt-2 min-h-32 resize-y !font-normal"
              placeholder="Describe what members can expect from this community."
            />
          </label>

          <label className="mt-4 block text-sm font-bold">
            Community image
            <span className="mt-2 flex cursor-pointer items-center justify-between rounded-[10px] border border-dashed border-[#d9ddd2] bg-[#fbfcf9] p-3 text-sm font-normal text-[#687068]">
              <span className="flex items-center gap-3">
                <img
                  src={community.community_img || Images.communityCardImage}
                  alt=""
                  className="h-10 w-10 rounded-[9px] object-cover"
                />
                {imageFile ? imageFile.name : 'Choose a new image'}
              </span>
              <span className="font-bold text-[#277455]">Browse</span>
              <Input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => onImageChange(event.target.files?.[0] || null)}
              />
            </span>
          </label>
        </AdminCard>

        <AdminCard className="p-5 sm:p-6">
          <h3 className="text-[19px] font-bold">Posting controls</h3>
          <p className="mt-1 text-sm text-[#7a827b]">
            Decide which community posts should be reviewed before members see them.
          </p>

          <div className="mt-4 divide-y divide-[#edf0ea]">
            {[
              {
                label: "Review every new member's first post",
                checked: reviewFirstPost,
                onChange: onReviewFirstPostChange,
                detail: 'First contributions enter the moderation queue as Approval items.',
              },
              {
                label: 'Review research links before publication',
                checked: reviewResearchPosts,
                onChange: onReviewResearchPostsChange,
                detail: 'Research posts enter the moderation queue before they appear in feeds.',
              },
            ].map((control) => (
              <label
                key={control.label}
                className="flex items-start gap-3 py-4 text-sm first:pt-0"
              >
                <input
                  type="checkbox"
                  checked={control.checked}
                  onChange={(event) => control.onChange(event.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#0f5a3a]"
                />
                <span>
                  <span className="block font-bold">{control.label}</span>
                  <span className="text-xs text-[#7a827b]">{control.detail}</span>
                </span>
              </label>
            ))}

            <div className="space-y-4 py-4">
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={pausePosting}
                  onChange={(event) => onPausePostingChange(event.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#0f5a3a]"
                />
                <span>
                  <span className="block font-bold">Pause new posts</span>
                  <span className="text-xs text-[#7a827b]">
                    Temporarily hide this community from create-post community selection and block new member posts.
                  </span>
                </span>
              </label>

              <div className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                <label className="block text-sm font-bold">
                  Pause posts until
                  <Input
                    type="datetime-local"
                    value={postingPausedUntil}
                    onChange={(event) => onPostingPausedUntilChange(event.target.value)}
                    disabled={!pausePosting}
                    className="mt-2 !font-normal disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#7a827b]"
                  />
                </label>

                <label className="block text-sm font-bold">
                  Pause reason
                  <Input
                    value={postingPausedReason}
                    onChange={(event) => onPostingPausedReasonChange(event.target.value)}
                    disabled={!pausePosting}
                    className="mt-2 !font-normal disabled:cursor-not-allowed disabled:bg-[#f5f7f2] disabled:text-[#7a827b]"
                    placeholder="Shown when this community is unavailable in create post"
                  />
                </label>
              </div>
            </div>
          </div>
        </AdminCard>

        <AdminCard className="p-5 sm:p-6">
          <h3 className="text-[19px] font-bold">Community guidelines</h3>
          <p className="mt-1 text-sm text-[#7a827b]">
            Short, specific rules shown before a member posts.
          </p>
          <Textarea
            className="mt-4 min-h-36"
            value={guidelines}
            onChange={(event) => onGuidelinesChange(event.target.value)}
          />
        </AdminCard>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className={`text-sm ${saveMessage?.error ? 'text-[#a96747]' : 'text-[#277455]'}`}>
            {saveMessage?.text}
          </span>
          <Button type="submit" disabled={saving || !name.trim()}>
            <FaCheck size={17} />
            {saving ? 'Saving changes...' : 'Save changes'}
          </Button>
        </div>

        <AdminCard className="border-[#efb8af] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h3 className="text-[20px] font-bold text-[#963327]">Community ownership</h3>
              <p className="mt-4 text-xs leading-6 text-[#59625b]">
                Transfer ownership to an approved member or archive {communityName} when posts should stop permanently.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label="Transfer ownership"
                className="h-11 rounded-[10px] border border-[#d9ddd2] bg-white px-3 text-sm font-bold"
                value={selectedTransferId}
                onChange={(event) => setSelectedTransferId(event.target.value)}
              >
                <option value="">Transfer to member</option>
                {transferCandidates.map((member) => (
                  <option key={member.membershipId} value={member.membershipId}>
                    {member.name}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                className="shrink-0 px-5 !font-bold !text-[#0f5a3a]"
                disabled={!selectedTransferMember || ownershipBusy}
                onClick={() => setPendingTransfer(selectedTransferMember)}
              >
                Transfer ownership
              </Button>
              <Button
                type="button"
                variant="outline"
                className="shrink-0 border-[#d95b4f] px-5 !font-bold !text-[#a63a2f] hover:bg-[#fff5f2]"
                disabled={ownershipBusy}
                onClick={() => setArchiveDialogOpen(true)}
              >
                {community.is_archived ? 'Restore community' : 'Archive community'}
              </Button>
            </div>
          </div>
          {ownershipMessage && (
            <div
              className={`mt-4 rounded-[12px] border px-4 py-3 text-sm font-bold ${
                ownershipMessage.error
                  ? 'border-[#efb8af] bg-[#fff5f2] text-[#a63a2f]'
                  : 'border-[#cfe1c8] bg-[#f2f7ef] text-[#277455]'
              }`}
            >
              {ownershipMessage.text}
            </div>
          )}
        </AdminCard>
      </form>

      {pendingTransfer && (
        <ConfirmationDialog
          title="Transfer ownership?"
          description={`This will make ${pendingTransfer.name} the owner of ${communityName}. You will be changed to moderator after the transfer.`}
          confirmLabel={ownershipBusy ? 'Transferring...' : 'Transfer ownership'}
          confirmTone="danger"
          disabled={ownershipBusy}
          onCancel={() => setPendingTransfer(null)}
          onConfirm={confirmTransfer}
        />
      )}

      {archiveDialogOpen && (
        <ConfirmationDialog
          title={community.is_archived ? 'Restore community?' : 'Archive community?'}
          description={
            community.is_archived
              ? `${communityName} will become visible again and can accept posts depending on posting controls.`
              : `${communityName} will be hidden from regular discovery and members will no longer be able to create posts.`
          }
          confirmLabel={ownershipBusy ? 'Updating...' : community.is_archived ? 'Restore community' : 'Archive community'}
          confirmTone="danger"
          disabled={ownershipBusy}
          onCancel={() => setArchiveDialogOpen(false)}
          onConfirm={confirmArchive}
        />
      )}
    </>
  );
}
