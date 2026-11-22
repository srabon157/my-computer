/**
 * Unified API & Asset URL Resolver for My Computer E-Commerce
 * Seamlessly handles:
 *  1. Local Development (relative /api/... with Vite SSR middleware)
 *  2. Split Deployment (Vercel Frontend + Render Backend via VITE_API_URL)
 *  3. Fullstack Monolithic Deployment (Render serving static dist + /api)
 */

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

/**
 * Returns a fully-qualified or relative API URL
 */
export function apiUrl(endpoint: string): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
}

export const DEFAULT_PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='100%25' height='100%25' fill='%23f8fafc'/%3E%3Crect x='100' y='120' width='400' height='290' rx='20' fill='%23e2e8f0' stroke='%23cbd5e1' stroke-width='4'/%3E%3Crect x='120' y='140' width='360' height='250' rx='12' fill='%230f172a'/%3E%3Cpath d='M250 265 L350 265 M300 215 L300 315' stroke='%2338bdf8' stroke-width='6' stroke-linecap='round'/%3E%3Cpath d='M230 410 L370 410 L390 470 L210 470 Z' fill='%23cbd5e1'/%3E%3Crect x='170' y='470' width='260' height='16' rx='8' fill='%2394a3b8'/%3E%3Ctext x='50%25' y='525' font-family='system-ui, sans-serif' font-size='22' font-weight='bold' fill='%231e293b' text-anchor='middle'%3EMy Computer BD%3C/text%3E%3Ctext x='50%25' y='555' font-family='system-ui, sans-serif' font-size='14' font-weight='500' fill='%2364748b' text-anchor='middle'%3E100%25 Genuine Technology%3C/text%3E%3C/svg%3E";

/**
 * Resolves static or uploaded image URLs
 * - Keeps data URLs and external URLs (e.g. Unsplash, CDN) untouched
 * - Prefixes /uploads/... with API_BASE_URL when deployed separately
 */
export function resolveImageUrl(
  url?: string | null,
  fallback = DEFAULT_PLACEHOLDER_IMAGE
): string {
  if (!url || typeof url !== 'string' || !url.trim() || url === '/images/placeholder.webp') return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (withLeadingSlash.startsWith('/uploads/') || withLeadingSlash.startsWith('/api/')) {
    return API_BASE_URL ? `${API_BASE_URL}${withLeadingSlash}` : withLeadingSlash;
  }
  return withLeadingSlash;
}

/**
 * Standard fetch wrapper that automatically routes relative API paths through API_BASE_URL
 */
export async function apiFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  let target = input;
  if (typeof input === 'string') {
    if (input.startsWith('/api') || input.startsWith('/uploads')) {
      target = `${API_BASE_URL}${input}`;
    }
  }
  return fetch(target, init);
}

/**
 * Safely parses JSON from a fetch Response without throwing SyntaxError.
 * Handles empty responses (0 bytes), HTML errors, and server disconnects gracefully.
 */
export async function safeJson<T = any>(
  res: Response,
  defaultError = 'Request failed'
): Promise<{ ok: boolean; status: number; data: T }> {
  let text = '';
  try {
    text = await res.text();
  } catch (err: any) {
    return {
      ok: false,
      status: res.status || 500,
      data: { success: false, error: err.message || defaultError } as unknown as T,
    };
  }

  if (!text || !text.trim()) {
    return {
      ok: res.ok,
      status: res.status,
      data: {
        success: res.ok,
        error: res.ok ? undefined : `${defaultError} (HTTP ${res.status})`,
      } as unknown as T,
    };
  }

  try {
    const data = JSON.parse(text);
    return {
      ok: res.ok,
      status: res.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: res.status,
      data: {
        success: false,
        error: `Server returned invalid response (HTTP ${res.status})`,
      } as unknown as T,
    };
  }
}

/**
 * Automatically intercepts relative API fetches in the browser if VITE_API_URL is set,
 * and adds a global safety net to Response.prototype.json to prevent "Unexpected end of JSON input" crashes.
 */
export function initApiInterceptor() {
  if (typeof window === 'undefined') return;

  // 1. Safe JSON Parser Net: prevents unhandled "Unexpected end of JSON input" across the entire app
  Response.prototype.json = async function () {
    try {
      const text = await this.text();
      if (!text || !text.trim()) {
        return {
          success: this.ok,
          error: this.ok ? undefined : `Server returned empty response (HTTP ${this.status})`,
        };
      }
      try {
        return JSON.parse(text);
      } catch {
        console.warn('[Safe JSON Net]: Non-JSON response received from server (HTTP ' + this.status + ')');
        return {
          success: false,
          error: `Server returned non-JSON response (HTTP ${this.status})`,
        };
      }
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Failed to read response body',
      };
    }
  };

  // 2. Fetch URL redirect for split deployments
  if (API_BASE_URL) {
    const originalFetch = window.fetch.bind(window);
    window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
      if (typeof input === 'string') {
        if (input.startsWith('/api') || input.startsWith('/uploads')) {
          return originalFetch(`${API_BASE_URL}${input}`, init);
        }
      }
      return originalFetch(input, init);
    };
  }
}

initApiInterceptor();
