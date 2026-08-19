# Knowledgebase: Community Comments

Date: 2026-08-07

## Comment User

Community comments should display identity from `comment.user`.

Expected fields:

- `comment.user.id`
- `comment.user.full_name`
- `comment.user.avatar`

## UI Guidance

Use fallback name and avatar values only when `comment.user` is `null` or an individual field is missing.
