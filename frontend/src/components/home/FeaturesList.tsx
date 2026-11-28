// components/home/FeaturesList.tsx
// Beneficios de la portada (envío, garantía, pagos...). Se editan en Panel → Contenido de la tienda.
"use client";

import { motion } from "framer-motion";
import { useStoreSettings } from "@/features/store-settings/components/StoreSettingsProvider";
import ContentIcon from "@/features/store-settings/components/ContentIcon";

export default function FeaturesList() {
  const { content, features: flags } = useStoreSettings();
  const features = content.homeFeatures;

  if (!flags.showHomeFeatures || features.length === 0) return null;

  return (
    <div className="mx-auto w-full max-w-7xl select-none">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-10px" }}
        className="grid grid-cols-2 gap-3 rounded-[1.25rem] border border-border-primary/50 bg-surface-primary/70 p-1 backdrop-blur-xl xs:grid-cols-3 md:flex md:items-center md:justify-between md:gap-4 md:px-4 md:py-1"
      >
        {features.map((feature, index) => (
          <motion.div
            key={`${feature.title}-${index}`}
            className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 transition-colors duration-300 ease-out hover:bg-surface-secondary/80 md:justify-center"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-secondary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 sm:h-10 sm:w-10">
              <ContentIcon name={feature.icon} className="size-4 text-brand-accent sm:size-[18px]" />
            </div>

            <div className="flex min-w-0 flex-col justify-center">
              <span className="truncate text-[11px] font-medium leading-tight tracking-tight text-text-secondary transition-colors duration-300 group-hover:text-text-primary sm:text-xs">
                {feature.title}
              </span>
              {feature.subtitle && (
                <span className="mt-0.5 truncate text-[10px] font-normal leading-none tracking-tight text-text-tertiary sm:text-[11px]">
                  {feature.subtitle}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
