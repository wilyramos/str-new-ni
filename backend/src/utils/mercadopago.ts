// File: backend/src/utils/mercadopago.ts


import { MercadoPagoConfig, Preference, Payment } from "mercadopago";
import { env } from '../config/env';


const mercadopago = new MercadoPagoConfig({
    accessToken: env.MERCADOPAGO_ACCESS_TOKEN || '',
})

const preference = new Preference(mercadopago);
const payment = new Payment(mercadopago);

export { preference, payment };