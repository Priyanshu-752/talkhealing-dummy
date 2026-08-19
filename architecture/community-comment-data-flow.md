# Community Comment Data Flow

Date: 2026-08-07

## Flow

1. `communityStore.getCommentsFeed()` calls `GET community/comment/`.
2. The API returns comments with `user: { id, full_name, avatar }`.
3. `CommentPaginatedSchema` validates and stores the response.
4. Comment views filter by `community_post` and render commenter identity directly from `comment.user`.

## Schema Contract

`PostCommentSchema` and `CommentSchema` share the same shape:

- `id`
- `content`
- `community_post`
- `user`

`user` is `CreatorSchema` or `null`.
