export interface PricingRule {
    minCost: number;
    maxCost: number;
    defaultMargin: number; // Margen neto real que deseas recibir en tu cuenta
    label: string;
}

// Márgenes sugeridos por rango de costo para prendas y accesorios de moda (Ereni)
export const PRICING_RULES: PricingRule[] = [
    { minCost: 0, maxCost: 30, defaultMargin: 35, label: "Básicos y accesorios económicos" },
    { minCost: 30, maxCost: 150, defaultMargin: 25, label: "Accesorios premium" },
    { minCost: 150, maxCost: 700, defaultMargin: 18, label: "Prendas de gama media" },
    { minCost: 700, maxCost: 2500, defaultMargin: 10, label: "Prendas de gama alta" },
    { minCost: 2500, maxCost: 99999, defaultMargin: 6, label: "Colecciones de lujo (margen de volumen 6%)" },
];

/**
 * Aplica redondeo psicológico e-commerce (.90, .00, .50) adecuado para Perú
 */
export function applyPsychologicalPricing(price: number): number {
    if (price < 100) return Math.floor(price) + 0.90;
    if (price >= 2500) return Math.floor(price / 10) * 10 + 9;
    return Math.floor(price) + 0.90;
}

/**
 * Calcula el precio de venta sugerido compensando de forma exacta la estructura de comisiones de Culqi.
 * Protege el margen de retorno configurado en PRICING_RULES.
 */
export function calculateSuggestedPrice(cost: number, marginPercentage: number): number {
    if (cost <= 0) return 0;

    const margin = marginPercentage / 100;

    // 1. Definición de las variables de Culqi (Asumiendo tarifa estándar nacional + IGV preventivo)
    const CULQI_PERCENTAGE = 0.0405; // 3.44% + IGV = 4.05%
    const CULQI_FIXED_PEN = 0.75;    // $0.20 USD convertidos a soles aprox.

    // 2. Simulación previa para detectar el piso mínimo de PagoEfectivo (S/. 3.50 + IGV = S/. 4.13)
    const preliminaryPrice = (cost + CULQI_FIXED_PEN) / (1 - margin - CULQI_PERCENTAGE);

    let rawPrice = 0;
    if (preliminaryPrice < 87.72) {
        // Si el precio estimado es bajo, aplicamos la comisión mínima fija de Culqi en soles
        const CULQI_MINIMUM_FEE = 4.13; // S/. 3.50 + IGV
        rawPrice = (cost + CULQI_MINIMUM_FEE) / (1 - margin);
    } else {
        // Para montos mayores, aplicamos la tasa porcentual + el costo fijo por transacción
        rawPrice = (cost + CULQI_FIXED_PEN) / (1 - margin - CULQI_PERCENTAGE);
    }

    // 3. Evita errores matemáticos si los costos superan la unidad
    if (isNaN(rawPrice) || rawPrice <= 0) return cost;

    return applyPsychologicalPricing(rawPrice);
}