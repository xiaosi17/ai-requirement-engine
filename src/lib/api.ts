/**
 * API请求工具函数
 * 自动添加认证token
 */

export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const headers = {
    ...options.headers,
    'Content-Type': 'application/json',
    ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {}),
  };

  return fetch(url, {
    ...options,
    headers,
  });
}

export async function getWithAuth(url: string): Promise<Response> {
  return fetchWithAuth(url, { method: 'GET' });
}

export async function postWithAuth(
  url: string,
  body: any
): Promise<Response> {
  return fetchWithAuth(url, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
