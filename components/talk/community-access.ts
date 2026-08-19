import type { Community } from './types';

type IdLike = string | number | { id?: string | number | null } | null | undefined;

function idValue(value: IdLike) {
  if (value && typeof value === 'object') {
    return value.id === null || value.id === undefined ? '' : String(value.id);
  }

  return value === null || value === undefined ? '' : String(value);
}

export function sameId(left: IdLike, right: IdLike) {
  const leftId = idValue(left);
  const rightId = idValue(right);

  return Boolean(leftId && rightId && leftId === rightId);
}

export function isCommunityOwner(community: Community | null | undefined, currentUserId: IdLike) {
  return sameId(community?.author, currentUserId);
}
