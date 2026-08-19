# Knowledgebase: Community Detail Admin Edit

Date: 2026-08-07

## Admin Check

Use:

```ts
community.author === loggedInUser.id
```

Only then show update controls.

## Editable Fields

- Community name
- Community type: `Public` or `Private`
- Community image

## Notes

The API field is spelled `commmunity_type` with three `m` characters. Keep that spelling in frontend payloads and schemas.

Community detail data does not include posts. Use the community post filter API for feed data.

Private communities should show the locked join prompt to non-admin users.

Use `communityStore.createCommunityMember(current.id, currentUserId)` for the join action.
