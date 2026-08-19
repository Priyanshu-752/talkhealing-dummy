# Decision: Community List Uses API Search

Date: 2026-08-07

## Decision

The community list page uses API search and pagination instead of static client-side filtering.

## Rationale

The list can grow, so search and pagination should be server-side. The UI still keeps loaded pages locally for rendering and appends new pages during scroll.
