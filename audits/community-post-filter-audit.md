# Audit: Community Post Filter

Date: 2026-08-07

## Finding

`CommunityDetailPage` previously fetched the full community post list and filtered it in memory.

## Result

The page now calls `communityStore.getPostInIdCommunityData(communityId)`, which requests `GET /community/post/?community={community_id}`.

It now requests pages of 10 and appends additional pages through infinite scroll.

The UI now displays the paginated API `count` and sends debounced search terms to the backend instead of filtering search only in memory.
