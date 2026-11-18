// File: frontend/src/services/user-v3.service.ts
// Servicio único de usuarios: perfil propio, administración de usuarios y cambio de contraseña.
// Consume solo endpoints v3 (/users/v3 y /auth/v3).
import { z } from "zod";
import { HttpClient, apiHttpClient } from "@/lib/http-client";
import { ApiResponseSchema } from "@/schemas/common";
import {
  UserSchema,
  type User,
  type UserRole,
  type UsersPage,
  type UsersQuery,
  type UpdateProfileDTO,
  type CreateClientFormData,
} from "@/features/user/schemas/user.schema";

export const USER_PROFILE_CACHE_TAG = "user-profile-v3";

// La lista paginada usa ApiResponse.paginated: data = usuarios, meta = { total, page, pages }
const PaginatedUsersSchema = z.object({
  data: z.array(UserSchema),
  meta: z.object({ total: z.number(), page: z.number(), pages: z.number() }),
});

const MessageSchema = z.object({ message: z.string() });

export class UserService {
  constructor(private readonly http: HttpClient) {}

  // ── Perfil propio ──────────────────────────────────────────────────────────

  async getProfile(token: string): Promise<User> {
    const response = await this.http.get<unknown>("/users/v3/profile", {
      token,
      next: { tags: [USER_PROFILE_CACHE_TAG] },
    });
    return ApiResponseSchema(UserSchema).parse(response).data;
  }

  async updateProfile(dto: UpdateProfileDTO, token: string): Promise<User> {
    const response = await this.http.put<unknown>("/users/v3/profile", dto, { token });
    return ApiResponseSchema(UserSchema).parse(response).data;
  }

  async changePassword(
    data: { currentPassword: string; newPassword: string },
    token: string
  ): Promise<{ message: string }> {
    const response = await this.http.put<unknown>("/auth/v3/update-password", data, { token });
    return MessageSchema.parse(response);
  }

  // ── Administración (staff) ─────────────────────────────────────────────────

  async list(query: Partial<UsersQuery>, token: string): Promise<UsersPage> {
    const params = new URLSearchParams();
    params.set("page", String(query.page ?? 1));
    params.set("limit", String(query.limit ?? 25));
    if (query.search) params.set("search", query.search);
    if (query.rol) params.set("rol", query.rol);
    if (query.isActive) params.set("isActive", query.isActive);

    const response = await this.http.get<unknown>(`/users/v3?${params.toString()}`, { token });
    const parsed = PaginatedUsersSchema.parse(response);

    return {
      users: parsed.data,
      totalUsers: parsed.meta.total,
      totalPages: parsed.meta.pages,
      currentPage: parsed.meta.page,
    };
  }

  listClients(query: Partial<UsersQuery>, token: string): Promise<UsersPage> {
    return this.list({ ...query, rol: "cliente" }, token);
  }

  async getById(id: string, token: string): Promise<User> {
    const response = await this.http.get<unknown>(`/users/v3/${id}`, { token });
    return ApiResponseSchema(UserSchema).parse(response).data;
  }

  // Alta de cliente desde el panel: el backend valida el resto de campos
  async createClient(form: CreateClientFormData, token: string): Promise<User> {
    const response = await this.http.post<unknown>(
      "/users/v3",
      { ...form, rol: "cliente", isActive: true },
      { token }
    );
    return ApiResponseSchema(UserSchema).parse(response).data;
  }

  async updateRole(id: string, rol: UserRole, token: string): Promise<User> {
    const response = await this.http.put<unknown>(`/users/v3/${id}`, { rol }, { token });
    return ApiResponseSchema(UserSchema).parse(response).data;
  }

  // Baja lógica: el backend desactiva y marca el usuario como borrado
  async softDelete(id: string, token: string): Promise<{ message: string }> {
    const response = await this.http.delete<unknown>(`/users/v3/${id}`, { token });
    return MessageSchema.parse(response);
  }
}

export const userService = new UserService(apiHttpClient);
