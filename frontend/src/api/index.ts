const API_BASE = '';

export const api = {
  posts: {
    list: () => fetch(`${API_BASE}/posts`).then(res => res.json()),
    create: (post: any) => fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    }),
    getMetrics: (id: number) => fetch(`${API_BASE}/posts/${id}/metrics`).then(res => res.json()),
  },
  platforms: {
    list: () => fetch(`${API_BASE}/platforms`).then(res => res.json()),
  },
  metrics: {
    list: () => fetch(`${API_BASE}/metrics`).then(res => res.json()),
    create: (metric: any) => fetch(`${API_BASE}/metrics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric),
    }),
  },
  insights: {
    list: () => fetch(`${API_BASE}/insights`).then(res => res.json()),
    generate: () => fetch(`${API_BASE}/insights/generate`, { method: 'POST' }).then(res => res.json()),
  }
};
