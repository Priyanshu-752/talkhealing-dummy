# Community Detail Admin Edit

Date: 2026-08-07

## Detail API

`GET /community/{id}/` returns a single community object:

```json
{
  "id": "community-id",
  "community_name": "string",
  "community_img": "string",
  "commmunity_type": "Public",
  "author": "user-id"
}
```

## Update API

`PATCH /community/{id}/` is used from the detail page admin modal.

Payload fields:

- `community_name`
- `community_img`
- `commmunity_type`

The edit modal is visible only when the logged-in user is the current `author`.

The edit modal intentionally does not show an owner id field.

## Posts

The detail API does not include `post`. Load posts separately with `GET /community/post/?community={community_id}`.

Community detail pages provide an `Add post` action that opens the normal create-post flow with the current community preselected and locked.

Private communities show a locked state to non-admin users; posts, create post, comment, and reaction UI are hidden behind the join prompt.

The join prompt uses the community member API through `communityStore.createCommunityMember`.
