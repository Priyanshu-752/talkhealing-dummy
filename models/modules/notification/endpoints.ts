
import {
    API_ENDPOINT,
    REQUEST_METHOD,
} from "../../api/endpoint.types"
import * as SCHEMAS from "./schemas"


const TRANSFORMERS = {
    notificationTransformer: (data:Record<string,any>) => ({
        ...data,
        object_id: String(data.object_id || ''),
        created_on: data.created_on || null,
        edited_on: data.edited_on || null,
    }),
    notificationPaginatedTransformer: (data:Record<string,any>) => ({
        ...data,
        count: parseInt(data.count),
        unread_count: parseInt(data.unread_count || 0),
        results: (data.results || []).map(TRANSFORMERS.notificationTransformer)
    }),

}
export const API_ENDPOINTS = {
    getNotifications: new API_ENDPOINT({
        url: "/notification/notification/",
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.NotificationsPaginated,
        transformer: TRANSFORMERS.notificationPaginatedTransformer,
    }),
    updateNotification: new API_ENDPOINT({
        url: "/notification/notification/{id}/",
        method: REQUEST_METHOD.PATCH,
        response: SCHEMAS.Notification,
        transformer: TRANSFORMERS.notificationTransformer,
    }),
    markAllRead: new API_ENDPOINT({
        url: "/notification/notification/mark-all-read/",
        method: REQUEST_METHOD.POST,
        response: null,
        transformer: null,
    }),

}


