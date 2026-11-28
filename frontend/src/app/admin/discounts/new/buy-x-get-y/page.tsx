import React from "react";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import BuyXGetYForm from "@/components/admin/discounts/forms/BuyXGetYForm";

export default function NewBuyXGetYDiscountPage() {
    return (
        <AdminPageWrapper
            title="Nueva promoción: compra X y obtén Y"
            breadcrumbItems={[{ label: "Descuentos", href: "/admin/discounts" }]}
            breadcrumbCurrent="Compra X, obtén Y"
            contentWidth="xl"
        >
            <BuyXGetYForm />
        </AdminPageWrapper>
    );
}
