# Community List Pagination And Search Flow

Date: 2026-08-07

## Flow

1. User types in the search box.
2. The page debounces the text.
3. The store calls `GET /community/?page=1&page_size=12&search={term}`.
4. The page renders `results` and displays API `count`.
5. When the scroll sentinel enters view, the next page is requested and appended.
