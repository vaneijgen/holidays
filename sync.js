/* Lightweight Supabase Auth + Cloud Sync (Zero dependencies, works offline) */
(function (global) {
  'use strict';

  const SESSION_KEY = 'verlof_kaatje_session_v1';

  function getConfig() {
    const cfg = global.VERLOF_CONFIG || {};
    const url = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = (cfg.supabaseAnonKey || '').trim();
    return { url, key, enabled: Boolean(url && key) };
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(sess) {
    if (!sess) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  }

  function isConfigured() {
    return getConfig().enabled;
  }

  function isSignedIn() {
    const s = loadSession();
    return Boolean(s && s.access_token && s.user && s.user.id);
  }

  function getUserEmail() {
    const s = loadSession();
    return (s && s.user && s.user.email) || '';
  }

  async function signIn(email, password) {
    const { url, key, enabled } = getConfig();
    if (!enabled) throw new Error('Supabase is not configured');

    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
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

  async function refreshSessionIfNeeded() {
    const { url, key } = getConfig();
    let sess = loadSession();
    if (!sess) return null;
    if (Date.now() < (sess.expires_at || 0)) return sess;
    if (!sess.refresh_token) return null;

    const res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key
      },
      body: JSON.stringify({ refresh_token: sess.refresh_token })
    });

    if (!res.ok) {
      saveSession(null);
      return null;
    }

    const body = await res.json();
    sess = {
      access_token: body.access_token,
      refresh_token: body.refresh_token || sess.refresh_token,
      expires_at: Date.now() + ((body.expires_in || 3600) - 60) * 1000,
      user: body.user || sess.user
    };
    saveSession(sess);
    return sess;
  }

  async function signOut() {
    const { url, key, enabled } = getConfig();
    const sess = loadSession();
    if (enabled && sess && sess.access_token) {
      fetch(`${url}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${sess.access_token}`
        }
      }).catch(() => {});
    }
    saveSession(null);
  }

  async function pull() {
    const { url, key, enabled } = getConfig();
    if (!enabled) return null;
    const sess = await refreshSessionIfNeeded();
    if (!sess) throw new Error('AUTH_REQUIRED');

    const res = await fetch(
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

  async function push(data) {
    const { url, key, enabled } = getConfig();
    if (!enabled) return false;
    const sess = await refreshSessionIfNeeded();
    if (!sess) throw new Error('AUTH_REQUIRED');

    const updatedAt = new Date().toISOString();
    const res = await fetch(`${url}/rest/v1/verlof_state`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key,
        'Authorization': `Bearer ${sess.access_token}`,
        'Prefer': 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify({
        user_id: sess.user.id,
        data,
        updated_at: updatedAt
      })
    });

    if (res.status === 401) {
      saveSession(null);
      throw new Error('AUTH_REQUIRED');
    }
    if (!res.ok) throw new Error('PUSH_FAILED');
    return updatedAt;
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
