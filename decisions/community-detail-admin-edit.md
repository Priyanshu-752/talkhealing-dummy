# Decision: Community Detail Uses Retrieve API

Date: 2026-08-07

## Decision

The community detail route now uses `/community/{id}/` for canonical community details.

## Rationale

The retrieve API returns the fields needed for page-level permissions, especially `author`. The page can compare `author` with the logged-in user id before showing admin actions.

## Update Contract

Admin updates use `PATCH /community/{id}/` with:

- `community_name`
- `community_img`
- `commmunity_type`

## Update

The detail-page edit modal does not expose the owner transfer field. Ownership transfer should be handled by a dedicated flow if needed later.
