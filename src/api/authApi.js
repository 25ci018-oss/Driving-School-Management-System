import { apiClient, IS_MOCK_MODE, mockDelay } from './client';
import { DEMO_USERS } from './mockData';

function createMockJwt(user) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      name: user.name,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
    })
  );
  return `${header}.${payload}.mock-signature`;
}

export async function login({ email, password, demoUserId }) {
  if (IS_MOCK_MODE) {
    await mockDelay(220);
    let user = null;
    if (demoUserId) {
      user = DEMO_USERS.find((u) => u.id === demoUserId);
    } else if (email) {
      user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) {
        throw new Error(
          'No demo account matches that email. Tap one of the quick role buttons below to enter.'
        );
      }
      if (!password || password.length < 4) {
        throw new Error('Please enter your password (at least 4 characters).');
      }
    }
    if (!user) {
      throw new Error('Please select a role or enter your login details.');
    }
    return {
      token: createMockJwt(user),
      user,
    };
  }

  const { data } = await apiClient.post('/auth/login', { email, password });
  return data; // { token, user }
}

export async function fetchCurrentUser() {
  if (IS_MOCK_MODE) {
    await mockDelay(120);
    return null;
  }
  const { data } = await apiClient.get('/auth/me');
  return data;
}
