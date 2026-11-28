// File: frontend/components/admin/users/UserTable.tsx

"use client";

import { useTransition, useState } from "react";
import { User, UserRole } from "@/features/user/schemas/user.schema";
import { softDeleteUserAction, updateUserRoleAction, updateOwnProfileAction } from "@/features/user/actions/users-actions";
import { TipoDocumentoSchema } from "@/features/user/schemas/user.schema";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminStatusBadge, { type AdminStatusTone } from "@/components/admin/ui/table/AdminStatusBadge";
import { Trash2, ShieldAlert, MoreHorizontal, Pencil } from "lucide-react";

interface UserTableProps {
  users: User[];
}

export default function UserTable({ users }: UserTableProps) {
  const [isPending, startTransition] = useTransition();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const handleRoleChange = (userId: string, newRole: string, currentRole: UserRole) => {
    if (newRole === currentRole) return;

    const toastId = toast.loading("Actualizando rol del usuario...");
    startTransition(async () => {
      const formData = new FormData();
      formData.append("rol", newRole);

      const response = await updateUserRoleAction(userId, { success: false }, formData);
      if (response.success) {
        toast.success("Rol actualizado correctamente", { id: toastId });
      } else {
        toast.error(response.error || "No se pudo actualizar el rol", { id: toastId });
      }
    });
  };

  const triggerDeleteDialog = (userId: string) => {
    setDeleteUserId(userId);
    setIsDeleteDialogOpen(true);
  };

  const confirmSoftDelete = () => {
    if (!deleteUserId) return;

    const toastId = toast.loading("Procesando baja del usuario...");
    startTransition(async () => {
      const response = await softDeleteUserAction(deleteUserId, { success: false });
      if (response.success) {
        toast.success("Usuario dado de baja correctamente", { id: toastId });
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(response.error || "Error al procesar la baja", { id: toastId });
      }
      setDeleteUserId(null);
    });
  };

  const triggerEditDialog = (user: User) => {
    setEditingUser(user);
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingUser) return;

    const formData = new FormData(event.currentTarget);
    const toastId = toast.loading("Guardando cambios del usuario...");

    startTransition(async () => {
      const response = await updateOwnProfileAction({ success: false }, formData);

      if (response.success) {
        toast.success("Datos de usuario actualizados correctamente", { id: toastId });
        setIsEditDialogOpen(false);
        setEditingUser(null);
      } else {
        toast.error(response.error || "Ocurrió un error al actualizar los datos", { id: toastId });
      }
    });
  };

  const ROLE_TONE: Record<UserRole, AdminStatusTone> = {
    administrador: "info",
    vendedor: "warning",
    cliente: "muted",
  };

  const columns: AdminTableColumn<User>[] = [
    {
      key: "usuario",
      header: "Usuario",
      cell: (user) => (
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-semibold text-text-primary">
            {user.nombre} {user.apellidos || ""}
          </span>
          <span className="truncate text-xs text-text-tertiary">{user.email}</span>
        </div>
      ),
    },
    {
      key: "documento",
      header: "Documento",
      hideBelow: "md",
      cell: (user) =>
        user.tipoDocumento && user.numeroDocumento ? (
          <span className="font-mono text-xs text-text-secondary">
            {user.tipoDocumento} {user.numeroDocumento}
          </span>
        ) : (
          <span className="text-xs italic text-text-tertiary">No registrado</span>
        ),
    },
    {
      key: "telefono",
      header: "Teléfono",
      hideBelow: "lg",
      cell: (user) => <span className="font-mono text-xs text-text-secondary">{user.telefono || "—"}</span>,
    },
    {
      key: "rol",
      header: "Rol",
      cell: (user) => <AdminStatusBadge label={user.rol} tone={ROLE_TONE[user.rol] ?? "muted"} />,
    },
    {
      key: "acciones",
      header: "",
      align: "center",
      className: "w-12",
      cell: (user) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isPending} aria-label={`Acciones de ${user.nombre}`}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[180px]">
            <button
              onClick={() => triggerEditDialog(user)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-text-primary transition-colors hover:bg-surface-secondary"
            >
              <Pencil className="h-3.5 w-3.5" />
              Editar datos
            </button>

            <DropdownMenuSeparator />

            <div className="select-none px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
              Cambiar rol
            </div>

            <DropdownMenuRadioGroup value={user.rol} onValueChange={(value) => handleRoleChange(user._id, value, user.rol)}>
              <DropdownMenuRadioItem value="cliente" className="cursor-pointer rounded-sm text-sm">Cliente</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="vendedor" className="cursor-pointer rounded-sm text-sm">Vendedor</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="administrador" className="cursor-pointer rounded-sm text-sm">Administrador</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>

            <DropdownMenuSeparator />

            <button
              onClick={() => triggerDeleteDialog(user._id)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm font-semibold text-status-error transition-colors hover:bg-surface-secondary"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Dar de baja
            </button>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <AdminTable
        columns={columns}
        rows={users}
        getRowKey={(user) => user._id}
        rowClassName={() => (isPending ? "pointer-events-none opacity-50" : undefined)}
        empty={{
          title: "No hay usuarios",
          description: "No hay usuarios activos que coincidan con los filtros.",
          icon: <ShieldAlert className="h-10 w-10" />,
        }}
      />

      {/* ── MODAL: EDICIÓN DE USUARIO ──────────────────────────────────────── */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Datos de Usuario</DialogTitle>
            <DialogDescription>
              Modifique la información básica del perfil del usuario seleccionado.
            </DialogDescription>
          </DialogHeader>

          {editingUser && (
            <form onSubmit={handleEditSubmit} className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-nombre">Nombre *</Label>
                  <Input
                    id="edit-nombre"
                    name="nombre"
                    defaultValue={editingUser.nombre}
                    required
                    disabled={isPending}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-apellidos">Apellidos</Label>
                  <Input
                    id="edit-apellidos"
                    name="apellidos"
                    defaultValue={editingUser.apellidos || ""}
                    disabled={isPending}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-email">Correo Electrónico (Solo Lectura)</Label>
                <Input
                  id="edit-email"
                  type="email"
                  defaultValue={editingUser.email}
                  disabled
                  className="bg-surface-secondary text-text-secondary cursor-not-allowed select-none border-border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-telefono">Teléfono</Label>
                <Input
                  id="edit-telefono"
                  name="telefono"
                  type="tel"
                  defaultValue={editingUser.telefono || ""}
                  disabled={isPending}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-tipoDocumento">Tipo Documento</Label>
                  <Select name="tipoDocumento" defaultValue={editingUser.tipoDocumento || undefined} disabled={isPending}>
                    <SelectTrigger id="edit-tipoDocumento">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {TipoDocumentoSchema.options.map((tipo) => (
                        <SelectItem key={tipo} value={tipo}>
                          {tipo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-numeroDocumento">Número Documento</Label>
                  <Input
                    id="edit-numeroDocumento"
                    name="numeroDocumento"
                    defaultValue={editingUser.numeroDocumento || ""}
                    disabled={isPending}
                  />
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingUser(null);
                  }}
                  disabled={isPending}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Guardando..." : "Guardar Cambios"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── MODAL: SOFT DELETE ──────────────────────────────────────────────── */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[450px]" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>¿Está absolutamente seguro?</DialogTitle>
            <DialogDescription>
              Esta acción dará de baja al usuario en el sistema de manera lógica. No se eliminarán sus registros históricos o transaccionales, pero el usuario no podrá iniciar sesión de forma activa.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setDeleteUserId(null);
              }}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={confirmSoftDelete}
              disabled={isPending}
              variant="destructive"
            >
              Confirmar Baja
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}