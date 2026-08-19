# Saved And Notifications API Audit

Date: 2026-08-12

Status: Superseded by `docs/saved-notifications-current.md`.

This file is the original audit captured before implementation. It is kept for context only; the current frontend/backend contract is documented in `docs/saved-notifications-current.md`.

This note checks the current backend APIs against the Saved and Notifications UI in `components/talk/saved-notifications-pages.tsx`.

## Short Answer

Historical finding before implementation: saved APIs were not yet fully wired to the UI.

Historical finding before implementation: notification APIs were not yet fully wired to the UI.

The backend had enough saved/bookmark support for post and research card buttons, and it had a notification model/list endpoint. At the time of this audit, the dedicated `/saved` and `/notifications` UI pages had not yet been connected to backend data.

## Current UI Contract

### Saved Page

Current target UI should show a private library with:

- Filters: `All`, `Posts`, `Research`
- Search: text search over saved item title/meta/category
- Row fields: icon, title, meta text, href, action label
- Expected categories:
  - `Posts`
  - `Research`

Current implementation uses static `savedItems` in `components/talk/saved-notifications-pages.tsx`.

Community saved items are intentionally out of scope. The `Communities` saved filter should be removed from the UI.

### Notifications Page

Current target UI should show:

- A plain list of available notifications from the backend
- No category filters for now
- A row-level view/open action
- A row-level mark-read action
- `Mark all as read` action
- Row fields: icon, title, meta text, href, action label
- Highlight for unread rows

Current implementation uses static `notificationItems` in `components/talk/saved-notifications-pages.tsx`.

## Saved API Status

### Backend Exists

Model:

- `community.models.SavedItem`
- Fields:
  - `user`
  - `target_type`
  - `target_id`
- Supported target types:
  - `CommunityPost`
  - `Research`
- Unique constraint:
  - one saved item per `user + target_type + target_id`

Routes:

- `GET /community/saved-item/`
- `GET /community/saved-item/?target_type=CommunityPost`
- `GET /community/saved-item/?target_type=Research`
- `POST /community/saved-item/`
- `DELETE /community/saved-item/{id}/`

Create payload:

```json
{
  "target_type": "CommunityPost",
  "target_id": "uuid"
}
```

Current serializer returns raw saved-item fields only:

```json
{
  "id": "saved item id",
  "user": "user id",
  "target_type": "CommunityPost",
  "target_id": "target id",
  "created_on": "date"
}
```

### Frontend Already Uses Saved Toggle

Existing frontend methods:

- `communityStore.saveItem(targetType, targetId)`
- `communityStore.deleteSavedItem(savedItemId)`

Existing card-level usage:

- `PostCard`
- `PostDialog`
- `LatestResearchPage`

Post and research API responses already include:

- `is_saved`
- `saved_item_id`

That means the save/unsave button state is supported for posts and research.

### Saved API Gaps For The `/saved` Page

The current `GET /community/saved-item/` response is not enough for the Saved page UI because it does not include display data.

Needed backend response fields:

- saved item id
- target type/category
- target id
- saved date
- title
- meta text or structured metadata
- href or enough fields to build href
- community name when available
- target status/access info

Out-of-scope:

- Do not add `Community` as a valid `SavedItem.TargetType` right now.
- Remove the `Communities` filter/row type from the Saved UI.

Recommended enriched response shape:

```json
{
  "id": "saved item id",
  "target_type": "CommunityPost",
  "target_id": "post id",
  "saved_on": "2026-08-12T00:00:00Z",
  "title": "How did you rebuild confidence after rehabilitation?",
  "meta": "Post - Heart Health - Saved yesterday",
  "category": "Posts",
  "href": "/?post=post id"
}
```

## Notifications API Status

### Backend Exists

Model:

- `notification.models.Notification`
- Fields:
  - `title`
  - `image`
  - `message`
  - `target_user`
  - `actions`
  - `is_read`
  - `content_type`
  - `object_id`
  - `content_object`
  - `notification_type`

ViewSet:

- `NotificationViewSet`
- Auth required
- Methods:
  - `GET`
  - `PATCH`
- Queryset is scoped to the logged-in user and ordered by `created_on DESC`.

Actual backend route from `talk_healing/urls.py` + `notification/urls.py` appears to be:

- `GET /notification/notification/`
- `PATCH /notification/notification/{id}/`

Existing notification events:

- Post like/dislike creates a notification for the post creator.
- Community member join creates a notification for the community owner.
- Community member leave creates a notification for the community owner.

### Frontend Store Exists But Is Not Used By The UI Page

Existing frontend store:

- `notificationStore.getNotifications()`
- `notificationStore.notificationsPaginated`

Current endpoint configured in frontend:

- `/api/notification/`

This does not match the backend route found in code (`/notification/notification/`) unless there is URL rewriting outside this repo.

### Notification API Gaps For The `/notifications` Page

Current UI should not filter by notification category yet. It should render whatever notifications the backend already returns.

Currently implemented backend events include:

- post reaction
- member joined
- member left

Later notification event types can be added after the first real list/read implementation:

- comment/reply notifications
- mention notifications
- moderation/report notifications for owners/moderators
- join approval/rejection notifications for members
- role change/restriction notifications
- community update notifications

Required now:

- fetch the logged-in user's notification list
- open/view a notification target when a usable URL/object is available
- mark one notification as read
- mark-all-as-read endpoint

Optional later:

- unread-count behavior beyond the current list response
- reliable normalized category values
- richer notification-specific icons
- category filters

Serializer/schema issues to fix:

- Frontend schema has `object_id: types.integer`, but backend model uses UUID.
- Frontend endpoint response declares `SCHEMAS.Notification`, but transformer expects a paginated response. It should use `NotificationsPaginated`.
- Backend serializer only expands `content_object` for `CommunityPostLikeDislike`; other notification objects return `null`.
- The UI needs category/action/href fields, but the current notification serializer does not normalize them.

Recommended notification row response shape:

```json
{
  "id": "notification id",
  "title": "James replied to your Heart Health post",
  "message": "This helped me feel more prepared...",
  "category": "Replies",
  "action": "View",
  "href": "/?post=post id",
  "is_read": false,
  "created_on": "2026-08-12T00:00:00Z",
  "image": null
}
```

Recommended support endpoints:

- `GET /notification/notification/`
- `PATCH /notification/notification/{id}/` with `{ "is_read": true }`
- `POST /notification/notification/mark-all-read/`

Later support endpoint:

- `GET /notification/notification/unread-count/`

## What Is Needed Next

### Backend Tasks

1. Enrich `SavedItemSerializer` or add a dedicated saved library endpoint.
2. Keep saved item support limited to `CommunityPost` and `Research`.
3. Add frontend-friendly saved row fields: `title`, `meta`, `category`, `href`, `saved_on`.
4. Confirm notification route naming and either expose `/api/notification/` or update frontend to `/notification/notification/`.
5. Fix notification schema alignment: `object_id` should be UUID/string on the frontend.
6. Add mark-all-read support.
7. Add enough notification action data for the View/Open action.
8. Normalize notification serializer output for simple UI rows.

### Frontend Tasks

1. Replace static `savedItems` with a real `getSavedItems` store action.
2. Add saved list endpoint/schema in `models/modules/communities`.
3. Add loading skeleton and API error/empty states on `/saved`.
4. Remove the `Communities` saved filter and static community saved row from the UI.
5. Replace static `notificationItems` with `notificationStore.getNotifications()`.
6. Remove notification category filters for now.
7. Fix notification endpoint path if backend route remains `/notification/notification/`.
8. Fix notification schema response type and `object_id`.
9. Wire row-level View/Open behavior.
10. Wire row-level mark-read behavior.
11. Wire `Mark all as read` to the backend once available.
12. Use unread count in the app shell/header notification badge later if needed.

## Implementation Priority

1. Saved page for posts/research, because save toggles already work.
2. Notification route/schema fix, so current notifications can render.
3. View/Open notification target.
4. Mark individual notification as read.
5. Mark all notifications as read.
6. Missing notification event types and unread count later.

## Current Verdict

Saved:

- Toggle APIs: yes.
- Saved page API: partially, but not enough display data.
- Scope: posts and research only.
- Community saved items: intentionally not needed.

Notifications:

- List/read-state infrastructure: yes.
- Frontend route/schema wiring: needs fixes.
- UI category filters: intentionally not needed right now.
- View/Open: needs reliable target/action data.
- Mark individual read: available through `PATCH`, needs frontend wiring.
- Mark all read: missing.
- Unread count and richer event coverage: later.
