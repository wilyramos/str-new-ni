import mongoose from "mongoose";
import colors from "colors";
import { exit } from "node:process";
import { env } from './env';


const connectDB = async () => {
    try {
        const conn = await mongoose.connect(env.DATABASE_URL);
        console.log(colors.cyan.bold(`MongoDB Conectado: ${conn.connection.host}`));
        return conn; 
        
    } catch (error) {
        console.log(colors.bgRed.bold('Error en la conexion a MongoDB'));
        console.log(colors.red.bold('Error al conectar a MongoDB'));
        exit(1);
    }
}
export default connectDB;