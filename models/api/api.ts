import { ApiConfig, DEFAULT_API_CONFIG } from './api-config';
import { API_ENDPOINT } from './endpoint.types';
import { runLocalDemoRequest } from './local-demo-api';

/** Local-only data client used by every frontend store. */
export class Api {
  config: ApiConfig;

  constructor(config: ApiConfig = DEFAULT_API_CONFIG) {
    this.config = config;
  }

  setup() {
    return Promise.resolve();
  }

  async call(
    endpoint: API_ENDPOINT,
    payload: Object | FormData | String = {},
    ids: Record<string, any> = {},
    _headers: Record<string, any> = {},
  ): Promise<any> {
    return runLocalDemoRequest(endpoint.url, endpoint.method, payload, ids);
  }
}
