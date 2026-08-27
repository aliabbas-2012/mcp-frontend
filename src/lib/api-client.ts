export function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_KANBAN_API_URL) {
    return process.env.NEXT_PUBLIC_KANBAN_API_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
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
