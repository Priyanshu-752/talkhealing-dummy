# Community Post Filter Flow

Date: 2026-08-07

## Flow

1. `CommunityDetailPage` resolves route value to a community id.
2. It calls `communityStore.getPostInIdCommunityData(communityId)`.
3. The store passes `{ community: communityId, page, page_size: 10 }` as GET query parameters.
4. The page appends new pages as the infinite-scroll sentinel enters view.
5. Search text is debounced before being sent as the API `search` parameter.
6. The displayed feed count comes from the API `count`.
7. The page still applies community-id filtering as a defensive fallback before rendering posts.
