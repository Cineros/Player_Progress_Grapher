import { getAccessToken, getRefreshToken, setAccessToken } from '../auth/auth';
const access = localStorage.getItem('accessToken');
const refresh = localStorage.getItem('refreshToken');

type FetchOptions = Omit<RequestInit, 'headers'> & {
    headers?: Record<string, string>;
};

export async function apiFetch<T>(
    url: string,
    options: FetchOptions = {}
): Promise<T> {
    const access = getAccessToken();
    const headers: Record<string, string> = {
        ...options.headers,
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
    };
    const res = await fetch(url, { ...options, headers });

    if (res.status === 401) {
        const refreshed = await refreshToken();
        if (refreshed) return apiFetch<T>(url, options);
        throw new Error('Unauthorized');
    }

    if (!res.ok) throw new Error(`API error ${res.status}`);
    return res.json();
}

/**
 * POST helper
 */
export async function apiPost<T>(
    url: string,
    body: unknown,
    options: FetchOptions = {}
): Promise<T> {
    const access = getAccessToken();
    const headers: Record<string, string> = {
        ...options.headers,
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
    };

    const res = await fetch(url, {
        ...options,
        method: 'POST',
        headers,
        body: JSON.stringify(body),
    });

    if (res.status === 401) {
        const refreshed = await refreshToken();
        if (refreshed) return apiPost<T>(url, body, options);
        throw new Error('Unauthorized');
    }

    if (!res.ok) throw new Error(`API error ${res.status}`);
    return res.json();
}

/**
 * PUT helper
 */
export async function apiPut<T>(
    url: string,
    body: unknown,
    options: FetchOptions = {}
): Promise<T> {
    const access = getAccessToken();
    const headers: Record<string, string> = {
        ...options.headers,
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
    };

    const res = await fetch(url, {
        ...options,
        method: 'PUT',
        headers,
        body: JSON.stringify(body),
    });

    if (res.status === 401) {
        const refreshed = await refreshToken();
        if (refreshed) return apiPut<T>(url, body, options);
        throw new Error('Unauthorized');
    }

    if (!res.ok) throw new Error(`API error ${res.status}`);
    return res.json();
}

/**
 * DELETE helper
 */
export async function apiDelete<T>(
    url: string,
    options: FetchOptions = {}
): Promise<T> {
    const access = getAccessToken();
    const headers: Record<string, string> = {
        ...options.headers,
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
    };

    const res = await fetch(url, { ...options, method: 'DELETE', headers });

    if (res.status === 401) {
        const refreshed = await refreshToken();
        if (refreshed) return apiDelete<T>(url, options);
        throw new Error('Unauthorized');
    }

    if (!res.ok) throw new Error(`API error ${res.status}`);
    return res.json();
}

/**
 * Refresh the access token using the refresh token
 */
async function refreshToken(): Promise<boolean> {
    const refresh = getRefreshToken();
    if (!refresh) return false;

    try {
        const res = await fetch('/api/auth/token/refresh/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh }),
        });

        if (!res.ok) return false;

        const data = await res.json();
        setAccessToken(data.access);
        return true;
    } catch {
        return false;
    }
}
