/**
 * Low-level API HTTP Client for interacting with the backend services.
 * Consumes REST API endpoints exposed by thin Python backend interface.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export async function fetchJson(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      throw new Error(`API Request failed (${res.status}): ${res.statusText}`);
    }
    return await res.json();
  } catch (error) {
    console.warn(`[API Client Warning] Endpoint ${endpoint}:`, error.message);
    throw error;
  }
}

export async function fetchBlob(endpoint, options = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, options);
  if (!res.ok) {
    throw new Error(`API Blob Request failed (${res.status}): ${res.statusText}`);
  }
  return await res.blob();
}
