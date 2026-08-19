# Community Post Filter Plan

Date: 2026-08-07

## Goal

Avoid loading all posts on community detail pages when only one community's posts are needed.

## Steps

1. Let `getPostInIdCommunityData` accept an optional community id.
2. Send `{ community: communityId }` as the GET query payload.
3. Call the filtered API from `CommunityDetailPage` after resolving the route to a community id.
4. Keep local filtering as a defensive UI fallback.
5. Request posts in pages of 10.
6. Use infinite scroll to request the next page while the API returns `next`.
