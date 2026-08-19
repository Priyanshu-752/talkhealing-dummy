import { API_ENDPOINT, REQUEST_METHOD } from '../../api/endpoint.types';
import * as SCHEMAS from './schemas';

const TRANSFORMERS = {
    mediaTransformer: (data: Record<string, any>) => ({
        ...data,
        created_on: new Date(data.created_on),
        edited_on: new Date(data.edited_on),
    }),
    // mediaTransformer: (data: Record<string, any>) => ({
    //     ...data,
    //     created_on: new Date(data.created_on),
    //     edited_on: new Date(data.edited_on),
    // }),
    postIdMediaTransformer: (data: Record<string, any>) => ({
        ...data,
    }),
    userTransformer: (data: Record<string, any>) => ({
        ...data,
        created_on: new Date(data.created_on),
        edited_on: new Date(data.edited_on),
        media: data.media.map(TRANSFORMERS.mediaTransformer),
    }),

    userActionsTransformer: (data: Record<string, any>) => ({
        ...data,
        created_on: new Date(data.created_on),
        edited_on: new Date(data.edited_on),
        created_at: new Date(data.created_at),
    }),
    //first the created,edited keys are transformed in userTransformer,
    // inside that media array has created,edited on keys that are transformed using mediatransformer
    // results:[{created_on,edited_on, media:[{created_on,edited_on}...]}]
    communitiesPaginatedTransformer: (data: Record<string, any>) => ({
        ...data,
        results: data.results.map(TRANSFORMERS.userTransformer),
    }),
    baseCommunitiesPaginatedTransformer: (data: Record<string, any>) => ({
        ...data,
        results: data.results.map(TRANSFORMERS.mediaTransformer),
    }),

};
export const API_ENDPOINTS = {
    getCommunities: new API_ENDPOINT({
        url: '/community/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommunityPaginated,
        transformer: TRANSFORMERS.baseCommunitiesPaginatedTransformer,
    }),
    getMyCommunities: new API_ENDPOINT({
        url: '/community/my-communities/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommunityPaginated,
        transformer: TRANSFORMERS.baseCommunitiesPaginatedTransformer,
    }),
    getIDCommunity: new API_ENDPOINT({
        url: '/community/{id}/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.IdCommunityData,
        transformer: TRANSFORMERS.postIdMediaTransformer,
    }),
    updateCommunity: new API_ENDPOINT({
        url: '/community/{id}/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.IdCommunityData,
        transformer: TRANSFORMERS.postIdMediaTransformer,
    }),

    getCommunityContent: new API_ENDPOINT({
        url: '/community/post',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.PostInIdCommunityData,
        transformer: null,

    }),
    getIdSpecificPost: new API_ENDPOINT({
        url: '/community/post/{id}/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.PostInIdCommunityData,
        transformer: null,
    }),
    postCommunity: new API_ENDPOINT({
        url: '/community/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.CommunityPostMediaSchema,
        transformer: TRANSFORMERS.mediaTransformer,
    }),

    postInCommunity: new API_ENDPOINT({
        url: '/community/post/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.PostInCommunityContentSchema,
        transformer: TRANSFORMERS.mediaTransformer,

    }),
    deleteCommunityPost: new API_ENDPOINT({
        url: '/community/post/{id}/',
        method: REQUEST_METHOD.DELETE,
        response: null,
        transformer: null,
    }),
    postInCommunityMedia: new API_ENDPOINT({
        url: '/community/media/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.PostInCommunityMediaSchema,
        transformer: TRANSFORMERS.mediaTransformer,

    }),
    postCommunityMember: new API_ENDPOINT({
        url: '/community/member/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.PostCommunityMemberSchema,
        transformer: TRANSFORMERS.mediaTransformer,
    }),
    approveCommunityMember: new API_ENDPOINT({
        url: '/community/member/{id}/approval/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.PostCommunityMemberSchema,
        transformer: TRANSFORMERS.mediaTransformer,
    }),
    updateCommunityMemberRole: new API_ENDPOINT({
        url: '/community/member/{id}/role/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.PostCommunityMemberSchema,
        transformer: TRANSFORMERS.mediaTransformer,
    }),
    deleteCommunityMember: new API_ENDPOINT({
        url: '/community/member/{id}/',
        method: REQUEST_METHOD.DELETE,
        response: SCHEMAS.PostCommunityMemberSchema,
        transformer: null,
    }),
    getCommunityMembers: new API_ENDPOINT({
        url: '/community/{id}/members/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommunityMemberPaginatedSchema,
        transformer: null,
    }),
    getCommunityJoinRequests: new API_ENDPOINT({
        url: '/community/{id}/join-requests/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommunityMemberPaginatedSchema,
        transformer: null,
    }),
    getCommunityAdminSummary: new API_ENDPOINT({
        url: '/community/{id}/admin-summary/',
        method: REQUEST_METHOD.GET,
        response: null,
        transformer: null,
    }),
    getCommunityModeration: new API_ENDPOINT({
        url: '/community/{id}/moderation/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommunityModerationPaginatedSchema,
        transformer: null,
    }),
    updateCommunityModeration: new API_ENDPOINT({
        url: '/community/moderation/{id}/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.CommunityModerationReportSchema,
        transformer: null,
    }),
    updateCommunityPostingControls: new API_ENDPOINT({
        url: '/community/{id}/posting-controls/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.IdCommunityData,
        transformer: null,
    }),
    transferCommunityOwnership: new API_ENDPOINT({
        url: '/community/{id}/ownership/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.IdCommunityData,
        transformer: null,
    }),
    archiveCommunity: new API_ENDPOINT({
        url: '/community/{id}/archive/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.IdCommunityData,
        transformer: null,
    }),
    getCommunityActivity: new API_ENDPOINT({
        url: '/community/{id}/activity/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommunityAdminActivityPaginatedSchema,
        transformer: null,
    }),
    getSavedItems: new API_ENDPOINT({
        url: '/community/saved-item/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.SavedItemPaginatedSchema,
        transformer: null,
    }),
    saveItem: new API_ENDPOINT({
        url: '/community/saved-item/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.SavedItemSchema,
        transformer: null,
    }),
    deleteSavedItem: new API_ENDPOINT({
        url: '/community/saved-item/{id}/',
        method: REQUEST_METHOD.DELETE,
        response: SCHEMAS.SavedItemSchema,
        transformer: null,
    }),
    globalSearch: new API_ENDPOINT({
        url: '/community/search/',
        method: REQUEST_METHOD.GET,
        response: null,
        transformer: null,
    }),
    getSearchHistory: new API_ENDPOINT({
        url: '/community/search-history/',
        method: REQUEST_METHOD.GET,
        response: null,
        transformer: null,
    }),
    deleteSearchHistory: new API_ENDPOINT({
        url: '/community/search-history/{id}/',
        method: REQUEST_METHOD.DELETE,
        response: null,
        transformer: null,
    }),
    getTrendingSearches: new API_ENDPOINT({
        url: '/community/search-history/trending/',
        method: REQUEST_METHOD.GET,
        response: null,
        transformer: null,
    }),
    reportItem: new API_ENDPOINT({
        url: '/report/',
        method: REQUEST_METHOD.POST,
        response: null,
        transformer: null,
    }),
    getResearch: new API_ENDPOINT({
        url: '/research/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.ResearchPaginatedSchema,
        transformer: null,
    }),
    getResearchDetail: new API_ENDPOINT({
        url: '/research/{id}/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.ResearchSchema,
        transformer: null,
    }),
    postResearch: new API_ENDPOINT({
        url: '/research/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.ResearchSchema,
        transformer: null,
    }),
    updateResearch: new API_ENDPOINT({
        url: '/research/{id}/',
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.ResearchSchema,
        transformer: null,
    }),
    postComment: new API_ENDPOINT({
        url: 'community/comment/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.PostCommentSchema,
        transformer: TRANSFORMERS.mediaTransformer,
    }),
    getAllComments: new API_ENDPOINT({
        url: 'community/comment/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommentPaginatedSchema,
        transformer: TRANSFORMERS.baseCommunitiesPaginatedTransformer,
    }),
    getIdSpecificComment: new API_ENDPOINT({
        url: 'community/comment/{id}/',
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CommentSchema,
        transformer: TRANSFORMERS.mediaTransformer,
    }),
    likeDislikePost: new API_ENDPOINT({
        url: '/community/post-like-dislike/',
        method: REQUEST_METHOD.POST,
        response: SCHEMAS.PostLikeSchema,
        transformer: null,
    }),

};
