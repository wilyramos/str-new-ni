// backend/src/modules/orders-v3/order-reports.controller.ts
// Reportes de ventas y órdenes, PDF de orden y etiqueta de envío (trasladados desde controllers/OrderController.ts).
import Order, { OrderStatus, PaymentStatus } from '../../models/order.model';
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../../models/product.model';
import { startOfDay, endOfDay, parseISO } from 'date-fns';
import { buildOrderReceipt } from '../../documents/templates/sale-receipt.template';
import { PdfService } from '../../documents/pdf.service';
import { buildShippingLabel } from '../../documents/templates/shipping-label.template';



// En OrderController.ts

// Definir junto al controlador o en un archivo de constantes
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.AWAITING_PAYMENT]: [
        OrderStatus.PROCESSING,
        OrderStatus.CANCELED,
        OrderStatus.PAID_BUT_OUT_OF_STOCK
    ],
    [OrderStatus.PROCESSING]: [
        OrderStatus.SHIPPED,
        OrderStatus.CANCELED
    ],
    [OrderStatus.SHIPPED]: [
        OrderStatus.DELIVERED,
        OrderStatus.CANCELED
    ],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELED]: [],
    [OrderStatus.PAID_BUT_OUT_OF_STOCK]: [
        OrderStatus.PROCESSING,
        OrderStatus.CANCELED
    ],
};

const STATUSES_WITH_DEDUCTED_STOCK: OrderStatus[] = [
    OrderStatus.PROCESSING,
    OrderStatus.SHIPPED,
    OrderStatus.PAID_BUT_OUT_OF_STOCK,
];

export const orderReportsController = {
    async getSummaryOrders(req: Request, res: Response) {
        try {
            const { fechaInicio, fechaFin } = req.query;

            if (!fechaInicio || !fechaFin || typeof fechaInicio !== "string" || typeof fechaFin !== "string") {
                res.status(400).json({ message: "Debe proporcionar fechaInicio y fechaFin válidas" });
                return;
            }

            const startDate = startOfDay(parseISO(fechaInicio));
            const endDate = endOfDay(parseISO(fechaFin));

            const orders = await Order.find({
                createdAt: { $gte: startDate, $lte: endDate }
            }).populate("items.productId");

            // Inicializar métricas
            let grossSales = 0;
            let netSales = 0;
            let numberOrdersPagadas = 0;
            let numberOrdersPendientes = 0;
            let numberOrdersCanceladas = 0;
            let totalUnitsSold = 0;
            let margin = 0;

            for (const order of orders) {
                grossSales += order.totalPrice;

                const isPaid = order.payment.status === PaymentStatus.APPROVED;
                const isPending = order.payment.status === PaymentStatus.PENDING;
                const isCanceled = order.status === "canceled";

                if (isPaid) {
                    numberOrdersPagadas++;
                    netSales += order.totalPrice;

                    for (const item of order.items) {
                        const product = item.productId as any;
                        totalUnitsSold += item.quantity;

                        if (product?.costo != null) {
                            margin += (item.price - product.costo) * item.quantity;
                        }
                    }
                }

                if (isPending) numberOrdersPendientes++;
                if (isCanceled) numberOrdersCanceladas++;
            }

            const avgPaidOrderValue = numberOrdersPagadas > 0 ? netSales / numberOrdersPagadas : 0;
            const marginRate = netSales > 0 ? (margin / netSales) * 100 : 0;

            const summary = {
                grossSales,
                netSales,
                numberOrders: orders.length,
                numberOrdersPagadas,
                numberOrdersPendientes,
                numberOrdersCanceladas,
                totalUnitsSold,
                margin,
                marginRate: `${marginRate.toFixed(2)}%`,
                avgPaidOrderValue
            };

            res.json(summary);
            return;

        } catch (error) {
            console.error("Error en getSummaryOrders:", error);
            res.status(500).json({ message: "Error al obtener resumen de órdenes" });
            return;
        }
    },

    async getOrdersOverTime(req: Request, res: Response) {

        try {
            const { fechaInicio, fechaFin } = req.query;

            if (!fechaInicio || !fechaFin || typeof fechaInicio !== "string" || typeof fechaFin !== "string") {
                res.status(400).json({ message: "Debe proporcionar fechaInicio y fechaFin válidas" });
                return;
            }

            const startDate = startOfDay(parseISO(fechaInicio));
            const endDate = endOfDay(parseISO(fechaFin));
            const dateFormat = "%Y-%m-%d"; // Formato de fecha para agrupar por día

            const report = await Order.aggregate([
                {
                    $match: {
                        "payment.status": PaymentStatus.APPROVED,
                        createdAt: { $gte: startDate, $lte: endDate }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: { format: dateFormat, date: "$createdAt" }

                        },
                        totalSales: { $sum: "$totalPrice" },
                        numberOfOrders: { $sum: 1 },
                    }
                },
                {
                    $project: {
                        _id: 0,
                        date: "$_id",
                        numberOfOrders: 1,
                        totalSales: 1
                    }
                },
                { $sort: { date: 1 } }
            ]);

            res.json(report);
            return
        } catch (error) {
            console.error("Error en getOrdersOverTime:", error);
            res.status(500).json({ message: "Error al obtener órdenes por tiempo" });
            return;
        }
    },

    async getReportOrdersByStatus(req: Request, res: Response) {
        try {
            const { fechaInicio, fechaFin } = req.query;

            if (!fechaInicio || !fechaFin || typeof fechaInicio !== "string" || typeof fechaFin !== "string") {
                res.status(400).json({ message: "Debe proporcionar fechaInicio y fechaFin válidas" });
                return;
            }

            const startDate = startOfDay(parseISO(fechaInicio));
            const endDate = endOfDay(parseISO(fechaFin));

            const report = await Order.aggregate([
                {
                    $match: {
                        createdAt: { $gte: startDate, $lte: endDate }
                    }
                },
                {
                    $group: {
                        _id: "$status",
                        numberOfOrders: { $sum: 1 },
                    }
                },
                {
                    $project: {
                        _id: 0,
                        status: "$_id",
                        numberOfOrders: 1,
                    }
                },
                { $sort: { status: 1 } }
            ]);

            res.json(report);
            return
        } catch (error) {
            console.error("Error en getReportOrdersByStatus:", error);
            res.status(500).json({ message: "Error al obtener reporte de órdenes por estado" });
            return;
        }
    },

    async getReportOrdersByMethodPayment(req: Request, res: Response) {
        try {
            const { fechaInicio, fechaFin } = req.query;

            if (!fechaInicio || !fechaFin || typeof fechaInicio !== "string" || typeof fechaFin !== "string") {
                res.status(400).json({ message: "Debe proporcionar fechaInicio y fechaFin válidas" });
                return;
            }

            const startDate = startOfDay(parseISO(fechaInicio));
            const endDate = endOfDay(parseISO(fechaFin));

            const report = await Order.aggregate([
                {
                    $match: {
                        createdAt: { $gte: startDate, $lte: endDate }
                    }
                },
                {
                    $group: {
                        _id: "$payment.method",
                        numberOfOrders: { $sum: 1 },
                        totalSales: { $sum: "$totalPrice" },
                    }
                },
                {
                    $project: {
                        _id: 0,
                        method: "$_id",
                        numberOfOrders: 1,
                        totalSales: 1
                    }
                },
                { $sort: { method: 1 } }
            ]);

            res.json(report);
            return
        } catch (error) {
            console.error("Error en getReportOrdersByMethodPayment:", error);
            res.status(500).json({ message: "Error al obtener reporte de órdenes por método de pago" });
            return;
        }
    },

    async getReportOrdersByCity(req: Request, res: Response) {
        try {
            const { fechaInicio, fechaFin } = req.query;

            if (!fechaInicio || !fechaFin || typeof fechaInicio !== "string" || typeof fechaFin !== "string") {
                res.status(400).json({ message: "Debe proporcionar fechaInicio y fechaFin válidas" });
                return;
            }

            const startDate = startOfDay(parseISO(fechaInicio));
            const endDate = endOfDay(parseISO(fechaFin));

            const report = await Order.aggregate([
                {
                    $match: {
                        createdAt: { $gte: startDate, $lte: endDate }
                    }
                },
                {
                    $group: {
                        _id: "$shippingAddress.departamento",
                        numberOfOrders: { $sum: 1 },
                        totalSales: { $sum: "$totalPrice" },
                    }
                },
                {
                    $project: {
                        _id: 0,
                        department: "$_id",
                        numberOfOrders: 1,
                        totalSales: 1
                    }
                },
                { $sort: { department: 1 } }
            ]);

            res.json(report);
            return
        } catch (error) {
            console.error("Error en getReportOrdersByCity:", error);
            res.status(500).json({ message: "Error al obtener reporte de órdenes por ciudad" });
            return;
        }
    },

    async generateOrderPDF(req: Request, res: Response) {
        try {
            const { id } = req.params;

            // 1. Buscamos la orden y populamos el usuario para tener su nombre y correo
            const order = await Order.findById(id).populate('user', 'nombre apellidos email');

            if (!order) {
                res.status(404).json({ message: 'Orden no encontrada' });
                return;
            }

            // (Opcional) Seguridad: Verificar que el usuario que lo solicita es dueño de la orden o es admin
            // Si req.user existe, descomenta esto:
            // if (req.user.rol !== 'administrador' && order.user._id.toString() !== req.user._id.toString()) {
            //     res.status(403).json({ message: 'No autorizado' });
            //     return;
            // }

            // 2. Ruta de tu logo (Opcional, ajusta la ruta según tu servidor)
            // const logoPath = path.resolve(__dirname, '../../public/logo.png');
            const path = require('path');
            const logoPath = path.join(process.cwd(), 'public', 'logobw.jpg');

            // 3. Usamos nuestro servicio genérico pasándole el template y los datos
            const pdfBuffer = await PdfService.generateBuffer(
                (doc, data) => buildOrderReceipt(doc, data, logoPath),
                order
            );

            // 4. Devolver el archivo binario al cliente con los headers correctos
            res.setHeader("Content-Type", "application/pdf");
            res.setHeader("Content-Disposition", `inline; filename="Orden-${order.orderNumber}.pdf"`);
            res.setHeader("Content-Length", pdfBuffer.length);

            res.end(pdfBuffer);
            return;

        } catch (error) {
            console.error("Error en generateOrderPDF:", error);
            res.status(500).json({ message: "Error interno al generar el PDF de la orden" });
            return;
        }
    },

    async generateShippingLabelPDF(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const order = await Order.findById(id).populate('user', 'nombre apellidos telefono email');

            if (!order) {
                res.status(404).json({ message: 'Orden no encontrada' });
                return;
            }

            // Generamos el PDF indicando el tamaño exacto de etiqueta térmica 4x6 pulgadas
            // (72 puntos por pulgada -> 4 * 72 = 288, 6 * 72 = 432)
            const pdfBuffer = await PdfService.generateBuffer(
                buildShippingLabel,
                order,
                { size: [288, 432], margin: 0 } // Quitamos el margen global para manejarlo en el template
            );

            res.setHeader("Content-Type", "application/pdf");
            res.setHeader("Content-Disposition", `inline; filename="Etiqueta-${order.orderNumber}.pdf"`);
            res.setHeader("Content-Length", pdfBuffer.length);

            res.end(pdfBuffer);
        } catch (error) {
            console.error("Error al generar Etiqueta de Envío:", error);
            res.status(500).json({ message: "Error interno al generar etiqueta" });
        }
    }
};
