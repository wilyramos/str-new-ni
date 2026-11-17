// File: backend/src/controllers/ProductController.ts

import { Request, Response } from 'express';
import Category from '../models/Category';
import Product, { type IProduct, type IVariant } from '../models/Product';
import formidable from 'formidable';
// import cloudinary from 'cloudinary';
import { v4 as uuid } from 'uuid';
import cloudinary from '../config/cloudinary';
import { generateUniqueSlug } from '../utils/slug';
import Brand from '../modules/brand/brand.model';
import { Types } from 'mongoose';
import mongoose from 'mongoose';
import sharp from 'sharp';
import Line from '../modules/line/line.model';
import { getCategoryFamilyIds } from '../services/category.service';
import Collection from '../modules/collection/collection.model';
import ProductLine from '../modules/line/line.model';


export class ProductController {

    static async uploadImagesToProduct(req: Request, res: Response) {
        const form = formidable({
            multiples: true  // Permite recibir varios archivos
        }); //

        form.parse(req, async (error, fields, files) => {
            if (error) {
                console.error("Error al procesar los archivos:", error);
                res.status(400).json({ message: 'Error al procesar los archivos' });
                return;
            }

            // Verifica si se reciben las imágenes
            if (!files.images) {
                res.status(400).json({ message: 'No se han recibido imágenes' });
                return;
            }

            // images es un array si se sube una sola imagen o un objeto si se suben varias
            // The key 'images' is used in the form data
            const images = Array.isArray(files.images) ? files.images : [files.images];

            if (images.length > 15) {
                res.status(400).json({ message: 'No se pueden subir más de 15 imágenes' });
                return;
            }

            try {
                const imageUrls = [];
                // Subir las imágenes a Cloudinary
                const uploadPromises = images.map((image) => {
                    return cloudinary.uploader.upload(image.filepath, {
                        public_id: uuid(),
                        folder: 'products',
                    });
                });

                // Esperar que todas las imágenes se suban
                const results = await Promise.all(uploadPromises);

                // Extraer las URLs de las imágenes subidas
                results.forEach(result => {
                    imageUrls.push(result.secure_url);
                });

                // Obtener el lugar por ID y actualizar sus imágenes
                const { id } = req.params;

                // Add images o mantener las imágenes existentes
                const updatedProduct = await Product.findByIdAndUpdate(
                    id,
                    { $addToSet: { imagenes: { $each: imageUrls } } }, // Añadir imágenes sin duplicados
                    { new: true } // Devuelve el documento actualizado
                );

                // verificar si el producto ya tiene 15 imágenes
                if (updatedProduct && updatedProduct.imagenes.length > 15) {
                    // Eliminar la imagen más antigua
                    updatedProduct.imagenes.shift(); // Elimina la primera imagen (la más antigua)
                    await updatedProduct.save(); // Guarda los cambios
                }

                if (!updatedProduct) {
                    res.status(404).json({ message: 'Producto no encontrado' });
                    return;
                }

                res.status(200).json({ message: 'Imágenes subidas correctamente', images: imageUrls });

            } catch (error) {
                // console.error("Error al subir las imágenes:", error);
                res.status(500).json({ message: 'Error al subir las imágenes' });
                return;
            }
        });
    };


    static async uploadImageCloudinary(req: Request, res: Response) {

        const form = formidable({ multiples: true });

        form.parse(req, async (error, fields, files) => {
            if (error) {
                console.error("Error al procesar los archivos:", error);
                res.status(400).json({ message: "Error al procesar los archivos" });
                return;
            }

            if (!files.images) {
                res.status(400).json({ message: "No se han recibido imágenes" });
                return;
            }

            const images = Array.isArray(files.images) ? files.images : [files.images];

            if (images.length > 15) {
                res.status(400).json({ message: "No se pueden subir más de 15 imágenes" });
                return;
            }

            try {
                const imageUrls = [];

                const uploadPromises = images.map(async (image) => {

                    // Convertir a WEBP usando SHARP
                    const webpBuffer = await sharp(image.filepath)
                        .webp({ quality: 85 }) //
                        .toBuffer();

                    // Subir buffer WebP a Cloudinary
                    return new Promise((resolve, reject) => {
                        const stream = cloudinary.uploader.upload_stream(
                            {
                                public_id: uuid(),
                                folder: "products",
                                format: "webp"
                            },
                            (err, result) => {
                                if (err) reject(err);
                                else resolve(result);
                            }
                        );

                        stream.end(webpBuffer); // Enviar buffer convertido
                    });
                });

                const results: any = await Promise.all(uploadPromises);

                results.forEach(result => {
                    imageUrls.push(result.secure_url);
                });

                res.status(200).json({ images: imageUrls });
                return;

            } catch (error) {
                console.error("Error al subir las imágenes:", error);

                res.status(500).json({ message: "Error al subir las imágenes" });
                return;
            }
        });
    }


}