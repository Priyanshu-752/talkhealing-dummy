// import { result } from 'lodash';
import { Instance, types } from 'mobx-state-tree';
import { PaginatedSchemaBase, BaseModelSchemaBase } from '@/models/api/endpoint.types';

export const CommunitySchema = types.model({
    ...BaseModelSchemaBase,
    member: types.array(types.array(types.string)),
    community_name: types.string,
    community_img: types.string,
    commmunity_type: types.maybeNull(types.string),
    description: types.optional(types.maybeNull(types.string), null),
    guidelines: types.optional(types.maybeNull(types.string), null),
    review_first_post: types.optional(types.boolean, false),
    review_research_posts: types.optional(types.boolean, false),
    posting_paused_until: types.optional(types.maybeNull(types.string), null),
    posting_paused_reason: types.optional(types.maybeNull(types.string), null),
    is_archived: types.optional(types.boolean, false),
    author: types.maybeNull(types.string),
    is_member: types.optional(types.boolean, false),
    membership_id: types.optional(types.maybeNull(types.string), null),
    membership_status: types.optional(types.maybeNull(types.string), null),
    current_user_role: types.optional(types.maybeNull(types.string), null),
    member_count: types.optional(types.union(types.number, types.string), 0),
    post_count: types.optional(types.union(types.number, types.string), 0),
    active_member_count: types.optional(types.union(types.number, types.string), 0),
    latest_activity_on: types.optional(types.maybeNull(types.string), null),
    new_conversation_count: types.optional(types.union(types.number, types.string), 0),
    latest_post_preview: types.optional(types.maybeNull(types.string), null),
    posting_controls: types.optional(types.frozen(), {}),
    // created_on: types.maybeNull(types.string),
});
export interface CommunitySchemaType extends Instance<typeof CommunitySchema> { }

export const CommunityPaginated = types.model({
    ...PaginatedSchemaBase,
    results: types.array(CommunitySchema),
});
export interface CommunityPaginatedType extends Instance<typeof CommunityPaginated> { }

export const CommunityPostMediaSchema = types.model({
    ...BaseModelSchemaBase,
    community_name: types.maybeNull(types.string),
    community_img: types.maybeNull(types.string),
    commmunity_type: types.maybeNull(types.string),
});
export interface CommunityPostMediaSchemaType extends Instance<typeof CommunityPostMediaSchema> { }

export const CreatorSchema = types.model({
    id: types.maybe(types.identifier), // Allow null or undefined, though it's not typical for an identifier
    full_name: types.maybe(types.string),
    avatar: types.maybe(types.string),
});

export interface CreatorSchemaType extends Instance<typeof CreatorSchema> { }

export const PostInCommunityContentSchema = types.model({
    ...BaseModelSchemaBase,
    content: types.string,
    post_type: types.string,
    content_type: types.optional(types.maybeNull(types.string), 'Text'),
    status: types.optional(types.maybeNull(types.string), null),
    research_title: types.optional(types.maybeNull(types.string), null),
    research_link: types.optional(types.maybeNull(types.string), null),
    research_source: types.optional(types.maybeNull(types.string), null),
    research: types.optional(types.maybeNull(types.union(types.string, types.frozen())), null),
    research_detail: types.optional(types.maybeNull(types.frozen()), null),
    community: types.maybeNull(types.string),
    creator: types.union(CreatorSchema, types.string), // Either an object or a string
});

export interface PostInCommunityContentSchemaType extends Instance<typeof PostInCommunityContentSchema> { }

export const PostInCommunityMediaSchema = types.model({
    ...BaseModelSchemaBase,
    image: types.maybeNull(types.string),
    media: types.maybeNull(types.string),
    media_type: types.optional(types.maybeNull(types.string), null),
    community_post: types.string,
});
export interface PostInCommunityMediaSchemaType extends Instance<typeof PostInCommunityMediaSchema> { }

export const CommunityContentSchema = types.model({
    ...PostInCommunityContentSchema.properties,
    comment_count: types.number,
    like_count: types.number,
    dislike_count: types.number,
    user_reaction: types.maybeNull(types.string),
    reaction_status: types.maybeNull(types.string),
    is_saved: types.optional(types.boolean, false),
    saved_item_id: types.optional(types.maybeNull(types.string), null),
    media: types.array(PostInCommunityMediaSchema),
});
export interface CommunityContentSchemaType extends Instance<typeof CommunityContentSchema> { }

export const CommunityPaginatedContent = types.model({
    ...PaginatedSchemaBase,
    results: types.array(CommunityContentSchema), // Replace with a defined schema
});
export interface CommunityPaginatedContentType extends Instance<typeof CommunityPaginatedContent> { }

export const PostInIdCommunityData = types.model({
    id: types.maybeNull(types.string),
    edited_on: types.maybeNull(types.string),
    created_on: types.maybeNull(types.string),
    _data: types.maybeNull(types.frozen()),
    content: types.maybeNull(types.string),
    post_type: types.maybeNull(types.string),
    content_type: types.optional(types.maybeNull(types.string), null),
    status: types.optional(types.maybeNull(types.string), null),
    research_title: types.optional(types.maybeNull(types.string), null),
    research_link: types.optional(types.maybeNull(types.string), null),
    research_source: types.optional(types.maybeNull(types.string), null),
    research: types.optional(types.maybeNull(types.union(types.string, types.frozen())), null),
    research_detail: types.optional(types.maybeNull(types.frozen()), null),
    community: types.maybeNull(CommunityPostMediaSchema),
    creator: types.maybeNull(CreatorSchema), // Assuming creator is a single object
    comment_count: types.maybeNull(types.number),
    like_count: types.maybeNull(types.number),
    dislike_count: types.maybeNull(types.number),
    user_reaction: types.maybeNull(types.string),
    reaction_status: types.maybeNull(types.string),
    is_saved: types.optional(types.boolean, false),
    saved_item_id: types.optional(types.maybeNull(types.string), null),
    media: types.maybeNull(types.array(PostInCommunityMediaSchema)), // Ensure it's an array
});

export interface PostInIdCommunityDataType extends Instance<typeof PostInIdCommunityData> { }

export const PostInIdCommunityDataSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(PostInIdCommunityData),
});
export interface PostInIdCommunityDataSchemaType extends Instance<typeof PostInIdCommunityDataSchema> { }
export const IdCommunityData = types.model({
    // ...BaseModelSchemaBase,
    id: types.maybeNull(types.string),
    created_on: types.maybeNull(types.string),
    edited_on: types.maybeNull(types.string),
    _data: types.maybeNull(types.frozen()),
    community_name: types.string,
    community_img: types.string,
    commmunity_type: types.string,
    description: types.optional(types.maybeNull(types.string), null),
    guidelines: types.optional(types.maybeNull(types.string), null),
    review_first_post: types.optional(types.boolean, false),
    review_research_posts: types.optional(types.boolean, false),
    posting_paused_until: types.optional(types.maybeNull(types.string), null),
    posting_paused_reason: types.optional(types.maybeNull(types.string), null),
    is_archived: types.optional(types.boolean, false),
    author: types.maybeNull(types.string), // Author can be null
    is_member: types.optional(types.boolean, false),
    membership_id: types.optional(types.maybeNull(types.string), null),
    membership_status: types.optional(types.maybeNull(types.string), null),
    current_user_role: types.optional(types.maybeNull(types.string), null),
    member_count: types.optional(types.union(types.number, types.string), 0),
    post_count: types.optional(types.union(types.number, types.string), 0),
    active_member_count: types.optional(types.union(types.number, types.string), 0),
    latest_activity_on: types.optional(types.maybeNull(types.string), null),
    new_conversation_count: types.optional(types.union(types.number, types.string), 0),
    latest_post_preview: types.optional(types.maybeNull(types.string), null),
    posting_controls: types.optional(types.frozen(), {}),
    moderators: types.optional(types.frozen(), []),
});

export interface IdCommunityDataType extends Instance<typeof IdCommunityData> { }

export const PostCommunityMemberSchema = types.model({
    ...BaseModelSchemaBase,
    community: types.string,
    member: types.string,
    member_approval_type: types.optional(types.maybeNull(types.string), null),
    role: types.optional(types.maybeNull(types.string), null),
    member_detail: types.optional(types.frozen(), null),
});
export interface PostCommunityMemberSchemaType extends Instance<typeof PostCommunityMemberSchema> { }

export const CommunityMemberPaginatedSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(PostCommunityMemberSchema),
});

export const PostCommentSchema = types.model({
    ...BaseModelSchemaBase,
    content: types.string,
    community_post: types.string,
    user: types.maybeNull(CreatorSchema),
});
export interface PostCommentSchemaType extends Instance<typeof PostCommentSchema> { }

export const CommentSchema = types.model({
    ...PostCommentSchema.properties,
});
export interface CommentSchemaType extends Instance<typeof CommentSchema> { }
export const CommentPaginatedSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(CommentSchema),
});
export interface CommentPaginatedSchemaType extends Instance<typeof CommentPaginatedSchema> { }

export const PostLikeSchema = types.model({
    ...BaseModelSchemaBase,
    reaction_type: types.string,
    created_at: types.Date,
    user: types.string,
    post: types.string,
});
export interface PostLikeSchemaType extends Instance<typeof PostLikeSchema> { }

export const CommunityModerationReportSchema = types.model({
    ...BaseModelSchemaBase,
    community: types.string,
    target_type: types.string,
    target_id: types.maybeNull(types.string),
    type: types.maybeNull(types.string),
    source: types.maybeNull(types.string),
    status: types.string,
    reason: types.maybeNull(types.string),
    detail: types.maybeNull(types.string),
    quote: types.maybeNull(types.string),
    action_label: types.maybeNull(types.string),
    person: types.frozen(),
    reported_by: types.frozen(),
});

export const CommunityModerationPaginatedSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(CommunityModerationReportSchema),
});

export const CommunityAdminActivitySchema = types.model({
    ...BaseModelSchemaBase,
    community: types.string,
    actor: types.frozen(),
    action: types.string,
    label: types.string,
    target_type: types.maybeNull(types.string),
    target_id: types.maybeNull(types.string),
    metadata: types.frozen(),
});

export const CommunityAdminActivityPaginatedSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(CommunityAdminActivitySchema),
});

export const SavedItemSchema = types.model({
    ...BaseModelSchemaBase,
    user: types.string,
    target_type: types.string,
    target_id: types.string,
    title: types.optional(types.string, ''),
    meta: types.optional(types.string, ''),
    category: types.optional(types.string, ''),
    href: types.optional(types.string, ''),
    saved_on: types.optional(types.maybeNull(types.string), null),
    target_missing: types.optional(types.boolean, false),
});

export const SavedItemPaginatedSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(SavedItemSchema),
});

export const ResearchSchema = types.model({
    ...BaseModelSchemaBase,
    title: types.string,
    content: types.maybeNull(types.string),
    description: types.maybeNull(types.string),
    summary: types.maybeNull(types.string),
    found: types.maybeNull(types.string),
    studied: types.maybeNull(types.string),
    limitations: types.maybeNull(types.string),
    source: types.maybeNull(types.string),
    research_link: types.maybeNull(types.string),
    evidence_type: types.maybeNull(types.string),
    status: types.maybeNull(types.string),
    community: types.frozen(),
    author: types.string,
    is_saved: types.optional(types.boolean, false),
    saved_item_id: types.optional(types.maybeNull(types.string), null),
});

export const ResearchPaginatedSchema = types.model({
    ...PaginatedSchemaBase,
    results: types.array(ResearchSchema),
});
