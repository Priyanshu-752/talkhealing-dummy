'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { FaBookmark, FaCopy, FaExternalLinkAlt, FaFlag, FaHeart, FaTimes, FaTrash } from 'react-icons/fa';
import { FaRegBookmark, FaRegComment, FaRegHeart } from 'react-icons/fa';
import { FiMoreHorizontal, FiShare2 } from 'react-icons/fi';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useStores } from '@/models';
import { Images } from '@/public';
import { LuDot } from "react-icons/lu";
import { GoDotFill } from "react-icons/go";
import { LoginRequiredDialog } from './login-required-dialog';
import { formatDate, getCommunityName, getCreator, getPostImage, getPostReaction, getPostVideo } from './post-utils';
import { ResearchSummaryDialog } from './research-summary-dialog';
import { showToast } from './toast-message';
import type { Post, ResearchDetail } from './types';

export const PostCard = observer(function PostCard({
  post,
  onOpen,
  onReact,
  onDeleted,
  variant = 'default',
  compactCommunity = false,
}: {
  post: Post;
  onOpen: (post: Post) => void;
  onReact: (postId: string, reaction: 'Like' | 'Dislike') => void;
  onDeleted?: (postId: string) => void;
  variant?: 'default' | 'feed';
  compactCommunity?: boolean;
}) {
  const { communityStore, userStore } = useStores();
  const creator = getCreator(post);
  const image = getPostImage(post);
  const video = getPostVideo(post);
  const reaction = getPostReaction(post);
  const communityName = getCommunityName(post);
  const currentUser = userStore.loggedInUserData?.user || userStore.userData;
  const currentUserId = currentUser?.id || '';
  const creatorId = typeof post.creator === 'object' && post.creator ? post.creator.id || '' : '';
  const isAuthor = Boolean(currentUserId && creatorId && currentUserId === creatorId);
  const research = getResearchDetail(post);
  const [pulse, setPulse] = useState<'Like' | 'Dislike' | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(Boolean(post.is_saved));
  const [savedItemId, setSavedItemId] = useState(post.saved_item_id || null);
  const [reportMessage, setReportMessage] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [mediaOpen, setMediaOpen] = useState(false);
  const [researchOpen, setResearchOpen] = useState(false);
  const [summaryResearch, setSummaryResearch] = useState<ResearchDetail | null>(null);
  const [deleted, setDeleted] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const shareRef = useRef<HTMLDivElement | null>(null);
  const isLoggedIn = Boolean(userStore.is_logged_in);

  useEffect(() => {
    setIsSaved(Boolean(post.is_saved));
    setSavedItemId(post.saved_item_id || null);
    setSummaryResearch(null);
  }, [post.id, post.is_saved, post.saved_item_id]);

  useEffect(() => {
    const closeFloatingControls = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (shareOpen && shareRef.current && !shareRef.current.contains(target)) {
        setShareOpen(false);
      }
    };

    document.addEventListener('mousedown', closeFloatingControls);
    return () => document.removeEventListener('mousedown', closeFloatingControls);
  }, [menuOpen, shareOpen]);

  const handleReact = (reaction: 'Like' | 'Dislike') => {
    if (!post.id) return;
    if (!isLoggedIn) {
      setLoginOpen(true);
      return;
    }
    setPulse(reaction);
    window.setTimeout(() => setPulse(null), 220);
    onReact(post.id, reaction);
  };

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + '/');
    const researchId = getResearchId(post, research);
    const isResearchPost = post.content_type === 'Research' || Boolean(researchId || research.title || post.research_title || post.research_link);
    if (isResearchPost && researchId) {
      url.searchParams.set('research', researchId);
    } else if (post.id) {
      url.searchParams.set('post', post.id);
    }
    return url.toString();
  }, [post.content_type, post.id, post.research, post.research_detail, post.research_link, post.research_title, research.id, research.title]);

  const handleSave = async () => {
    if (!post.id) return;
    if (!isLoggedIn) {
      setLoginOpen(true);
      return;
    }

    const result = savedItemId
      ? await communityStore.deleteSavedItem(savedItemId)
      : await communityStore.saveItem('CommunityPost', post.id);

    if (!result?.ok) {
      showToast(savedItemId ? 'Unable to unsave this post.' : 'Unable to save this post.', 'error');
      return;
    }
    setIsSaved(!savedItemId);
    setSavedItemId(savedItemId ? null : (result as any).data?.id || null);
    showToast(savedItemId ? 'Post removed from saved.' : 'Post saved.', 'success');
  };

  const handleReport = async () => {
    if (!post.id) return;
    if (!isLoggedIn) {
      setLoginOpen(true);
      return;
    }

    const reason = reportReason.trim();
    if (!reason) return;

    const communityId = typeof post.community === 'string' ? post.community : post.community?.id || '';
    const result = await communityStore.reportItem({
      report_type: 'Post',
      post: post.id,
      reason_message: reason,
      ...(communityId ? { community: communityId } : {}),
    });
    setMenuOpen(false);
    setReportOpen(false);
    setReportReason('');
    setReportMessage(result?.ok ? 'Reported for review.' : 'Unable to report this post.');
    showToast(result?.ok ? 'Reported for review.' : 'Unable to report this post.', result?.ok ? 'success' : 'error');
    window.setTimeout(() => setReportMessage(''), 2200);
  };

  const handleDelete = async () => {
    if (!post.id || !isAuthor) return;
    const result = await communityStore.deleteCommunityPost(post.id);
    setMenuOpen(false);
    if (result?.ok) {
      setDeleted(true);
      onDeleted?.(post.id);
      showToast('Post deleted.', 'success');
      return;
    }
    setReportMessage('Unable to delete this post.');
    showToast('Unable to delete this post.', 'error');
    window.setTimeout(() => setReportMessage(''), 2200);
  };

  const copyShareLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard?.writeText(shareUrl);
    setShareOpen(false);
    setReportMessage('Link copied.');
    showToast('Link copied.', 'success');
    window.setTimeout(() => setReportMessage(''), 2200);
  };

  const openShareTarget = (target: 'whatsapp' | 'facebook' | 'x') => {
    if (!shareUrl) return;
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(research.title || post.content || 'Talk Healing post');
    const urls = {
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
    };
    window.open(urls[target], '_blank', 'noopener,noreferrer');
    setShareOpen(false);
  };

  const openResearchSummary = async () => {
    const researchId = getResearchId(post, research);
    if (researchId) {
      const result = await communityStore.getResearchDetail(researchId);
      if (!result?.ok) {
        setReportMessage('Unable to load research summary.');
        showToast('Unable to load research summary.', 'error');
        window.setTimeout(() => setReportMessage(''), 2200);
        return;
      }
      setSummaryResearch((result as any).data as ResearchDetail);
    } else {
      setSummaryResearch(research);
    }
    setResearchOpen(true);
  };

  if (deleted) return null;

  const isResearch = post.content_type === 'Research' || Boolean(research.title || post.research_title || post.research_link);
  const bodyText = isResearch
    ? research.summary || research.description || post.content || ''
    : post.content || '';
  const titleText = isResearch ? research.title || post.research_title || 'Research explained' : '';
  const dialogResearch = summaryResearch || research;
  const feedCountry = getFeedCountry(creator.name);
  const feedActions = (
    <div className={cn('mt-3 flex flex-wrap items-center gap-2', variant === 'feed' && 'sm:ml-14')}>
      <button
        type="button"
        className={cn(
          'inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full bg-[#f4f6f0] px-3 text-sm font-bold text-[#59625b] transition hover:bg-[#eef2e8] active:scale-95',
          reaction === 'Like' && 'text-[#0f5a3a]',
          pulse === 'Like' && 'reaction-pop ring-2 ring-[#0f5a3a]/30'
        )}
        onClick={() => handleReact('Like')}
        disabled={!post.id}
      >
        {reaction === 'Like' ? <FaHeart size={16} /> : <FaRegHeart size={16} />}
        {post.like_count || 0}
      </button>
      <button
        type="button"
        className="inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full bg-[#f4f6f0] px-3 text-sm font-bold text-[#59625b] transition hover:bg-[#eef2e8]"
        onClick={() => onOpen(post)}
      >
        <FaRegComment size={16} />
        {post.comment_count || 0}
      </button>
      <button
        type="button"
        className={cn(
          'inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full bg-[#f4f6f0] px-3 text-sm font-bold transition hover:bg-[#eef2e8]',
          isSaved ? 'text-[#0f5a3a]' : 'text-[#59625b]'
        )}
        onClick={handleSave}
      >
        {isSaved ? <FaBookmark size={16} /> : <FaRegBookmark size={16} />}
        {isSaved ? 'Saved' : 'Save'}
      </button>
      <div className="relative" ref={shareRef}>
        <button
          type="button"
          className="inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full bg-[#f4f6f0] px-3 text-sm font-bold text-[#59625b] transition hover:bg-[#eef2e8]"
          onClick={() => setShareOpen((open) => !open)}
        >
          <FiShare2 size={16} />
          Share
        </button>
        {shareOpen && (
          <SharePopover
            onCopy={copyShareLink}
            onShare={openShareTarget}
          />
        )}
      </div>
    </div>
  );

  if (variant === 'feed') {
    return (
      <>
        <Card className="overflow-visible rounded-[16px] p-3 shadow-none">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <img
                src={creator.avatar || Images.default_profile_avatar}
                alt={creator.name}
                className="h-11 w-11 shrink-0 rounded-full border-2 border-white object-cover shadow-[0_0_0_1px_#d9ddd2]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm">
                  <span className="truncate font-bold text-[#101511]">{creator.name}</span>
                  {isResearch && (
                    <span className="rounded-full bg-[#faeee7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#b85c2d]">
                      Research
                    </span>
                  )}
                  <GoDotFill size={8} color='#687068'/>
                  <span className="text-[#59625b]">{feedCountry}</span>
                  {communityName && !compactCommunity && (
                    <span
                      className="ml-1 rounded-full bg-[#eef2e8] px-2.5 py-1 text-[11px] font-extrabold text-[#0f5a3a]"
                    >
                      {communityName}
                    </span>
                  )}
                  <span className="ml-1 text-[#687068]">{formatFeedAge(post.created_on)}</span>
                </div>

                <div className="mt-2">
                  {titleText && (
                    <h3 className="text-[20px] font-extrabold leading-tight text-[#101511]">
                      {titleText}
                    </h3>
                  )}
                  {bodyText && (
                    <button className="mt-2 block w-full cursor-pointer text-left" onClick={() => onOpen(post)}>
                      <p className="whitespace-pre-wrap text-base leading-7 text-[#111711]">{bodyText}</p>
                    </button>
                  )}
                  {isResearch && (
                    <button
                      type="button"
                      className="mt-3 inline-flex items-center gap-2 text-[16px] font-extrabold text-[#006747] hover:text-[#0f5a3a]"
                      onClick={openResearchSummary}
                    >
                      Read the summary
                      <FaExternalLinkAlt size={16} />
                    </button>
                  )}
                  {(image || video) && (
                    <MediaThumb
                      image={image}
                      video={video}
                      onOpen={() => setMediaOpen(true)}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="relative" ref={menuRef}>
              <button
                className="cursor-pointer rounded-full p-1.5 hover:bg-[#eef2e8]"
                aria-label="More"
                onClick={() => setMenuOpen((open) => !open)}
              >
                <FiMoreHorizontal size={20} color='#59625b' />
              </button>
              {menuOpen && (
                <PostMenu
                  isAuthor={isAuthor}
                  onReport={() => {
                    setMenuOpen(false);
                    setReportOpen(true);
                  }}
                  onDelete={handleDelete}
                />
              )}
            </div>
          </div>

        {feedActions}
        {reportMessage && <p className="mt-3 text-xs font-bold text-[#687068] sm:ml-14">{reportMessage}</p>}
        </Card>
        {mediaOpen && <MediaDialog image={image} video={video} onClose={() => setMediaOpen(false)} />}
        <ResearchSummaryDialog summary={toResearchSummary(dialogResearch, post, communityName)} open={researchOpen} onClose={() => setResearchOpen(false)} />
        <ReportDialog
          open={reportOpen}
          reason={reportReason}
          onReasonChange={setReportReason}
          onClose={() => setReportOpen(false)}
          onSubmit={handleReport}
        />
        <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
      </>
    );
  }

  return (
    <>
      <Card className="overflow-visible p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={creator.avatar || Images.default_profile_avatar}
              alt={creator.name}
              className="h-12 w-12 rounded-full border-2 border-white object-cover shadow-[0_0_0_1px_#d9ddd2]"
            />
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <p className="truncate text-sm font-bold text-[#20231f]">{creator.name}</p>
                {isResearch && (
                  <span className="rounded-full bg-[#faeee7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#b85c2d]">
                    Research
                  </span>
                )}
                {communityName && (
                  <span className="rounded-full bg-[#eef2e8] px-2.5 py-1 text-[11px] font-bold text-[#0f5a3a]">
                    {communityName}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#687068]">{formatDate(post.created_on)}</p>
            </div>
          </div>
          <div className="relative flex items-center gap-2" ref={menuRef}>
            <button
              className="cursor-pointer rounded-full p-2 hover:bg-[#eef2e8]"
              aria-label="More"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <FiMoreHorizontal size={20} />
            </button>
            {menuOpen && (
              <PostMenu
                isAuthor={isAuthor}
                onReport={() => {
                  setMenuOpen(false);
                  setReportOpen(true);
                }}
                onDelete={handleDelete}
              />
            )}
          </div>
        </div>

        <div className="mt-3">
          {titleText && (
            <h3 className="text-[20px] font-extrabold leading-tight text-[#101511]">
              {titleText}
            </h3>
          )}
          {bodyText && (
            <button className="mt-2 block w-full cursor-pointer text-left" onClick={() => onOpen(post)}>
              <p className="whitespace-pre-wrap text-[15px] leading-7 text-[#30352f]">{bodyText}</p>
            </button>
          )}
          {isResearch && (
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-2 text-[16px] font-extrabold text-[#006747] hover:text-[#0f5a3a]"
              onClick={openResearchSummary}
            >
              Read the summary
              <FaExternalLinkAlt size={16} />
            </button>
          )}
          {(image || video) && (
            <MediaThumb
              image={image}
              video={video}
              onOpen={() => setMediaOpen(true)}
            />
          )}
        </div>

        {feedActions}
        {reportMessage && <p className="mt-3 text-xs font-bold text-[#687068]">{reportMessage}</p>}
      </Card>
      {mediaOpen && <MediaDialog image={image} video={video} onClose={() => setMediaOpen(false)} />}
      <ResearchSummaryDialog summary={toResearchSummary(dialogResearch, post, communityName)} open={researchOpen} onClose={() => setResearchOpen(false)} />
      <ReportDialog
        open={reportOpen}
        reason={reportReason}
        onReasonChange={setReportReason}
        onClose={() => setReportOpen(false)}
        onSubmit={handleReport}
      />
      <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
});

function PostMenu({
  isAuthor,
  onReport,
  onDelete,
}: {
  isAuthor: boolean;
  onReport: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="absolute right-0 top-11 z-20 w-44 rounded-[12px] border border-[#d9ddd2] bg-white p-2 text-sm font-bold shadow-xl">
      <button
        type="button"
        className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 text-left text-[#59625b] hover:bg-[#f5f7f2]"
        onClick={onReport}
      >
        <FaFlag size={15} />
        Report
      </button>
      {isAuthor && (
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 text-left text-[#a63a2f] hover:bg-[#fff5f2]"
          onClick={onDelete}
        >
          <FaTrash size={15} />
          Delete
        </button>
      )}
    </div>
  );
}

function SharePopover({
  onCopy,
  onShare,
  align = 'left',
}: {
  onCopy: () => void;
  onShare: (target: 'whatsapp' | 'facebook' | 'x') => void;
  align?: 'left' | 'right';
}) {
  return (
    <div
      className={cn(
        'absolute bottom-11 z-20 w-56 rounded-[12px] border border-[#d9ddd2] bg-white p-3 text-sm shadow-xl',
        align === 'right' ? 'right-0' : 'left-0'
      )}
    >
      <button
        type="button"
        className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 font-bold text-[#59625b] hover:bg-[#f5f7f2]"
        onClick={onCopy}
      >
        <FaCopy size={15} />
        Copy link
      </button>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(['whatsapp', 'facebook', 'x'] as const).map((target) => (
          <button
            key={target}
            type="button"
            aria-label={`Share on ${target}`}
            className="grid h-10 place-items-center rounded-[9px] bg-[#f4f6f0] text-sm font-extrabold text-[#59625b] hover:bg-[#eef2e8]"
            onClick={() => onShare(target)}
          >
            <ShareAppIcon target={target} />
          </button>
        ))}
      </div>
    </div>
  );
}

function MediaThumb({
  image,
  video,
  onOpen,
}: {
  image: string;
  video: string;
  onOpen: () => void;
}) {
  if (image) {
    return (
      <button
        type="button"
        className="group mx-auto mt-3 block max-w-full overflow-hidden rounded-[12px] bg-[#eef2e8] text-left"
        onClick={onOpen}
      >
        <img src={image} alt="" className="max-h-[420px] max-w-full object-contain transition group-hover:scale-[1.01]" />
      </button>
    );
  }

  return (
    <div className="mx-auto mt-3 w-full max-w-[720px] overflow-hidden rounded-[12px] bg-black">
      <video src={video} className="mx-auto max-h-[420px] min-h-[220px] w-full object-contain" controls playsInline preload="metadata" />
    </div>
  );
}

function MediaDialog({ image, video, onClose }: { image: string; video: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#20231f]/70 p-4">
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[16px] bg-black">
        <button
          type="button"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-[#20231f] hover:bg-white"
          onClick={onClose}
          aria-label="Close media"
        >
          <FaTimes size={18} />
        </button>
        {image ? (
          <img src={image} alt="" className="max-h-[92vh] w-full object-contain" />
        ) : (
          <video controls autoPlay className="max-h-[92vh] w-full bg-black">
            <source src={video} />
          </video>
        )}
      </div>
    </div>
  );
}

function getResearchDetail(post: Post): ResearchDetail {
  const embedded = post.research_detail || (typeof post.research === 'object' && post.research ? post.research : null);
  return {
    ...(embedded || {}),
    title: embedded?.title || post.research_title || '',
    source: embedded?.source || post.research_source || '',
    research_link: embedded?.research_link || post.research_link || '',
    summary: embedded?.summary || post.content || '',
  };
}

function getResearchId(post: Post, research: ResearchDetail) {
  if (research.id) return research.id;
  if (typeof post.research === 'string') return post.research;
  if (typeof post.research === 'object' && post.research?.id) return post.research.id;
  return post.research_detail?.id || '';
}

function toResearchSummary(research: ResearchDetail, post: Post, communityName: string) {
  return {
    type: research.evidence_type || 'Research explained',
    title: research.title || post.research_title || 'Research summary',
    summary: research.summary || research.description || post.content || '',
    found: research.found || '',
    studied: research.studied || '',
    limitations: research.limitations || '',
    source: research.source || post.research_source || '',
    community: communityName || '',
    research_link: research.research_link || post.research_link || '',
  };
}

function ShareAppIcon({ target }: { target: 'whatsapp' | 'facebook' | 'x' }) {
  if (target === 'whatsapp') {
    return <span className="grid h-7 w-7 place-items-center rounded-full bg-[#25d366] text-[11px] font-black text-white">WA</span>;
  }
  if (target === 'facebook') {
    return <span className="grid h-7 w-7 place-items-center rounded-full bg-[#1877f2] text-lg font-black text-white">f</span>;
  }
  return <span className="grid h-7 w-7 place-items-center rounded-full bg-[#101511] text-sm font-black text-white">X</span>;
}

function ReportDialog({
  open,
  reason,
  onReasonChange,
  onClose,
  onSubmit,
}: {
  open: boolean;
  reason: string;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
      <div className="w-full max-w-md rounded-[16px] bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#20231f]">Report this post</h2>
            <p className="mt-1 text-sm leading-6 text-[#687068]">
              Tell the moderators what feels unsafe, misleading, or inappropriate. A short explanation is required before reporting.
            </p>
          </div>
          <button type="button" className="rounded-full p-2 hover:bg-[#eef2e8]" onClick={onClose} aria-label="Close report dialog">
            <FaTimes size={18} />
          </button>
        </div>

        <Textarea
          className="mt-4 min-h-[118px]"
          value={reason}
          onChange={(event) => onReasonChange(event.target.value)}
          placeholder="Explain why this should be reviewed..."
        />

        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" disabled={!reason.trim()} onClick={onSubmit}>
            <FaFlag size={16} />
            Submit report
          </Button>
        </div>
      </div>
    </div>
  );
}

function getFeedCountry(name: string) {
  if (name.includes('James')) return 'Canada';
  if (name.includes('Priya')) return 'India';
  if (name.includes('Carlos')) return 'Mexico';
  if (name.includes('Leila')) return 'UK';
  return 'India';
}

function formatFeedAge(value?: string | null) {
  if (!value) return 'now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'now';

  const diffMs = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60000));

  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return formatDate(value);
}
