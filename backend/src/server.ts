// File: backend/src/server.ts
// Configura la aplicación Express: middlewares globales, rutas por dominio y manejo de errores.
// El arranque (listen) está en index.ts.

import express from 'express'
import morgan from 'morgan'
import cors from 'cors'

import connectDB from './config/db'
import setupSwagger from './config/swagger.config'
import { env } from './config/env'
import { seedSystemCollections } from './seeds/system-collections'
import { initOrderCleanupJob } from './jobs/order-cleanup.job'
import { globalErrorHandler } from './middleware/error.middleware'
import { AppError } from './utils/app-error'

// ── Routers por dominio ──────────────────────────────────────────────────────
import webhookRouter from './modules/webhook/webhook.router'
import authRouter from './modules/auth/auth.router'
import userRouter from './modules/user/user.router'
import productRouter from './modules/product/product.router'
import categoryRouter from './modules/category/category.router'
import attributeRouter from './modules/attribute/attribute.router'
import brandRouter from './modules/brand/brand.router'
import lineRouter from './modules/line/line.router'
import collectionRouter from './modules/collection/collection.router'
import favoriteRouter from './modules/favorite/favorite.router'
import sectionRouter from './modules/section/section.router'
import pageRouter from './modules/page/page.router'
import iconRouter from './modules/icon/icon.router'
import advertisementRouter from './modules/advertisement/advertisement.router'
import sliderBannerRouter from './modules/slider-banner/slider-banner.router'
import mediaRouter from './modules/media/media.router'
import orderRouter from './modules/order/order.router'
import saleRouter from './modules/sale/sale.router'
import purchaseRouter from './modules/purchase/purchase.router'
import discountRouter from './modules/discount/discount.router'
import cashRouter from './modules/cash/cash.router'
import inventoryRouter from './modules/inventory/inventory.router'
import reportRouter from './modules/reports/report.router'
import claimRouter from './modules/claim/claim.router'
import storeSettingsRouter from './modules/store-settings/store-settings.router'

const app = express()

// ── Proxy ────────────────────────────────────────────────────────────────────
// Detrás de un proxy, req.ip (usado por el rate limiting) debe ser la IP real del cliente.
if (env.TRUST_PROXY !== undefined) {
    app.set('trust proxy', env.TRUST_PROXY)
}

// ── Arranque asíncrono ───────────────────────────────────────────────────────
// No bloquea la app: si falla la base de datos o un seed, solo se registra el error.
connectDB()
    .then(async () => {
        try {
            await seedSystemCollections();
            console.log('Colecciones del sistema verificadas/inicializadas correctamente.');
            initOrderCleanupJob();
        } catch (seedError) {
            console.error('Error ejecutando tareas de inicio (seeds/cron):', seedError);
        }
    })
    .catch((dbError) => {
        console.error('Error crítico en la cadena de conexión:', dbError);
    });

// ── Middlewares globales ─────────────────────────────────────────────────────
app.use(morgan('dev'))
app.use(express.json());
app.use(express.urlencoded({ extended: true }))

// CORS: solo el frontend configurado (y localhost:3000 en desarrollo).
// Las peticiones sin cabecera Origin (herramientas, servidor a servidor) se permiten.
const allowedOrigins = [
    env.FRONTEND_URL,
    'http://localhost:3000'
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('No permitido por restricciones de CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}))

// ── Utilidades ───────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.send('API is running...')
})

setupSwagger(app)

// ── Rutas API ────────────────────────────────────────────────────────────────
// Todas las rutas llevan versión en la URL. La excepción es el webhook de Culqi,
// cuya URL está configurada en el panel de Culqi y se mantiene en v2 hasta cambiarla allí.

// Webhooks de pago
app.use('/api/webhooks/v2', webhookRouter)

// Autenticación y cuentas de usuario
app.use('/api/auth/v3', authRouter)
app.use('/api/users/v3', userRouter)
app.use('/api/favorites/v3', favoriteRouter)

// Catálogo de productos
app.use('/api/products/v3', productRouter)
app.use('/api/categories/v3', categoryRouter)
app.use('/api/attributes/v3', attributeRouter)
app.use('/api/brands/v3', brandRouter)
app.use('/api/lines/v3', lineRouter)
app.use('/api/collections/v3', collectionRouter)

// Contenido de la tienda (portada, páginas y publicidad)
app.use('/api/sections/v3', sectionRouter)
app.use('/api/pages/v3', pageRouter)
app.use('/api/icons/v3', iconRouter)
app.use('/api/advertisements/v3', advertisementRouter)
app.use('/api/slider-banners/v3', sliderBannerRouter)
app.use('/api/media/v3', mediaRouter)
app.use('/api/settings/v3', storeSettingsRouter)

// Ventas, pedidos y promociones
app.use('/api/orders/v3', orderRouter)
app.use('/api/sales/v3', saleRouter)
app.use('/api/purchases/v3', purchaseRouter)
app.use('/api/discounts/v3', discountRouter)
app.use('/api/claims/v3', claimRouter)

// Operación interna: caja, inventario y reportes
app.use('/api/cash/v3', cashRouter)
app.use('/api/inventory/v3', inventoryRouter)
app.use('/api/reports/v3', reportRouter)

// ── Errores ──────────────────────────────────────────────────────────────────
// Rutas que no coinciden con ningún router: 404 controlado.
app.use((req, res, next) => {
    next(new AppError(`No se encontró la ruta ${req.originalUrl} en este servidor.`, 404));
});

// Manejador global: convierte cualquier error en una respuesta JSON uniforme.
app.use(globalErrorHandler);

export default app;
