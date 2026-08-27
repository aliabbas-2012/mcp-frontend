export function getApiBaseUrl(): string {
  // Vite env variable
  const envUrl =
    (import.meta as any).env?.VITE_KANBAN_API_URL ||
    (import.meta as any).env?.NEXT_PUBLIC_KANBAN_API_URL;

  if (envUrl) {
    return envUrl.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    // If running on custom domain or localhost
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://127.0.0.1:8000/api';
    }
    return `${window.location.origin}/api`;
  }

  return 'http://127.0.0.1:8000/api';
}

export async function fetchFromApi(endpoint: string, options: RequestInit = {}) {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.replace(/^\//, '');
  const url = `${baseUrl}/${cleanEndpoint}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers || {}),
    },
  });

  return res.json();
}
