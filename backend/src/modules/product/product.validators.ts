// backend/src/modules/product-v3/product.validators.ts
// Validaciones del body al crear un producto (extraídas sin cambios del router legacy).
import { body } from 'express-validator';

export const createProductValidators = [

    body('nombre')
        .notEmpty()
        .withMessage('Name is required'),

    body('descripcion')
        .optional()
        .isString()
        .withMessage('Description must be a string'),

    body('precio')
        .optional()
        .isNumeric()
        .withMessage('El precio debe ser un número')
        .custom(v => v >= 0)
        .withMessage('El precio debe ser cero o mayor'),

    body('precioComparativo')
        .optional()
        .isNumeric()
        .withMessage('El precio comparativo debe ser un número')
        .custom(v => v >= 0)
        .withMessage('El precio comparativo debe ser cero o mayor'),

    body('costo')
        .optional()
        .isNumeric()
        .withMessage('El costo debe ser un número')
        .custom(v => v >= 0)
        .withMessage('El costo debe ser cero o mayor'),

    body('imagenes')
        .optional()
        .isArray({ max: 15 })
        .withMessage('Las imágenes deben ser un arreglo con un máximo de 15 elementos'),

    body('categoria')
        .notEmpty()
        .withMessage('Category is required'),

    body('stock')
        .optional()
        .isNumeric()
        .withMessage('Stock must be a number')
        .custom(v => v >= 0)
        .withMessage('Stock must be zero or greater'),

    body('sku')
        .optional()
        .isString()
        .withMessage('SKU must be a string'),

    body('barcode')
        .optional()
        .isString()
        .withMessage('Barcode must be a string'),

    body('atributos')
        .optional()
        .isObject()
        .withMessage('Los atributos deben ser un objeto'),

    body('especificaciones')
        .optional()
        .isArray()
        .withMessage('Las especificaciones deben ser un arreglo'),

    body('variants')
        .optional()
        .isArray()
        .withMessage('Las variantes deben ser un arreglo'),

    body('variants.*.precio')
        .optional()
        .isNumeric()
        .withMessage('El precio de la variante debe ser numérico'),

    body('variants.*.precioComparativo')
        .optional()
        .isNumeric()
        .withMessage('El precio comparativo de la variante debe ser numérico'),

    body('variants.*.stock')
        .optional()
        .isNumeric()
        .withMessage('El stock de la variante debe ser numérico'),

    body('variants.*.atributos')
        .optional()
        .isObject()
        .withMessage('Los atributos de la variante deben ser un objeto'),

];
