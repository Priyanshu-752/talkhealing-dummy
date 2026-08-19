# Community Post Filter API

Date: 2026-08-07

## Endpoint

Community detail pages should fetch posts with:

```http
GET /community/post/?community={community_id}&page_size=10&page=1
```

## Store Usage

```ts
communityStore.getPostInIdCommunityData(communityId)
```

Passing `communityId` sends it as the `community` query parameter.

Do not read posts from `GET /community/{id}/`; that API is intentionally details-only.

Community detail uses infinite scroll. Initial load requests `page_size=10`; scrolling near the bottom requests the next page while `next` is present in the paginated response.

The feed count shown in the UI comes from the paginated API `count`.

Search uses the backend `search` query parameter with a short debounce:

```http
GET /community/post/?community={community_id}&page_size=10&page=1&search={term}
```
