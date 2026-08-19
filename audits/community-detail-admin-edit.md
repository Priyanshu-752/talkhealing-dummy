# Audit: Community Detail Admin Edit

Date: 2026-08-07

## Scope

Checked community detail page loading, routing, schema shape, and related posting modals.

## Findings

- The detail page previously used the route name and searched list data instead of loading `/community/{id}/`.
- The frontend schema treated `/community/{id}/` as paginated even though the API returns a single object.
- Older post modals referenced `idCommunityData.results`, which no longer matches the single-object API contract.

## Result

The page now fetches single community details, gates edit controls by `author`, and older modal references use `idCommunityData.id` and `idCommunityData.community_name`.

The edit modal now exposes only name, type, and image. The owner-id field was removed from this UI.
