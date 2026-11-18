// File: backend/src/modules/auth/repositories/auth.repository.interface.ts
import { IUser } from '../../../models/user.model';

export interface NewUserData {
    nombre: string;
    apellidos?: string;
    email: string;
    password?: string;
    googleId?: string;
    tipoDocumento?: 'DNI' | 'RUC' | 'CE';
    numeroDocumento?: string;
    telefono?: string;
}

export interface IAuthRepository {
    findByEmail(email: string): Promise<IUser | null>;
    findByEmailWithPassword(email: string): Promise<IUser | null>;
    findByGoogleId(googleId: string): Promise<IUser | null>;
    findById(id: string): Promise<IUser | null>;
    findByIdWithPassword(id: string): Promise<IUser | null>;
    createUser(data: NewUserData): Promise<IUser>;
    linkGoogleAccount(id: string, googleId: string, nombre?: string): Promise<void>;
    updatePassword(id: string, newPasswordHash: string): Promise<void>;
    createResetToken(userId: string, token: string): Promise<void>;
    findResetToken(token: string): Promise<{ user: string } | null>;
    deleteResetToken(token: string): Promise<void>;
}
