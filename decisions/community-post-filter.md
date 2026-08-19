# Decision: Filter Community Detail Posts Server-Side

Date: 2026-08-07

## Decision

Community detail pages call `GET /community/post/?community={community_id}` instead of loading all posts and relying only on frontend filtering.

## Rationale

Server-side filtering reduces payload size and keeps the page tied to the backend community feed contract.

Community detail feeds use `page_size=10` and infinite scroll based on the paginated `next` URL.

Search is server-side through the API `search` parameter, with debounce in the page before requesting.
