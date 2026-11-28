// File: frontend/src/features/store-settings/components/ContentIcon.tsx
import {
    BadgeCheck, BookOpen, CircleHelp, Clock, CreditCard, FileText, Gift, Headphones, Mail, MapPin, MessageCircle, Package,
    RefreshCcw, ShieldCheck, ShoppingBag, Star, Truck, Zap,
    type LucideIcon,
} from "lucide-react";
import type { ContentIcon as ContentIconName } from "@/features/store-settings/schemas/store-settings.schema";

const ICONS: Record<ContentIconName, LucideIcon> = {
    "badge-check": BadgeCheck,
    truck: Truck,
    "map-pin": MapPin,
    "credit-card": CreditCard,
    "shield-check": ShieldCheck,
    zap: Zap,
    "refresh-ccw": RefreshCcw,
    gift: Gift,
    headphones: Headphones,
    star: Star,
    package: Package,
    clock: Clock,
    "help-circle": CircleHelp,
    "file-text": FileText,
    "message-circle": MessageCircle,
    "book-open": BookOpen,
    "shopping-bag": ShoppingBag,
    mail: Mail,
};

export default function ContentIcon({ name, className }: { name: ContentIconName; className?: string }) {
    const Icon = ICONS[name] ?? BadgeCheck;
    return <Icon className={className} aria-hidden="true" />;
}
