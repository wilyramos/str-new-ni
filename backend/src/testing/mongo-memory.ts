// File: backend/src/testing/mongo-memory.ts
// Helper de pruebas de integración: MongoDB en memoria, aislado de cualquier base real.
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

export async function startMongo(): Promise<MongoMemoryServer> {
    const server = await MongoMemoryServer.create();
    await mongoose.connect(server.getUri());
    return server;
}

export async function stopMongo(server: MongoMemoryServer): Promise<void> {
    await mongoose.disconnect();
    await server.stop();
}

// Limpia TODAS las colecciones de la base (incluidas las creadas con db.collection).
export async function clearDb(): Promise<void> {
    const db = mongoose.connection.db!;
    for (const info of await db.listCollections().toArray()) {
        await db.collection(info.name).deleteMany({});
    }
}
