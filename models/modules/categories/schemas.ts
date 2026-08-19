import { Instance, types } from 'mobx-state-tree';
import { PaginatedSchemaBase, BaseModelSchemaBase } from '@/models/api/endpoint.types';

export const CategoriesSchema = types.model({
    ...BaseModelSchemaBase,
    
    title: types.string,
})
export interface CategoriesSchema extends Instance<typeof CategoriesSchema> { }

export const CategoryPaginated = types.model({
    ...PaginatedSchemaBase,
    results: types.array(CategoriesSchema),
})
export interface CategoryPaginated extends Instance<typeof CategoryPaginated> { }



// {
//     "count": 6,
//         "next": null,
//             "previous": null,
//                 "results": [
//                     {
//                         "id": "0219135c-0142-4137-9c71-e97ae1486d4f",
//                         "created_on": "2023-12-18T11:46:25.396282+05:30",
//                         "edited_on": "2023-12-18T11:46:25.396282+05:30",
//                         "_data": null,
//                         "title": "Arthirities"
//                     },
//                     {
//                         "id": "dd500e5b-84ab-460c-997d-5cafc731e47a",
//                         "created_on": "2023-12-18T11:46:17.711493+05:30",
//                         "edited_on": "2023-12-18T11:46:17.711493+05:30",
//                         "_data": null,
//                         "title": "Cancer"
//                     },
//                     {
//                         "id": "b99b80d6-e919-4793-8c3c-91b7c1b557c8",
//                         "created_on": "2023-12-18T11:46:12.680219+05:30",
//                         "edited_on": "2023-12-18T11:46:12.680219+05:30",
//                         "_data": null,
//                         "title": "Stroke"
//                     },
//                     {
//                         "id": "6eca4592-7020-45be-995a-1ccfd9668e71",
//                         "created_on": "2023-12-18T11:46:06.776634+05:30",
//                         "edited_on": "2023-12-18T11:46:06.776634+05:30",
//                         "_data": null,
//                         "title": "Hypertension"
//                     },
//                     {
//                         "id": "64feac10-4511-4b3e-a24c-8500cf26b490",
//                         "created_on": "2023-12-18T11:45:53.773009+05:30",
//                         "edited_on": "2023-12-18T11:45:53.773009+05:30",
//                         "_data": null,
//                         "title": "Influenza"
//                     },
//                     {
//                         "id": "96c3a9a8-46d7-4f26-9248-b71ba2e7dcd0",
//                         "created_on": "2023-12-14T11:17:42.454085+05:30",
//                         "edited_on": "2023-12-18T11:45:27.129019+05:30",
//                         "_data": null,
//                         "title": "testing"
//                     }
//                 ]
// }

