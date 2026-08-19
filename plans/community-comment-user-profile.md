# Community Comment User Profile Plan

Date: 2026-08-07

## Goal

Align frontend comment data with the backend response where `user` is an object containing commenter identity fields.

## Steps

1. Update the MST community comment schema so `user` is a `CreatorSchema` object or `null`.
2. Update shared `Comment` TypeScript type.
3. Keep existing comment UI rendering paths that read `user.full_name` and `user.avatar`.
4. Document the expected response shape for future frontend work.
