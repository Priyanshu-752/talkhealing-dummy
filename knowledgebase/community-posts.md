# Knowledgebase: Community Posts

Date: 2026-08-07

## Detail Page Loading

Call:

```ts
communityStore.getPostInIdCommunityData(communityId)
```

This maps to:

```http
GET /community/post/?community={community_id}
```

Use this for community-specific feeds.

The community detail page passes `page_size=10` and increases `page` as the user scrolls.

For search, pass `search` to the post API after debouncing the input. Show `count` from the API response rather than the loaded array length.
