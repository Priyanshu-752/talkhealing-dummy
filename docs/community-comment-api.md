# Community Comment API Contract

Date: 2026-08-07

## Response Shape

`GET community/comment/` and `GET community/comment/{id}/` return `user` as an object:

```json
{
  "id": "comment-id",
  "content": "Helpful comment",
  "community_post": "post-id",
  "user": {
    "id": "user-id",
    "full_name": "Comment User",
    "avatar": "/media/avatars/default_profile_avatar.jpg"
  }
}
```

## Frontend Model

`Comment.user` is typed as `Creator | null`.

Use `comment.user?.full_name` for display name and `comment.user?.avatar` for avatar rendering.
