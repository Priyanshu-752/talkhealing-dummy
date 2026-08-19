# Community Detail Admin Flow

Date: 2026-08-07

## Flow

1. Community list and sidebar link to `/community/{community.id}`.
2. The detail page fetches `GET /community/{id}/`.
3. The page reads `author` from the response.
4. The page compares `author` with the logged-in user id from `userStore`.
5. If the ids match, the edit action is shown.
6. Saving sends `PATCH /community/{id}/` as `FormData` with name, type, and optional image.

Posts are loaded separately through `GET /community/post/?community={community_id}`.

Public communities show the post feed and an `Add post` action. Private communities show only the join/locked state to non-admin users.

When the user joins successfully, the page unlocks the current community view and loads the first post page.

## Backward Compatibility

If an older name-based route is opened, the page resolves the name through the loaded community list and then fetches the matching id.
