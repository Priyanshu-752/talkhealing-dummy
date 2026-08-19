# Knowledgebase: Community List

Date: 2026-08-07

## Search And Pagination

Use:

```ts
communityStore.getCommunity(page, 12, searchTerm)
```

This maps to:

```http
GET /community/?page={page}&page_size=12&search={searchTerm}
```

Display the API `count` in the summary.
