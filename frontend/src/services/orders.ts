//File: frontend/src/services/orders.ts

import "server-only"

import { getTokenOptional } from "@/auth/dal"
import {
    OrdersByCitySchema,
    OrdersByStatusSchema,
    OrdersListResponseSchema,
    OrdersOverTimeSchema,
    OrdersSummarySchema,
    OrderPopulatedSchema
} from "@/schemas/index";

type GetOrdersParams = {
    page?: number;
    limit?: number;
    pedido?: string;
    fecha?: string;
    fechaFin?: string;
    estadoPago?: string;
    estadoEnvio?: string;
    montoMin?: string;
    montoMax?: string;
}




interface GetOrdersReportsParams {
    fechaInicio?: string;
    fechaFin?: string;
}

export const getSummaryOrders = async (params: GetOrdersReportsParams) => {
    try {
        const token = await getTokenOptional();
        let { fechaInicio, fechaFin } = params;

        const getDate = (daysAgo = 0) => {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);
            return date.toISOString().split("T")[0];
        };

        if (!fechaInicio) fechaInicio = getDate(7);
        if (!fechaFin) fechaFin = getDate(0);

        const queryParams = new URLSearchParams();
        if (fechaInicio) {
            queryParams.append('fechaInicio', fechaInicio);
        }
        if (fechaFin) {
            queryParams.append('fechaFin', fechaFin);
        }

        const url = `${process.env.API_URL}/orders/v3/admin/reports/sales-summary?${queryParams.toString()}`;

        const req = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!req.ok) {
            return null;
        }

        const json = await req.json();
        const summary = OrdersSummarySchema.parse(json);
        return summary;
    } catch (error) {
        console.error("Error fetching sales summary:", error);
        return null;
    }
}

export const getOrdersOverTime = async (params: GetOrdersReportsParams) => {
    try {
        const token = await getTokenOptional();
        let { fechaInicio, fechaFin } = params;

        const getDate = (daysAgo = 0) => {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);
            return date.toISOString().split("T")[0];
        };

        if (!fechaInicio) fechaInicio = getDate(7);
        if (!fechaFin) fechaFin = getDate(0);

        const queryParams = new URLSearchParams();
        if (fechaInicio) {
            queryParams.append('fechaInicio', fechaInicio);
        }
        if (fechaFin) {
            queryParams.append('fechaFin', fechaFin);
        }

        const url = `${process.env.API_URL}/orders/v3/admin/reports/sales-over-time?${queryParams.toString()}`;

        const req = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!req.ok) {
            return [];
        }

        const json = await req.json();
        const ordersOverTime = OrdersOverTimeSchema.array().parse(json);
        return ordersOverTime;
    } catch (error) {
        console.error("Error fetching sales over time:", error);
        return [];
    }
}

export const getReportOrdersByStatus = async (params: GetOrdersReportsParams) => {
    try {
        const token = await getTokenOptional();
        let { fechaInicio, fechaFin } = params;

        const getDate = (daysAgo = 0) => {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);
            return date.toISOString().split("T")[0];
        };

        if (!fechaInicio) fechaInicio = getDate(7);
        if (!fechaFin) fechaFin = getDate(0);

        const queryParams = new URLSearchParams();
        if (fechaInicio) {
            queryParams.append('fechaInicio', fechaInicio);
        }
        if (fechaFin) {
            queryParams.append('fechaFin', fechaFin);
        }

        const url = `${process.env.API_URL}/orders/v3/admin/reports/orders-by-status?${queryParams.toString()}`;

        const req = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!req.ok) {
            return [];
        }

        const json = await req.json();
        const ordersByStatus = OrdersByStatusSchema.array().parse(json);
        return ordersByStatus;
    } catch (error) {
        console.error("Error fetching orders by status:", error);
        return [];
    }
}

export const getReportOrdersByCity = async (params: GetOrdersReportsParams) => {
    try {
        const token = await getTokenOptional();
        let { fechaInicio, fechaFin } = params;

        const getDate = (daysAgo = 0) => {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);
            return date.toISOString().split("T")[0];
        };

        if (!fechaInicio) fechaInicio = getDate(7);
        if (!fechaFin) fechaFin = getDate(0);

        const queryParams = new URLSearchParams();
        if (fechaInicio) {
            queryParams.append('fechaInicio', fechaInicio);
        }
        if (fechaFin) {
            queryParams.append('fechaFin', fechaFin);
        }

        const url = `${process.env.API_URL}/orders/v3/admin/reports/orders-by-city?${queryParams.toString()}`;

        const req = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!req.ok) {
            return [];
        }

        const json = await req.json();
        const ordersByCity = OrdersByCitySchema.array().parse(json);
        return ordersByCity;
    } catch (error) {
        console.error("Error fetching orders by city:", error);
        return [];
    }
}
