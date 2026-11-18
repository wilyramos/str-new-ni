// File: backend/src/modules/auth/auth.service.ts
import { AppError } from '../../utils/app-error';
import { IAuthRepository } from './repositories/auth.repository.interface';
import {
    LoginInput,
    RegisterInput,
    GoogleLoginInput,
    ForgotPasswordInput,
    CreateUserInput,
    UpdatePasswordInput
} from './auth.schema';
import { checkPassword, hashPassword } from '../../utils/auth';
import { generateJWT } from '../../utils/jwt';
import { generateToken } from '../../utils/token';
import { AuthEmailResend } from '../../emails/auth-email';
import { googleClient } from '../../config/google-client';
import { env } from '../../config/env';

// Los correos no bloquean la respuesta: se registra el error si fallan.
const sendInBackground = (pending: Promise<unknown>, label: string): void => {
    pending.catch((error) => console.error(`Error al enviar ${label}:`, error));
};

const toPublicUser = (user: any) => {
    const { password, ...publicUser } = user;
    return publicUser;
};

const idOf = (user: any): string => String(user._id);

export class AuthService {
    constructor(private readonly authRepository: IAuthRepository) {}

    async login(data: LoginInput) {
        // 1. Buscar usuario por email
        const user = await this.authRepository.findByEmailWithPassword(data.email);
        if (!user) {
            throw new AppError('Credenciales incorrectas', 401);
        }

        // 2. Verificar contraseña usando tu utilidad
        const isMatch = await checkPassword(data.password, user.password!);
        if (!isMatch) {
            throw new AppError('Credenciales incorrectas', 401);
        }

        if (!user.isActive) {
            throw new AppError('Tu cuenta está desactivada', 403);
        }

        // 3. Generar token usando tu utilidad
        const token = generateJWT({ id: user._id as any });

        return {
            user: toPublicUser(user),
            token
        };
    }

    async register(data: RegisterInput) {
        const exists = await this.authRepository.findByEmail(data.email);
        if (exists) {
            throw new AppError('El usuario ya existe', 400);
        }

        const user = await this.authRepository.createUser({
            nombre: data.nombre,
            email: data.email,
            password: await hashPassword(data.password)
        });

        sendInBackground(
            AuthEmailResend.sendWelcomeEmail({ email: user.email, name: user.nombre }),
            'el email de bienvenida'
        );

        return { user: toPublicUser(user), token: generateJWT({ id: user._id as any }) };
    }

    async loginWithGoogle(data: GoogleLoginInput) {
        let payload;
        try {
            const ticket = await googleClient.verifyIdToken({
                idToken: data.credential,
                audience: env.GOOGLE_CLIENT_ID
            });
            payload = ticket.getPayload();
        } catch {
            throw new AppError('Error al iniciar sesión con Google', 500);
        }
        if (!payload || !payload.email) {
            throw new AppError('Token de Google inválido', 400);
        }

        let user = await this.authRepository.findByGoogleId(payload.sub);

        if (!user) {
            // Si ya existe una cuenta con ese email, se asocia a Google
            user = await this.authRepository.findByEmail(payload.email);
            if (user) {
                await this.authRepository.linkGoogleAccount(
                    idOf(user),
                    payload.sub,
                    user.nombre ? undefined : payload.name
                );
            } else {
                user = await this.authRepository.createUser({
                    nombre: payload.name ?? '',
                    email: payload.email,
                    googleId: payload.sub
                });
                sendInBackground(
                    AuthEmailResend.sendWelcomeEmail({ email: user.email, name: user.nombre }),
                    'el email de bienvenida'
                );
            }
        }

        if (user.isActive === false) {
            throw new AppError('Tu cuenta está desactivada', 403);
        }

        return { user: toPublicUser(user), token: generateJWT({ id: user._id as any }) };
    }

    async forgotPassword(data: ForgotPasswordInput): Promise<void> {
        const user = await this.authRepository.findByEmail(data.email);
        if (!user) {
            throw new AppError('El usuario no existe', 400);
        }

        const token = generateToken();
        await this.authRepository.createResetToken(idOf(user), token);

        sendInBackground(
            AuthEmailResend.sendEmailForgotPassword({ email: user.email, token }),
            'el email de restablecimiento de contraseña'
        );
    }

    async resetPassword(token: string, newPassword: string): Promise<void> {
        const reset = await this.authRepository.findResetToken(token);
        if (!reset) {
            throw new AppError('Token no valido o expirado', 400);
        }

        const user = await this.authRepository.findById(reset.user);
        if (!user) {
            throw new AppError('Usuario no encontrado', 400);
        }

        await Promise.all([
            this.authRepository.updatePassword(idOf(user), await hashPassword(newPassword)),
            this.authRepository.deleteResetToken(token)
        ]);

        sendInBackground(
            AuthEmailResend.sendEmailPasswordUpdated({ email: user.email }),
            'el email de contraseña actualizada'
        );
    }

    async validateResetToken(token: string): Promise<void> {
        const reset = await this.authRepository.findResetToken(token);
        if (!reset) {
            throw new AppError('Token inválido', 400);
        }
    }

    async createUserIfNotExists(data: CreateUserInput): Promise<{ created: boolean; userId: string }> {
        const exists = await this.authRepository.findByEmail(data.email);
        if (exists) {
            return { created: false, userId: idOf(exists) };
        }

        const user = await this.authRepository.createUser({
            nombre: data.nombre,
            apellidos: data.apellidos,
            email: data.email,
            tipoDocumento: data.tipoDocumento,
            numeroDocumento: data.numeroDocumento,
            telefono: data.telefono
        });

        sendInBackground(
            AuthEmailResend.sendWelcomeEmail({ email: user.email, name: user.nombre }),
            'el email de bienvenida'
        );

        return { created: true, userId: idOf(user) };
    }

    async updatePassword(userId: string, data: UpdatePasswordInput): Promise<void> {
        const user = await this.authRepository.findByIdWithPassword(userId);
        if (!user) {
            throw new AppError('Usuario no encontrado', 404);
        }

        // 1. Verificar contraseña actual usando tu utilidad
        const isMatch = await checkPassword(data.currentPassword, user.password!);
        if (!isMatch) {
            throw new AppError('La contraseña actual es incorrecta', 400);
        }

        // 2. Hashear nueva contraseña usando tu utilidad
        const hashedPassword = await hashPassword(data.newPassword);

        // 3. Actualizar en BD
        await this.authRepository.updatePassword(userId, hashedPassword);
    }
}
