import { getItem, setItem } from './storage'

export interface LoginCredentials {
  username?: string;
  email?: string;
  password: string;
}

export interface User {
  id: number;
  username?: string;
  password?: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'HOSPITAL_ADMIN' | 'BLOOD_BANK_STAFF' | 'HOSPITAL_STAFF' | 'DONOR';
  phone?: string;
  hospitalId?: number;
  isActive: boolean;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  expiresIn: number;
}

class AuthService {
  private API_URL = 'http://localhost:9090/api';

async login(credentials: LoginCredentials): Promise<LoginResponse> {
  const USERNAME_TO_EMAIL: Record<string, string> = {
    admin: 'admin@bloodbank.com',
    hospital: 'hospital@bloodbank.com',
    staff: 'staff@bloodbank.com',
  };
  let email = credentials.email || credentials.username || '';
  if (email && !email.includes('@')) {
    email = USERNAME_TO_EMAIL[email] || email;
  }

  const response = await fetch(`${this.API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: credentials.password }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error((errData as any).error || 'Invalid credentials');
  }

    const data: LoginResponse = await response.json();
    this.saveAuth(data.token, data.user);
    return data;
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

getCurrentUser(): User | null {
  try {
    const user = localStorage.getItem('auth_user');
    if (!user || user === 'undefined' || user === 'null') return null;
    return JSON.parse(user);
  } catch {
    localStorage.removeItem('auth_user');
    return null;
  }
}

  saveAuth(token: string, user: User): void {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }
}

const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'current_user';

const defaultUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    role: 'ADMIN',
    name: 'System Administrator',
    email: 'admin@bloodbank.com',
    phone: '555-0001',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    username: 'hospital',
    password: 'hospital123',
    role: 'HOSPITAL_ADMIN',
    name: 'City Hospital',
    email: 'hospital@bloodbank.com',
    phone: '555-0100',
    isActive: true,
    createdAt: new Date().toISOString(),
  },

];

if (!getItem<User>(USERS_KEY) || getItem<User>(USERS_KEY).length === 0) {
  setItem<User>(USERS_KEY, defaultUsers);
}

export function login(credentials: LoginCredentials): User | null {
  const users = getItem<User>(USERS_KEY);

  const user = users.find(
    u => u.username === credentials.username &&
         u.password === credentials.password &&
         u.isActive
  );

  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  }

  return null;
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(CURRENT_USER_KEY);
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

export function getAllUsers(): User[] {
  return getItem<User>(USERS_KEY);
}

export function createUser(user: User) {
  const users = getItem<User>(USERS_KEY);
  setItem<User>(USERS_KEY, [...users, user]);
}

export function updateUser(userId: number, updates: Partial<User>) {
  const users = getItem<User>(USERS_KEY);
  const updated = users.map(u =>
    u.id === userId ? { ...u, ...updates } : u
  );
  setItem<User>(USERS_KEY, updated);
}

export function deleteUser(userId: number) {
  const users = getItem<User>(USERS_KEY);
  setItem<User>(USERS_KEY, users.filter(u => u.id !== userId));
}

export default new AuthService();
