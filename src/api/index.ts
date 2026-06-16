// API selector: exports a single `api` object that routes to either
// the mock implementation (for local dev/testing) or the real .NET
// backend (when VITE_API_BASE_URL is configured).

import { mockApi } from './mockApi';
import { restApi } from './restApi';
import { GameApi } from './types';

// Toggle this flag to true to use the provided .NET REST API endpoints
// Ensure you have set VITE_API_BASE_URL to point to your local .NET API.
const USE_REAL_BACKEND = true;

// Conditional export: use rest backend if enabled, otherwise mock
export const api: GameApi = USE_REAL_BACKEND ? restApi : mockApi;
export * from './types';
