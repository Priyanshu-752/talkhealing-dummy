import { API_ENDPOINT, REQUEST_METHOD } from "../../api/endpoint.types"
import * as SCHEMAS from "./schemas"


const TRANSFORMERS = {

    userTransformer: (data: Record<string, any>) => ({
        ...data,
        created_on: new Date(data.created_on),
        edited_on: new Date(data.edited_on),
    }),
    categoriesPaginatedTransformer: (data: Record<string, any>) => ({
        ...data,
        results: data.results.map(TRANSFORMERS.userTransformer)
    }),

}
export const API_ENDPOINTS = {
    getCategories: new API_ENDPOINT({
        url: "/categories/",
        method: REQUEST_METHOD.GET,
        response: SCHEMAS.CategoryPaginated,
        transformer: TRANSFORMERS.categoriesPaginatedTransformer,
    }),

}

