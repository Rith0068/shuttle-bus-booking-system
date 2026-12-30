import { api } from "@/lib/api";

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

export function getUsers(): Promise<User[]> {
  return api.get<User[]>("/users");
}

export function getUserById(id: number | string): Promise<User> {
  return api.get<User>(`/users/${id}`);
}

export function createUser(input: CreateUserInput): Promise<User> {
  return api.post<User>("/users", {
    fullName: input.fullName,
    email: input.email,
    passwordHash: input.password,
    phone: input.phone,
    role: input.role ?? "USER",
    createdAt: new Date().toISOString(),
  });
}

export function updateUser(id: number | string, input: UpdateUserInput): Promise<User> {
  const body: Record<string, string> = {};

  if (input.fullName !== undefined) body.fullName = input.fullName;
  if (input.email !== undefined) body.email = input.email;
  if (input.password !== undefined && input.password !== "") body.passwordHash = input.password;
  if (input.phone !== undefined) body.phone = input.phone;
  if (input.role !== undefined) body.role = input.role;

  return api.put<User>(`/users/${id}`, body);
}

export function deleteUser(id: number | string): Promise<string> {
  return api.delete<string>(`/users/${id}`);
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

const GUEST_EMAIL = "guest@swiftride.local";

/**
 * Returns the signed-in user, or a shared guest account stored in the backend
 * so checkout can create bookings without a separate login step.
 */
export async function ensureBookingUser(): Promise<User> {
  const current = getCurrentUser();
  if (current?.id) return current;

  const users = await getUsers();
  const guest =
    users.find((user) => user.email?.toLowerCase() === GUEST_EMAIL) ??
    (await createUser({
      fullName: "SwiftRide Guest",
      email: GUEST_EMAIL,
      password: "swiftride-guest",
      phone: "0000000000",
      role: "USER",
    }));
  saveCurrentUser(guest);
  return guest;
}
