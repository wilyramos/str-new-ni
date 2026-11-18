// File: backend/src/modules/auth/repositories/auth.repository.ts
import User, { IUser } from '../../../models/user.model';
import Token from '../../../models/token.model';
import { IAuthRepository, NewUserData } from './auth.repository.interface';

export class AuthRepository implements IAuthRepository {
    async findByEmail(email: string): Promise<IUser | null> {
        return await User.findOne({ email }).lean();
    }

    async findByEmailWithPassword(email: string): Promise<IUser | null> {
        return await User.findOne({ email }).select('+password').lean();
    }

    async findByGoogleId(googleId: string): Promise<IUser | null> {
        return await User.findOne({ googleId }).lean();
    }

    async findById(id: string): Promise<IUser | null> {
        return await User.findById(id).lean();
    }

    async findByIdWithPassword(id: string): Promise<IUser | null> {
        return await User.findById(id).select('+password').lean();
    }

    async createUser(data: NewUserData): Promise<IUser> {
        const doc = await User.create(data);
        return doc.toObject() as IUser;
    }

    async linkGoogleAccount(id: string, googleId: string, nombre?: string): Promise<void> {
        await User.findByIdAndUpdate(id, nombre ? { googleId, nombre } : { googleId });
    }

    async updatePassword(id: string, newPasswordHash: string): Promise<void> {
        await User.findByIdAndUpdate(id, { password: newPasswordHash });
    }

    async createResetToken(userId: string, token: string): Promise<void> {
        await Token.create({ token, user: userId });
    }

    async findResetToken(token: string): Promise<{ user: string } | null> {
        return (await Token.findOne({ token }).lean()) as unknown as { user: string } | null;
    }

    async deleteResetToken(token: string): Promise<void> {
        await Token.deleteOne({ token });
    }
}
