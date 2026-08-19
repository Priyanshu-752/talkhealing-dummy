import { types, flow } from "mobx-state-tree"
import { withEnvironment } from "../../extensions/with-environment"
import * as SCHEMAS from "./schemas"
import { API_ENDPOINTS } from "./endpoints"
import { ACTION_RESPONSES } from "@/models/api/endpoint.types"

export const NotificationStore = types
    .model({
        notificationsPaginated: types.maybeNull(SCHEMAS.NotificationsPaginated),
        unreadCount: types.optional(types.number, 0),
    })
    .extend(withEnvironment)
    .actions((self) => ({
        getNotifications: flow(function* (params: Record<string, any> = {}) {
            const response = yield self.environment.api.call(API_ENDPOINTS.getNotifications, params)
            switch (response.status) {
                case 200:
                    self.notificationsPaginated = SCHEMAS.NotificationsPaginated.create(response.data)
                    self.unreadCount = response.data.unread_count || 0
                    return { ...ACTION_RESPONSES.success, data: response.data }
                default:
                    return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data }
            }
        }),
        markNotificationRead: flow(function* (notificationId: string) {
            const response = yield self.environment.api.call(API_ENDPOINTS.updateNotification, { is_read: true }, { id: notificationId })
            if (response.status === 200) {
                self.unreadCount = Math.max(0, self.unreadCount - 1)
                return { ...ACTION_RESPONSES.success, data: response.data }
            }
            return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data }
        }),
        markAllRead: flow(function* () {
            const response = yield self.environment.api.call(API_ENDPOINTS.markAllRead, {})
            if (response.status === 200) {
                self.unreadCount = response.data?.unread_count || 0
                return { ...ACTION_RESPONSES.success, data: response.data }
            }
            return { ...ACTION_RESPONSES.failure, code: response.status, error: response.data }
        }),
    }))
