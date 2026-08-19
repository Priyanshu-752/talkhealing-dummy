import { Instance, types } from "mobx-state-tree"
import { PaginatedSchemaBase, BaseModelSchemaBase } from "../../api/endpoint.types"

export const Action = types.model({
    label: types.string,
    target_external_url: types.string,
    target_internal_url: types.string,
})


export const Notification = types.model({
    ...BaseModelSchemaBase,
    title: types.string,
    image: types.maybeNull(types.string),
    message: types.maybeNull(types.string),
    target_user: types.string,
    is_read: types.boolean,
    notification_type: types.string,
    actions: types.maybeNull(types.frozen()),
    content_type: types.integer,
    object_id: types.string,
    content_object: types.maybeNull(types.frozen()),
    category: types.optional(types.string, ''),
    action: types.optional(types.string, 'View'),
    href: types.optional(types.string, '/notifications'),
    created_on: types.optional(types.maybeNull(types.string), null),
    edited_on: types.optional(types.maybeNull(types.string), null),
})

export interface NotificationsType extends Instance<typeof Notification> { }

export const NotificationsPaginated = types.model({
    ...PaginatedSchemaBase,
    unread_count: types.optional(types.number, 0),
    results: types.array(Notification),
})

export interface NotificationsPaginatedType extends Instance<typeof NotificationsPaginated> { }
