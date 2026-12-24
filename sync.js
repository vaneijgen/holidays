/* Lightweight Supabase Auth + Cloud Sync (Zero dependencies, timeout-safe, race-free refresh) */
(function (global) {
  'use strict';

  const SESSION_KEY = 'verlof_kaatje_session_v1';
  const REQUEST_TIMEOUT_MS = 10000;
  let refreshPromise = null;

  /**
   * Reads and validates Supabase configuration from `window.VERLOF_CONFIG`.
   * Requires HTTPS (except localhost for development/tests).
   * @returns {{url: string, key: string, enabled: boolean}}
   */
  function getConfig() {
    const cfg = global.VERLOF_CONFIG || {};
    const url = String(cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(cfg.supabaseAnonKey || '').trim();
    const validUrl = /^https:\/\//i.test(url) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url);
    return { url, key, enabled: Boolean(url && key && validUrl) };
  }

  /**
   * Executes fetch with an AbortController timeout guard.
   * @param {string} url
   * @param {RequestInit} [options]
   * @returns {Promise<Response>}
   */
  function fetchWithTimeout(url, options) {
    if (typeof AbortController === 'undefined') return fetch(url, options);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
    return fetch(url, Object.assign({}, options, { signal: ctrl.signal }))
      .finally(() => clearTimeout(timer));
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveSession(sess) {
    if (!sess) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  }

  /** @returns {boolean} True when Supabase URL and publishable/anon key are configured. */
  function isConfigured() {
    return getConfig().enabled;
  }

  /** @returns {boolean} True when a persisted session with access token and user ID exists. */
  function isSignedIn() {
    const s = loadSession();
    return Boolean(s && s.access_token && s.user && s.user.id);
  }

  /** @returns {string} Signed-in email address or empty string. */
  function getUserEmail() {
    const s = loadSession();
    return (s && s.user && s.user.email) || '';
  }

  /**
   * Signs in with Supabase email + password auth and stores the session locally.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<object>}
   */
  async function signIn(email, password) {
    const { url, key, enabled } = getConfig();
    if (!enabled) throw new Error('Supabase is not configured');

    const res = await fetchWithTimeout(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key
      },
      body: JSON.stringify({ email: email.trim(), password })
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.error_description || body.msg || body.message || 'Inloggen mislukt');
    }

    const session = {
      access_token: body.access_token,
      refresh_token: body.refresh_token,
      expires_at: Date.now() + ((body.expires_in || 3600) - 60) * 1000,
      user: body.user
    };
    saveSession(session);
    return session;
  }

  /**
   * Refreshes the access token if near expiry.
   * Deduplicates concurrent refreshes; clears session only on 400/401, preserving it offline/5xx.
   * @returns {Promise<object|null>}
   */
  async function refreshSessionIfNeeded() {
    const { url, key } = getConfig();
    const sess = loadSession();
    if (!sess) return null;
    if (Date.now() < (sess.expires_at || 0)) return sess;
    if (!sess.refresh_token) return null;

    // Deduplicate concurrent token refreshes to prevent refresh-token rotation races
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
      try {
        const res = await fetchWithTimeout(`${url}/auth/v1/token?grant_type=refresh_token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': key
          },
          body: JSON.stringify({ refresh_token: sess.refresh_token })
        });

        if (!res.ok) {
          // Only clear session on invalid/revoked refresh token; keep session on transient 429/5xx errors
          if (res.status === 400 || res.status === 401) {
            saveSession(null);
            return null;
          }
          throw new Error('NETWORK_ERROR');
        }

        const body = await res.json();
        const next = {
          access_token: body.access_token,
          refresh_token: body.refresh_token || sess.refresh_token,
          expires_at: Date.now() + ((body.expires_in || 3600) - 60) * 1000,
          user: body.user || sess.user
        };
        saveSession(next);
        return next;
      } catch (err) {
        // Network error / timeout / transient server error: keep existing session so user isn't logged out offline
        throw new Error('NETWORK_ERROR');
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }

  /**
   * Signs out remotely (best effort) and removes the locally persisted session.
   * @returns {Promise<void>}
   */
  async function signOut() {
    const { url, key, enabled } = getConfig();
    const sess = loadSession();
    if (enabled && sess && sess.access_token) {
      fetchWithTimeout(`${url}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${sess.access_token}`
        }
      }).catch(() => {});
    }
    saveSession(null);
  }

  /**
   * Fetches the authenticated user's state row (`data`, `updated_at`) from Supabase.
   * @returns {Promise<{data: object, updated_at: string}|null>}
   */
  async function pull() {
    const { url, key, enabled } = getConfig();
    if (!enabled) return null;
    const sess = await refreshSessionIfNeeded();
    if (!sess) throw new Error('AUTH_REQUIRED');

    const res = await fetchWithTimeout(
      `${url}/rest/v1/verlof_state?select=data,updated_at&user_id=eq.${encodeURIComponent(sess.user.id)}`,
      {
        method: 'GET',
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${sess.access_token}`,
          'Accept': 'application/json'
        }
      }
    );

    if (res.status === 401) {
      saveSession(null);
      throw new Error('AUTH_REQUIRED');
    }
    if (!res.ok) throw new Error('PULL_FAILED');

    const rows = await res.json();
    return rows && rows.length > 0 ? rows[0] : null;
  }

  /**
   * Upserts the authenticated user's state blob and returns the server-assigned `updated_at`.
   * @param {object} data
   * @returns {Promise<string|false>}
   */
  async function push(data) {
    const { url, key, enabled } = getConfig();
    if (!enabled) return false;
    const sess = await refreshSessionIfNeeded();
    if (!sess) throw new Error('AUTH_REQUIRED');

    const res = await fetchWithTimeout(`${url}/rest/v1/verlof_state`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key,
        'Authorization': `Bearer ${sess.access_token}`,
        'Prefer': 'resolution=merge-duplicates,return=representation'
      },
      body: JSON.stringify({
        user_id: sess.user.id,
        data
      })
    });

    if (res.status === 401) {
      saveSession(null);
      throw new Error('AUTH_REQUIRED');
    }
    if (!res.ok) throw new Error('PUSH_FAILED');
    const rows = await res.json().catch(() => null);
    return (rows && rows[0] && rows[0].updated_at) || new Date().toISOString();
  }

  global.VerlofSync = {
    isConfigured,
    isSignedIn,
    getUserEmail,
    signIn,
    signOut,
    pull,
    push
  };
})(typeof window !== 'undefined' ? window : globalThis);
