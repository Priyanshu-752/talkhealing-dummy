# Audit: Community List Pagination And Search

Date: 2026-08-07

## Finding

The community list page previously loaded the default community page and filtered search text in memory.

## Result

Search now uses the API `search` parameter with debounce, and the list appends paginated results in pages of 12.
