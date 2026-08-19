# Community List Pagination And Search Plan

Date: 2026-08-07

## Goal

Use backend search and paginated loading on the community list page.

## Steps

1. Let `communityStore.getCommunity` accept `page`, `page_size`, and `search`.
2. Debounce the page search input.
3. Replace in-memory search with API search.
4. Use API `count` in the summary.
5. Append pages through infinite scroll with `page_size=12`.
