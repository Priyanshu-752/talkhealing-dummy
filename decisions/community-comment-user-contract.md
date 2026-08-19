# Decision: Comment User Object

Date: 2026-08-07

## Decision

Frontend community comment models now treat `comment.user` as `Creator | null`, not a raw string id.

## Rationale

Comment UI needs the commenter's display name and avatar in the same API response. Keeping this as a typed object makes UI code and backend contract match directly.

## Impact

Any new comment UI should read:

- `comment.user?.id`
- `comment.user?.full_name`
- `comment.user?.avatar`
