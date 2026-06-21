const AUTH_TOKEN_KEY = 'bdls_auth_token';
const LEGACY_AUTH_TOKEN_KEY = 'bdls_admin_token';

function getAuthToken() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem(LEGACY_AUTH_TOKEN_KEY) || '';
    if (token && !localStorage.getItem(AUTH_TOKEN_KEY)) {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.removeItem(LEGACY_AUTH_TOKEN_KEY);
    }
    return token;
}

function setAuthToken(token) {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(LEGACY_AUTH_TOKEN_KEY);
    }
}

function authHeaders(extra = {}) {
    const token = getAuthToken();
    return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

async function apiFetch(url, options = {}) {
    const res = await fetch(url, options);
    let data = null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        data = await res.json();
    }
    if (res.status === 401 && getAuthToken()) {
        setAuthToken('');
        window.dispatchEvent(new CustomEvent('bdls:auth-expired', { detail: data }));
    }
    return { res, data };
}

async function apiGet(url) {
    const { res, data } = await apiFetch(url);
    if (!res.ok) throw new Error(data?.error || 'Loi ket noi API');
    return data;
}

async function apiMutate(url, method, body, useAuth = true) {
    const headers = useAuth
        ? authHeaders({ 'Content-Type': 'application/json' })
        : { 'Content-Type': 'application/json' };
    const { res, data } = await apiFetch(url, {
        method,
        headers,
        body: JSON.stringify(body),
    });
    return { res, data };
}

function eventActiveInYear(ev, year) {
    const start = Number(ev.nam_bat_dau);
    const end = Number(ev.nam_ket_thuc || ev.nam_bat_dau);
    return year >= start && year <= end;
}

function formatYearRange(ev) {
    if (ev.nam_ket_thuc && ev.nam_ket_thuc !== ev.nam_bat_dau) {
        return `${ev.nam_bat_dau} – ${ev.nam_ket_thuc}`;
    }
    return `${ev.nam_bat_dau}`;
}

window.BDLS = {
    AUTH_TOKEN_KEY,
    LEGACY_AUTH_TOKEN_KEY,
    getAuthToken,
    setAuthToken,
    authHeaders,
    apiFetch,
    apiGet,
    apiMutate,
    eventActiveInYear,
    formatYearRange,
};
