// src/schemas/user.schema.ts
// Contrato único de usuarios. Refleja el backend v3 (/users/v3 y /auth/v3).
import { z } from "zod";

// ── Enums ─────────────────────────────────────────────────────────────────────

export const UserRoleSchema = z.enum(["cliente", "administrador", "vendedor"]);
export const TipoDocumentoSchema = z.enum(["DNI", "RUC", "CE"]);

export type UserRole = z.infer<typeof UserRoleSchema>;
export type TipoDocumento = z.infer<typeof TipoDocumentoSchema>;

// ── Dirección ─────────────────────────────────────────────────────────────────

export const UserAddressSchema = z.object({
  departamento: z.string().trim().optional(),
  provincia: z.string().trim().optional(),
  distrito: z.string().trim().optional(),
  direccion: z.string().trim().optional(),
  numero: z.string().trim().optional(),
  pisoDpto: z.string().trim().optional(),
  referencia: z.string().trim().optional(),
});

export type UserAddress = z.infer<typeof UserAddressSchema>;

// ── Modelo de usuario (respuesta de la API) ───────────────────────────────────

export const UserSchema = z.object({
  _id: z.string(),
  nombre: z.string().min(1, "El nombre es requerido"),
  apellidos: z.string().optional(),
  tipoDocumento: TipoDocumentoSchema.optional(),
  numeroDocumento: z.string().optional(),
  email: z.string().email("Correo electrónico inválido"),
  telefono: z.string().optional(),
  direccion: UserAddressSchema.optional().default({}),
  rol: UserRoleSchema.default("cliente"),
  isActive: z.boolean().default(true),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
});

export type User = z.infer<typeof UserSchema>;
export type UserResponse = User;

// ── Listado paginado (admin) ──────────────────────────────────────────────────
// El backend devuelve { data: User[], meta: { total, page, pages } }.
// El servicio lo convierte a UsersPage para la UI.

export interface UsersPage {
  users: User[];
  totalUsers: number;
  totalPages: number;
  currentPage: number;
}

export const UsersQuerySchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(25),
  search: z.string().optional(),
  rol: UserRoleSchema.optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

export type UsersQuery = z.infer<typeof UsersQuerySchema>;

// ── Mutaciones ────────────────────────────────────────────────────────────────

// Perfil propio (PUT /users/v3/profile)
export const UpdateProfileDTOSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  apellidos: z.string().trim().optional(),
  tipoDocumento: TipoDocumentoSchema.optional(),
  numeroDocumento: z.string().trim().optional(),
  telefono: z.string().trim().optional(),
  direccion: UserAddressSchema.optional(),
});

export type UpdateProfileDTO = z.infer<typeof UpdateProfileDTOSchema>;

// ── Formularios ───────────────────────────────────────────────────────────────

export const UpdateProfileFormSchema = z.object({
  nombre: z.string().min(1, "El nombre no puede quedar vacío"),
  apellidos: z.string().optional().or(z.literal("")),
  telefono: z.string().optional().or(z.literal("")),
  tipoDocumento: TipoDocumentoSchema.optional(),
  numeroDocumento: z.string().optional().or(z.literal("")),
});

export type UpdateProfileFormData = z.infer<typeof UpdateProfileFormSchema>;

export const CreateClientFormSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  apellidos: z.string().optional().or(z.literal("")),
  email: z.string().email("Correo electrónico inválido"),
  telefono: z.string().optional().or(z.literal("")),
  tipoDocumento: TipoDocumentoSchema.optional(),
  numeroDocumento: z.string().optional().or(z.literal("")),
});

export type CreateClientFormData = z.infer<typeof CreateClientFormSchema>;

export const UpdateRoleFormSchema = z.object({
  rol: UserRoleSchema,
});

export type UpdateRoleFormData = z.infer<typeof UpdateRoleFormSchema>;

export const UpdatePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, "La contraseña actual es requerida"),
    password: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
    confirmPassword: z.string().min(1, "Debe confirmar su nueva contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las nuevas contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type UpdatePasswordFormData = z.infer<typeof UpdatePasswordFormSchema>;
