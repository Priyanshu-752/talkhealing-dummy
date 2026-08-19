# Saved, Notifications, And Saved State

Date: 2026-08-12

This document describes the implemented frontend behavior for saved items, notifications, saved-state indicators, and related loading states.

## Routes And Components

- `/saved` renders `SavedPage` from `components/talk/saved-notifications-api-pages.tsx`.
- `/notifications` renders `NotificationsPage` from `components/talk/saved-notifications-api-pages.tsx`.
- The older `components/talk/saved-notifications-pages.tsx` re-exports the API-backed pages and should not be used for static data.

## Saved Page

The Saved page is API-backed and only supports posts and research.

Supported filters:

- `All`
- `Posts`
- `Research`

API calls:

```http
GET /community/saved-item/?page=1&page_size=10
GET /community/saved-item/?target_type=CommunityPost&page=1&page_size=10
GET /community/saved-item/?target_type=Research&page=1&page_size=10
GET /community/saved-item/?search={term}&page=1&page_size=10
```

Search behavior:

- Search is server-side through the `search` query parameter.
- The input is debounced for 500 ms before the request is sent.
- Pagination resets to page 1 after the debounced search term changes.
- Stale search responses are ignored so older requests do not overwrite newer results.

Pagination:

- Classic page-number pagination is used.
- Page size is 10.
- The UI renders Previous, numbered pages, Next, and `Showing x-y of total`.
- Filter and search changes call the API instead of filtering the full list on the frontend.

Expected saved row fields:

- `id`
- `target_type`
- `target_id`
- `title`
- `meta`
- `category`
- `href`
- `saved_on`
- `target_missing`

Community saved items are intentionally not supported in the UI.

## Notifications Page

The Notifications page is API-backed and renders available backend notifications without dummy rows.

Supported filters:

- `All`
- `Unread`

API calls:

```http
GET /notification/notification/?page=1&page_size=10
GET /notification/notification/?is_read=false&page=1&page_size=10
PATCH /notification/notification/{id}/
POST /notification/notification/mark-all-read/
```

Pagination:

- Classic page-number pagination is used.
- Page size is 10.
- The unread filter calls the API with `is_read=false`.

Read behavior:

- Row-level Read calls `notificationStore.markNotificationRead(id)`.
- View opens the linked post/research dialog in place when possible and marks the notification read.
- Mark all as read calls `notificationStore.markAllRead()`.
- After read changes, the current page is refreshed so the count and list stay aligned.

Expected notification response fields:

- `id`
- `title`
- `message`
- `category`
- `action`
- `href`
- `is_read`
- `created_on`
- `unread_count` on the paginated list response

Header badge:

- `AppShell` fetches `GET /notification/notification/?page=1&page_size=1` after login.
- The badge uses `notificationStore.unreadCount`.
- Counts over 99 render as `99+`.

## Inline View Behavior

Saved rows and notification rows avoid unnecessary navigation when the target can be opened locally.

- `/?post={id}` opens `PostDialog` in the current screen.
- `/?research={id}` opens `ResearchSummaryDialog` in the current screen.
- Other internal hrefs may still navigate with `router.push`.

Share URLs can remain as `/?post={id}` or `/?research={id}` for external sharing.

## Saved State Indicators

Posts and research use saved state from API responses:

- `is_saved`
- `saved_item_id`

Frontend schemas now preserve these fields for:

- community post list/detail models
- home feed post models
- research models

UI behavior:

- Unsaved items show `FaRegBookmark`.
- Saved items show filled `FaBookmark`.
- Save buttons call `communityStore.saveItem(targetType, targetId)`.
- Unsave buttons call `communityStore.deleteSavedItem(savedItemId)`.

Screens/components using this:

- `PostCard`
- `PostDialog`
- `LatestResearchPage`

## Loading States

API-backed list screens use skeleton rows while loading. This replaces visible `Loading...` text for the main saved/notification list states.

Shared skeleton components are in:

- `components/ui/skeleton.tsx`
- `components/talk/loading-skeletons.tsx`

Post detail comments still use infinite-scroll style pagination with `page_size=10`, because that was requested specifically for the dialog comment stream. Saved and Notifications use classic pagination.
