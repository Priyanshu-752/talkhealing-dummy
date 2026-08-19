import { flow, types } from 'mobx-state-tree';
import { ACTION_RESPONSES } from '../../api/endpoint.types';
import { withEnvironment } from '../../extensions/with-environment';
import { API_ENDPOINTS } from './endpoints';
import * as CommunitySchema from './schemas';

export const CommunityStore = types.model({
    communityData: types.maybeNull(CommunitySchema.CommunityPaginated),
    communityPostedData: types.maybeNull(CommunitySchema.CommunityPaginatedContent),
    postInCommunityData: types.maybeNull(CommunitySchema.PostInCommunityContentSchema),
    postInCommunityMedia: types.maybeNull(CommunitySchema.PostInCommunityMediaSchema),
    postedCommunity: types.maybeNull(CommunitySchema.CommunityPostMediaSchema),
    idCommunityData: types.maybeNull(CommunitySchema.IdCommunityData),
    postedCommunityMmeber: types.maybeNull(CommunitySchema.PostCommunityMemberSchema),
    feedComments: types.maybeNull(CommunitySchema.CommentPaginatedSchema),
    idFeedData: types.maybeNull(CommunitySchema.CommentSchema),
    postInIdCommunityData: types.maybeNull(CommunitySchema.PostInIdCommunityDataSchema),
})
    .extend(withEnvironment)
    .actions((self) => ({
        getCommunity: flow(function* (page?: number, pageSize?: number, search?: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunities, {
                ...(page ? { page } : {}),
                ...(pageSize ? { page_size: pageSize } : {}),
                ...(search ? { search } : {}),
            });

            switch (response.status) {
                case 200:
                    self.communityData = CommunitySchema.CommunityPaginated.create(response.data);
                    return { ...ACTION_RESPONSES.success, data: response.data };
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        getMyCommunities: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getMyCommunities, params);
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        postCommunity: flow(function* (data: FormData) {
            const response = yield self.environment.api.call(API_ENDPOINTS.postCommunity, data, {}, {
                'Content-Type': 'multipart/form-data',
            });
            switch (response.status) {
                case 201:
                    self.postedCommunity = CommunitySchema.CommunityPostMediaSchema.create(response.data);
                    return ACTION_RESPONSES.success;
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        getPostInIdCommunityData: flow(function* (
            communityId?: string,
            page?: number,
            pageSize?: number,
            search?: string,
            options: Record<string, any> = {}
        ) {
            const response = yield self.environment.api.call(
                API_ENDPOINTS.getCommunityContent,
                {
                    ...(communityId ? { community: communityId } : {}),
                    ...(page ? { page } : {}),
                    ...(pageSize ? { page_size: pageSize } : {}),
                    ...(search ? { search } : {}),
                    ...options,
                }
            );
            switch (response.status) {
              case 200:
                try {
                  self.postInIdCommunityData = CommunitySchema.PostInIdCommunityDataSchema.create(response.data);
                  return { ...ACTION_RESPONSES.success, data: response.data };
                } catch (error) {
                  console.error('Schema validation failed:', error);
                  return ACTION_RESPONSES.failure;
                }
              case 400:
                return ACTION_RESPONSES.failure;
              default:
                console.error('UNHANDLED ERROR');
                return ACTION_RESPONSES.failure;
            }
          }),

        getCommunityPostDetail: flow(function* (postId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getIdSpecificPost, {}, { id: postId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        postInCommunityContent: flow(function* (data: { [key: string]: any }) {
            const response = yield self.environment.api.call(API_ENDPOINTS.postInCommunity, data);
            switch (response.status) {
                case 201:
                    self.postInCommunityData = CommunitySchema.PostInCommunityContentSchema.create(response.data);
                    return { ...ACTION_RESPONSES.success, data: response.data };
                case 400:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                case 401:
                case 403:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        createPostInCommunityMedia: flow(function* (data: FormData) {
            const response = yield self.environment.api.call(API_ENDPOINTS.postInCommunityMedia, data, {}, {
                'Content-Type': 'multipart/form-data',
            });
            switch (response.status) {
                case 201:
                    self.postInCommunityMedia = CommunitySchema.PostInCommunityMediaSchema.create(response.data);
                    return ACTION_RESPONSES.success;
                case 400:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                case 401:
                case 403:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        getCommunityPostedData: flow(function* () {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunityContent);

            switch (response.status) {
                case 200:
                    self.communityPostedData = CommunitySchema.CommunityPaginatedContent.create(response.data);
                    return ACTION_RESPONSES.success;
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        getIdSpecificCommunity: flow(function* (id: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getIDCommunity, {}, { id });
            switch (response.status) {
                case 200:
                    self.idCommunityData = CommunitySchema.IdCommunityData.create(response.data);
                    return ACTION_RESPONSES.success;
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        deleteCommunityPost: flow(function* (postId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.deleteCommunityPost, {}, { id: postId });
            switch (response.status) {
                case 200:
                case 204:
                    return ACTION_RESPONSES.success;
                case 400:
                case 401:
                case 403:
                case 404:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        updateCommunity: flow(function* (id: string, data: FormData | Record<string, any>) {
            const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
            const response = yield self.environment.api.call(API_ENDPOINTS.updateCommunity, data, { id }, headers);
            switch (response.status) {
                case 200:
                    self.idCommunityData = CommunitySchema.IdCommunityData.create(response.data);
                    return ACTION_RESPONSES.success;
                case 400:
                case 401:
                case 403:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        createCommunityMember: flow(function* (communityId: string, memberId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.postCommunityMember, { community: communityId, member: memberId }, {});
            switch (response.status) {
                case 201:
                    self.postedCommunityMmeber = CommunitySchema.PostCommunityMemberSchema.create(response.data);
                    return { ...ACTION_RESPONSES.success, data: response.data };
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        deleteCommunityMember: flow(function* (membershipId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.deleteCommunityMember, {}, { id: membershipId });
            switch (response.status) {
                case 200:
                case 204:
                    self.postedCommunityMmeber = null;
                    return ACTION_RESPONSES.success;
                case 400:
                case 401:
                case 403:
                case 404:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        approveCommunityMember: flow(function* (membershipId: string, memberApprovalType: 'Approved' | 'Rejected') {
            const response = yield self.environment.api.call(
                API_ENDPOINTS.approveCommunityMember,
                { member_approval_type: memberApprovalType },
                { id: membershipId }
            );
            switch (response.status) {
                case 200:
                    return { ...ACTION_RESPONSES.success, data: response.data };
                case 400:
                case 401:
                case 403:
                case 404:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    return ACTION_RESPONSES.failure;
            }
        }),

        updateCommunityMemberRole: flow(function* (membershipId: string, role: 'Moderator' | 'Member' | 'Restricted') {
            const response = yield self.environment.api.call(API_ENDPOINTS.updateCommunityMemberRole, { role }, { id: membershipId });
            switch (response.status) {
                case 200:
                    return { ...ACTION_RESPONSES.success, data: response.data };
                case 400:
                case 401:
                case 403:
                case 404:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
                default:
                    console.error('UNHANDLED ERROR');
                    return ACTION_RESPONSES.failure;
            }
        }),

        getCommunityMembers: flow(function* (communityId: string, params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunityMembers, params, { id: communityId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getCommunityJoinRequests: flow(function* (communityId: string, params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunityJoinRequests, params, { id: communityId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getCommunityAdminSummary: flow(function* (communityId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunityAdminSummary, {}, { id: communityId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getCommunityModeration: flow(function* (communityId: string, params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunityModeration, params, { id: communityId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        updateCommunityModeration: flow(function* (moderationId: string, data: Record<string, any>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.updateCommunityModeration, data, { id: moderationId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        updateCommunityPostingControls: flow(function* (communityId: string, data: Record<string, any>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.updateCommunityPostingControls, data, { id: communityId });
            if (response.status === 200) {
                self.idCommunityData = CommunitySchema.IdCommunityData.create(response.data);
                return { ...ACTION_RESPONSES.success, data: response.data };
            }
            return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        transferCommunityOwnership: flow(function* (communityId: string, newOwnerMemberId: string) {
            const response = yield self.environment.api.call(
                API_ENDPOINTS.transferCommunityOwnership,
                { new_owner_member_id: newOwnerMemberId },
                { id: communityId }
            );
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        archiveCommunity: flow(function* (communityId: string, isArchived: boolean) {
            const response = yield self.environment.api.call(API_ENDPOINTS.archiveCommunity, { is_archived: isArchived }, { id: communityId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getCommunityActivity: flow(function* (communityId: string, params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCommunityActivity, params, { id: communityId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getSavedItems: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getSavedItems, params);
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        saveItem: flow(function* (targetType: 'CommunityPost' | 'Research', targetId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.saveItem, { target_type: targetType, target_id: targetId });
            return response.status === 200 || response.status === 201
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        deleteSavedItem: flow(function* (savedItemId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.deleteSavedItem, {}, { id: savedItemId });
            return response.status === 200 || response.status === 204
                ? ACTION_RESPONSES.success
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        globalSearch: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.globalSearch, params);
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getSearchHistory: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getSearchHistory, params);
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        deleteSearchHistory: flow(function* (historyId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.deleteSearchHistory, {}, { id: historyId });
            return response.status === 200 || response.status === 204
                ? ACTION_RESPONSES.success
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getTrendingSearches: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getTrendingSearches, params);
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        reportItem: flow(function* (data: Record<string, any>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.reportItem, data);
            return response.status === 200 || response.status === 201
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getResearch: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getResearch, params);
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        getResearchDetail: flow(function* (researchId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getResearchDetail, {}, { id: researchId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        postResearch: flow(function* (data: Record<string, any>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.postResearch, data);
            return response.status === 201
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        updateResearch: flow(function* (researchId: string, data: Record<string, any>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.updateResearch, data, { id: researchId });
            return response.status === 200
                ? { ...ACTION_RESPONSES.success, data: response.data }
                : { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
        }),

        postCommentFeed: flow(function* (data: Record<string, string>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.postComment, data, {});
            switch (response.status) {
                case 201:
                    return ACTION_RESPONSES.success;
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        getCommentsFeed: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getAllComments, params);
            switch (response.status) {
                case 200:
                    self.feedComments = CommunitySchema.CommentPaginatedSchema.create(response.data);
                    return { ...ACTION_RESPONSES.success, data: response.data };
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),
        getIdCommentFeed: flow(function* (id: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getIdSpecificComment, {}, { id });
            switch (response.status) {
                case 200:
                    self.idFeedData = CommunitySchema.CommentSchema.create(response.data);
                    return ACTION_RESPONSES.success;
                case 400:
                    return ACTION_RESPONSES.failure;
                default:
                    console.error('UNHANDLED ERROR');
                    break;
            }

            return ACTION_RESPONSES.failure;
        }),

        postLikeDislike: flow(function* (data: Record<string, any>) {
            const response = yield self.environment.api.call(API_ENDPOINTS.likeDislikePost, data);

            const handleLikeDislikeState = (post: any) => {
                const currentReaction = post.user_reaction || null;
                let likeCount = post.like_count || 0;
                let dislikeCount = post.dislike_count || 0;
                let nextReaction = data.reaction_type;

                if (currentReaction === data.reaction_type) {
                    if (data.reaction_type === 'Like') {
                        likeCount = Math.max(0, likeCount - 1);
                    } else if (data.reaction_type === 'Dislike') {
                        dislikeCount = Math.max(0, dislikeCount - 1);
                    }
                    nextReaction = null;
                } else if (data.reaction_type === 'Like') {
                    likeCount += 1;
                    if (currentReaction === 'Dislike') {
                        dislikeCount = Math.max(0, dislikeCount - 1);
                    }
                } else if (data.reaction_type === 'Dislike') {
                    dislikeCount += 1;
                    if (currentReaction === 'Like') {
                        likeCount = Math.max(0, likeCount - 1);
                    }
                }

                post.like_count = likeCount;
                post.dislike_count = dislikeCount;
                post.user_reaction = nextReaction;
                post.reaction_status = nextReaction || 'None';
            };

            const updateKnownPost = () => {
                const postLists = [
                    self.communityPostedData?.results,
                    self.postInIdCommunityData?.results,
                ];

                postLists.forEach((posts) => {
                    const post = posts?.find((item) => item.id === data.post);
                    if (post) {
                        handleLikeDislikeState(post);
                    }
                });
            };

            switch (response.status) {
              case 201:
              case 200:
              case 204:
                updateKnownPost();
                return ACTION_RESPONSES.success;
              case 400:
              case 401:
              case 403:
                return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
              default:
                console.error('UNHANDLED ERROR');
                return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data };
            }
          }),
    }));
