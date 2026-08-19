# Community List Pagination And Search

Date: 2026-08-07

## Endpoint Usage

The community list page calls:

```http
GET /community/?page=1&page_size=12&search={term}
```

## UI Behavior

- The count shown in the search summary comes from API `count`.
- Search text is debounced before requesting.
- Infinite scroll appends the next page while API `next` is present.
- Page size is 12.
