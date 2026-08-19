// Kept as a config value for the legacy store contract. The local Api client
// never uses this URL or creates a network request.
export const API_URL = 'local://talkhealing-demo';
// export const API_URL = "https://playwheel-backend.highpolar.in"
//export const API_URL = "http://10.0.2.2:8000"
// export const API_URL = 'http://34.141.63.84:9000/';
/**
 * The options used to configure the API.
 */
export interface ApiConfig {
    /**
     * The URL of the api.
     */
    url: string

    /**
     * Milliseconds before we timeout the request.
     */
    timeout: number
    /**
     * auth token storage key
     */
    token_key: string
}

/**
 * The default configuration for the app.
 */
export const DEFAULT_API_CONFIG: ApiConfig = {
    url: API_URL,
    timeout: 100000,
    token_key: 'access',
};
