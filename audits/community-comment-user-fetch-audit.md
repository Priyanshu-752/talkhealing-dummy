# Audit: Community Comment User Fetch

Date: 2026-08-07

## Scope

Checked frontend community comment schema, shared talk types, and comment renderers.

## Findings

- `components/talk/post-dialog.tsx` already renders `user.full_name` and `user.avatar`.
- `components/modules/Comments/CommentsPost.tsx` also expects `comment.user` to be an object.
- MST schema allowed a string user id, which no longer matches the desired API contract.

## Result

The schema and shared type now match the expanded backend response.
