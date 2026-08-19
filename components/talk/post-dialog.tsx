'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { FaBookmark, FaCopy, FaHeart, FaPaperPlane, FaTimes } from 'react-icons/fa';
import { FaRegBookmark, FaRegComment, FaRegHeart } from 'react-icons/fa';
import { FiShare2 } from 'react-icons/fi';
import { observer } from 'mobx-react-lite';
import { formatDate, getCommunityName, getCreator, getPostImage, getPostReaction, getPostVideo } from './post-utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useStores } from '@/models';
import { Images } from '@/public';
import { LoginRequiredDialog } from './login-required-dialog';
import type { Comment, Post } from './types';
import { toPlainList } from './mst-snapshot';
import { showToast } from './toast-message';

const COMMENT_PAGE_SIZE = 10;

export const PostDialog = observer(
  ({
    post,
    open,
    onClose,
    onReact,
    notFoundMessage = 'No post found.',
    moderationContext,
  }: {
    post: Post | null;
    open: boolean;
    onClose: () => void;
    onReact: (postId: string, reaction: 'Like' | 'Dislike') => void;
    notFoundMessage?: string;
    moderationContext?: {
      label?: string;
      reason?: string;
      detail?: string;
    } | null;
  }) => {
    const { communityStore, userStore } = useStores();
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [pulse, setPulse] = useState<'Like' | 'Dislike' | null>(null);
    const [loginOpen, setLoginOpen] = useState(false);
    const [isSaved, setIsSaved] = useState(Boolean(post?.is_saved));
    const [savedItemId, setSavedItemId] = useState(post?.saved_item_id || null);
    const [shareOpen, setShareOpen] = useState(false);
    const [actionMessage, setActionMessage] = useState('');
    const [comments, setComments] = useState<Comment[]>([]);
    const [commentsPage, setCommentsPage] = useState(1);
    const [hasMoreComments, setHasMoreComments] = useState(false);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentsLoadingMore, setCommentsLoadingMore] = useState(false);
    const shareRef = useRef<HTMLDivElement | null>(null);
    const commentsLoadMoreRef = useRef<HTMLDivElement | null>(null);
    const isLoggedIn = Boolean(userStore.is_logged_in);

    const loadCommentPage = useCallback(async (nextPage: number, append: boolean) => {
      if (!post?.id) return;
      const result = await communityStore.getCommentsFeed({
        community_post: post.id,
        page: nextPage,
        page_size: COMMENT_PAGE_SIZE,
      });
      if (!result?.ok) return;
      const rows = toPlainList<Comment>((result as any).data?.results);
      setComments((current) => append ? [...current, ...rows] : rows);
      setHasMoreComments(Boolean((result as any).data?.next));
      setCommentsPage(nextPage);
    }, [communityStore, post?.id]);

    useEffect(() => {
      if (!open || !post?.id) return;
      setCommentsLoading(true);
      setComments([]);
      loadCommentPage(1, false).finally(() => setCommentsLoading(false));
    }, [loadCommentPage, open, post?.id]);

    useEffect(() => {
      setIsSaved(Boolean(post?.is_saved));
      setSavedItemId(post?.saved_item_id || null);
      setShareOpen(false);
      setActionMessage('');
    }, [post?.id, post?.is_saved, post?.saved_item_id]);

    useEffect(() => {
      if (!shareOpen) return;

      const closeShareOnOutsideClick = (event: MouseEvent) => {
        const target = event.target as Node;
        if (shareRef.current && !shareRef.current.contains(target)) {
          setShareOpen(false);
        }
      };

      document.addEventListener('mousedown', closeShareOnOutsideClick);
      return () => document.removeEventListener('mousedown', closeShareOnOutsideClick);
    }, [shareOpen]);

    const loadMoreComments = useCallback(async () => {
      if (commentsLoadingMore || !hasMoreComments) return;
      setCommentsLoadingMore(true);
      await loadCommentPage(commentsPage + 1, true);
      setCommentsLoadingMore(false);
    }, [commentsLoadingMore, commentsPage, hasMoreComments, loadCommentPage]);

    useEffect(() => {
      const node = commentsLoadMoreRef.current;
      if (!node || !hasMoreComments) return;
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) loadMoreComments();
      }, { rootMargin: '180px' });
      observer.observe(node);
      return () => observer.disconnect();
    }, [hasMoreComments, loadMoreComments]);

    if (!open) return null;

    if (!post) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
          <div className="w-full max-w-md rounded-[16px] bg-white p-6 text-center shadow-2xl">
            <button className="ml-auto block cursor-pointer rounded-full p-2 hover:bg-[#eef2e8]" onClick={onClose} aria-label="Close">
              <FaTimes size={18} />
            </button>
            <h2 className="mt-2 text-xl font-bold text-[#20231f]">No post found</h2>
            <p className="mt-2 text-sm leading-6 text-[#687068]">{notFoundMessage}</p>
            {moderationContext && (
              <div className="mt-4 rounded-[12px] border border-[#f0ded4] bg-[#fff8f4] p-4 text-left text-sm leading-6 text-[#8b563e]">
                {/* <p className="font-bold text-[#a96747]">{moderationContext.label || 'Reported issue'}</p> */}
                <span className="font-bold">Reason: </span>{moderationContext.reason}
                {/* {moderationContext.detail && <p className="mt-1">{moderationContext.detail}</p>} */}
              </div>
            )}
            <Button className="mt-5" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      );
    }

    const creator = getCreator(post);
    const image = getPostImage(post);
    const video = getPostVideo(post);
    const reaction = getPostReaction(post);
    const communityName = getCommunityName(post);
    const shareUrl = typeof window === 'undefined' || !post.id
      ? ''
      : `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;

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

    const copyShareLink = async () => {
      if (!shareUrl) return;
      await navigator.clipboard?.writeText(shareUrl);
      setShareOpen(false);
      setActionMessage('Link copied.');
      showToast('Link copied.', 'success');
      window.setTimeout(() => setActionMessage(''), 2200);
    };

    const openShareTarget = (target: 'whatsapp' | 'facebook' | 'x') => {
      if (!shareUrl) return;
      const encodedUrl = encodeURIComponent(shareUrl);
      const encodedText = encodeURIComponent(post.content || 'Talk Healing post');
      const urls = {
        whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      };
      window.open(urls[target], '_blank', 'noopener,noreferrer');
      setShareOpen(false);
    };

    const submitComment = async (event: FormEvent) => {
      event.preventDefault();
      if (!post.id || !comment.trim()) return;
      if (!isLoggedIn) {
        setLoginOpen(true);
        return;
      }

      setSubmitting(true);
      const result = await communityStore.postCommentFeed({
        community_post: post.id,
        content: comment.trim(),
      });
      setSubmitting(false);

      if (result?.ok) {
        setComment('');
        loadCommentPage(1, false);
        showToast('Comment posted.', 'success');
      } else {
        showToast('Unable to post comment. Please try again.', 'error');
      }
    };

    return (
      <>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-[16px] bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#e7e9e3] px-5 py-4">
            <div>
              <p className="text-sm font-bold text-[#20231f]">Post details</p>
              {communityName && <p className="text-xs text-[#687068]">{communityName}</p>}
            </div>
            <button className="cursor-pointer rounded-full p-2 hover:bg-[#eef2e8]" onClick={onClose} aria-label="Close">
              <FaTimes size={18} />
            </button>
          </div>

          <div className="max-h-[calc(92vh-73px)] overflow-y-auto p-5">
            {moderationContext && (
              <div className="mb-5 rounded-[12px] border border-[#f0ded4] bg-[#fff8f4] p-4 text-sm leading-6 text-[#8b563e]">
                {/* <p className="font-bold text-[#a96747]">{moderationContext.label || 'Reported issue'}</p> */}
                <span className="font-bold">Reason: </span>{moderationContext.reason}
                {/* {moderationContext.detail && <p className="mt-1">{moderationContext.detail}</p>} */}
              </div>
            )}

            <div className="flex items-center gap-3">
              <img
                src={creator.avatar || Images.default_profile_avatar}
                alt={creator.name}
                className="h-12 w-12 rounded-full border-2 border-white object-cover shadow-[0_0_0_1px_#d9ddd2]"
              />
              <div>
                <p className="font-bold">{creator.name}</p>
                <p className="text-xs text-[#687068]">{formatDate(post.created_on)}</p>
              </div>
            </div>

            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-7 text-[#30352f]">{post.content}</p>

            {image && (
              <img
                src={image}
                alt=""
                className="mt-4 max-h-[420px] w-full rounded-[14px] object-cover"
              />
            )}
            {video && (
              <video controls className="mx-auto mt-4 max-h-[420px] min-h-[220px] w-full max-w-[720px] rounded-[14px] bg-black object-contain">
                <source src={video} />
              </video>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 py-2">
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
              >
                <FaRegComment size={16} />
                {post.comment_count || comments.length || 0}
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
            {actionMessage && <p className="mt-2 text-xs font-bold text-[#687068]">{actionMessage}</p>}

            <form className="mt-4 flex flex-col gap-3" onSubmit={submitComment}>
              <Textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Write a supportive comment..."
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={submitting || !comment.trim()}>
                  <FaPaperPlane size={16} />
                  Comment
                </Button>
              </div>
            </form>

            <div className="mt-5 space-y-3">
              <p className="text-sm font-bold">Comments</p>
              {commentsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="rounded-[12px] border border-[#e7e9e3] p-4">
                      <div className="flex items-center gap-2">
                        <span className="skeleton-shimmer h-8 w-8 rounded-full bg-[#e8ece3]" />
                        <span className="skeleton-shimmer h-4 w-36 rounded-[10px] bg-[#e8ece3]" />
                      </div>
                      <span className="skeleton-shimmer mt-3 block h-4 w-full rounded-[10px] bg-[#e8ece3]" />
                      <span className="skeleton-shimmer mt-2 block h-4 w-2/3 rounded-[10px] bg-[#e8ece3]" />
                    </div>
                  ))}
                </div>
              ) : comments.length === 0 ? (
                <p className="rounded-[10px] bg-[#f4f6f0] p-4 text-sm text-[#687068]">
                  No comments yet. Be the first to respond.
                </p>
              ) : (
                comments.map((item) => {
                  const user = typeof item.user === 'object' && item.user ? item.user : null;
                  return (
                    <div key={item.id || item.content} className="rounded-[12px] border border-[#e7e9e3] p-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={user?.avatar || Images.default_profile_avatar}
                          alt={user?.full_name || 'User'}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <p className="text-sm font-bold">{user?.full_name || 'Community member'}</p>
                      </div>
                      <p className="mt-2 text-sm text-[#282b2a]">{item.content}</p>
                    </div>
                  );
                })
              )}
              {!commentsLoading && comments.length > 0 && <div ref={commentsLoadMoreRef} className="min-h-6" />}
              {commentsLoadingMore && (
                <div className="rounded-[12px] border border-[#e7e9e3] p-4">
                  <span className="skeleton-shimmer block h-4 w-2/3 rounded-[10px] bg-[#e8ece3]" />
                  <span className="skeleton-shimmer mt-2 block h-4 w-full rounded-[10px] bg-[#e8ece3]" />
                </div>
              )}
            </div>
          </div>
          </div>
        </div>
        <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
      </>
    );
  }
);

function SharePopover({
  onCopy,
  onShare,
}: {
  onCopy: () => void;
  onShare: (target: 'whatsapp' | 'facebook' | 'x') => void;
}) {
  return (
    <div className="absolute bottom-11 left-0 z-20 w-56 rounded-[12px] border border-[#d9ddd2] bg-white p-3 text-sm shadow-xl">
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

function ShareAppIcon({ target }: { target: 'whatsapp' | 'facebook' | 'x' }) {
  if (target === 'whatsapp') {
    return <span className="grid h-7 w-7 place-items-center rounded-full bg-[#25d366] text-[11px] font-black text-white">WA</span>;
  }
  if (target === 'facebook') {
    return <span className="grid h-7 w-7 place-items-center rounded-full bg-[#1877f2] text-lg font-black text-white">f</span>;
  }
  return <span className="grid h-7 w-7 place-items-center rounded-full bg-[#101511] text-sm font-black text-white">X</span>;
}
