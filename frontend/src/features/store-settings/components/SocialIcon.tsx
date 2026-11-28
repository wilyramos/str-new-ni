// File: frontend/src/features/store-settings/components/SocialIcon.tsx
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";
import type { SocialNetwork } from "@/features/store-settings/utils/store-settings.utils";

const ICONS: Record<SocialNetwork, IconType> = {
    facebook: FaFacebookF,
    instagram: FaInstagram,
    tiktok: FaTiktok,
    youtube: FaYoutube,
    x: FaXTwitter,
    whatsapp: FaWhatsapp,
};

export default function SocialIcon({ network, size = 13 }: { network: SocialNetwork; size?: number }) {
    const Icon = ICONS[network];
    return <Icon size={size} />;
}
