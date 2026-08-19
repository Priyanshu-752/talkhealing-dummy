import { API_ENDPOINT } from './../../api/endpoint.types';
import { types, flow } from 'mobx-state-tree';
import { withEnvironment } from '../../extensions/with-environment';
import { ACTION_RESPONSES } from '../../api/endpoint.types';
import * as CategorySchema from './schemas';
import { API_ENDPOINTS } from './endpoints';


export const CategoryStore = types.model({
    categoryData: types.maybeNull(CategorySchema.CategoryPaginated),

})
    .extend(withEnvironment)
    .actions((self) => ({
        getCategory: flow(function* () {
            const response = yield self.environment.api.call(API_ENDPOINTS.getCategories, {
            })

            switch (response.status) {
                case 200:
                    self.categoryData = CategorySchema.CategoryPaginated.create(response.data)
                    return ACTION_RESPONSES.success
                case 400:
                    return ACTION_RESPONSES.failure
                default:
                    console.error("UNHANDLED ERROR")
                    break
            }

            return ACTION_RESPONSES.failure
        }),


    }))
