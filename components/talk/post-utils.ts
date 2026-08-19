import type { Post } from './types';
import { Images } from '@/public';

export function getCreator(post: Post) {
  if (typeof post.creator === 'object' && post.creator) {
    return {
      name: post.creator.full_name || 'Anonymous',
      avatar: post.creator.avatar || Images.default_profile_avatar,
    };
  }

  return { name: 'Anonymous', avatar: Images.default_profile_avatar };
}

export function getCommunityName(post: Post) {
  if (typeof post.community === 'object' && post.community) {
    return post.community.community_name || '';
  }

  return typeof post.community === 'string' ? post.community : '';
}

export function getPostImage(post: Post) {
  const media = post.media?.find((item) => !isVideoMedia(item) && Boolean(item.image || item.media));
  return media?.image || media?.media || '';
}

export function getPostVideo(post: Post) {
  const media = post.media?.find((item) => isVideoMedia(item));
  return media?.media || media?.image || '';
}

function isVideoMedia(item?: { image?: string | null; media?: string | null; media_type?: string | null } | null) {
  if (!item) return false;
  const type = String(item.media_type || '').toLowerCase();
  const url = String(item.media || item.image || '').split('?')[0].toLowerCase();
  return (
    type.includes('video') ||
    /\.(mp4|webm|ogg|mov|m4v|avi|mkv)$/.test(url)
  );
}

export function formatDate(value?: string | null) {
  if (!value) return 'Unknown';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getPostReaction(post: Post): 'Like' | 'Dislike' | null {
  const reaction = post.user_reaction || post.reaction_status;
  return reaction === 'Like' || reaction === 'Dislike' ? reaction : null;
}

export function applyPostReaction(post: Post, reaction: 'Like' | 'Dislike'): Post {
  const currentReaction = getPostReaction(post);
  let likeCount = post.like_count || 0;
  let dislikeCount = post.dislike_count || 0;
  let nextReaction: Post['user_reaction'] = reaction;

  if (currentReaction === reaction) {
    if (reaction === 'Like') {
      likeCount = Math.max(0, likeCount - 1);
    } else {
      dislikeCount = Math.max(0, dislikeCount - 1);
    }
    nextReaction = null;
  } else if (reaction === 'Like') {
    likeCount += 1;
    if (currentReaction === 'Dislike') {
      dislikeCount = Math.max(0, dislikeCount - 1);
    }
  } else {
    dislikeCount += 1;
    if (currentReaction === 'Like') {
      likeCount = Math.max(0, likeCount - 1);
    }
  }

  return {
    ...post,
    like_count: likeCount,
    dislike_count: dislikeCount,
    user_reaction: nextReaction,
    reaction_status: nextReaction || 'None',
  };
}
