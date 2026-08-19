# Community Detail Admin Edit Plan

Date: 2026-08-07

## Goal

Use `GET /community/{id}/` as the source of truth for the community detail page and expose update controls only to the community author.

## Steps

1. Change community navigation links to use community ids.
2. Keep a fallback that resolves older name-based route values through the community list.
3. Update the community detail endpoint schema from paginated data to a single community object.
4. Add `PATCH /community/{id}/` support to the community store.
5. Render admin-only edit controls when logged-in user id matches `author`.
6. Let admins update name, image, and type.
7. Add community type selection to create-community UI.
8. Do not show owner-id transfer in the edit modal.
