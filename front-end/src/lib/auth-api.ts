export type UserRole = "ADMIN" | "USER";

export type User = {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string | null;
};

export type CreateUserInput = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role?: UserRole;
};

export type UpdateUserInput = {
  fullName?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: UserRole;
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}

export function getUsers(): Promise<User[]> {
  return request<User[]>("/users");
}

export function getUserById(id: number | string): Promise<User> {
  return request<User>(`/users/${id}`);
}

export function createUser(input: CreateUserInput): Promise<User> {
  const body = {
    fullName: input.fullName,
    email: input.email,
    passwordHash: input.password,
    phone: input.phone,
    role: input.role ?? "USER",
    createdAt: new Date().toISOString(),
  };

  return request<User>("/users", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateUser(id: number | string, input: UpdateUserInput): Promise<User> {
  const body: Record<string, string> = {};

  if (input.fullName !== undefined) body.fullName = input.fullName;
  if (input.email !== undefined) body.email = input.email;
  if (input.password !== undefined && input.password !== "") body.passwordHash = input.password;
  if (input.phone !== undefined) body.phone = input.phone;
  if (input.role !== undefined) body.role = input.role;

  return request<User>(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function deleteUser(id: number | string): Promise<string> {
  return request<string>(`/users/${id}`, { method: "DELETE" });
}

export async function loginUser(email: string, password: string): Promise<User | null> {
  const users = await getUsers();
  const normalizedEmail = email.trim().toLowerCase();

  return (
    users.find(
      (user) => user.email.toLowerCase() === normalizedEmail && user.passwordHash === password,
    ) ?? null
  );
}

const CURRENT_USER_KEY = "swiftride.currentUser";

export function saveCurrentUser(user: User) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function clearCurrentUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CURRENT_USER_KEY);
}
