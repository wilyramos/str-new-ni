// File: backend/src/modules/sliderbanner/sliderbanner.model.ts
// Banners del carrusel principal de la tienda.

import mongoose, { Schema, Types } from 'mongoose';

export const SLIDER_LAYOUTS = ['image-only', 'default', 'media-left', 'background-media'] as const;
export const SLIDER_THEMES = ['dark', 'light', 'custom'] as const;
export const SLIDER_OBJECT_FITS = ['contain', 'cover', 'fill'] as const;

export type SliderLayout = (typeof SLIDER_LAYOUTS)[number];
export type SliderTheme = (typeof SLIDER_THEMES)[number];

export interface ISliderMedia {
    imageUrl?: string;
    mobileImageUrl?: string;
    videoUrl?: string;
    objectFit?: (typeof SLIDER_OBJECT_FITS)[number];
}

export interface ISliderPrice {
    current?: number;
    compare?: number;
    label?: string;
    suffix?: string;
}

export interface ISliderDesign {
    layout: SliderLayout;
    theme?: SliderTheme;
    bgColor?: string;
    accentColor?: string;
    textColor?: string;
}

export interface ISliderCountdown {
    endsAt?: Date;
    label?: string;
    showDays?: boolean;
}

export interface ISliderSchedule {
    startsAt?: Date;
    endsAt?: Date;
}

// Tipo plano del dominio (no extiende Document).
export interface ISliderBanner {
    _id: Types.ObjectId;
    title?: string;
    subtitle?: string;
    description?: string;
    terms?: string;
    price?: ISliderPrice;
    destUrl?: string;
    openInNewTab?: boolean;
    media?: ISliderMedia;
    design: ISliderDesign;
    countdown?: ISliderCountdown;
    schedule?: ISliderSchedule;
    isActive: boolean;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

const sliderMediaSchema = new Schema<ISliderMedia>(
    {
        imageUrl: { type: String, trim: true },
        mobileImageUrl: { type: String, trim: true },
        videoUrl: { type: String, trim: true },
        objectFit: { type: String, enum: SLIDER_OBJECT_FITS, default: 'cover' },
    },
    { _id: false }
);

const sliderPriceSchema = new Schema<ISliderPrice>(
    {
        current: { type: Number, min: 0 },
        compare: { type: Number, min: 0 },
        label: { type: String, trim: true },
        suffix: { type: String, trim: true },
    },
    { _id: false }
);

const sliderDesignSchema = new Schema<ISliderDesign>(
    {
        layout: { type: String, enum: SLIDER_LAYOUTS, default: 'default', required: true },
        theme: { type: String, enum: SLIDER_THEMES, default: 'dark' },
        bgColor: { type: String },
        accentColor: { type: String },
        textColor: { type: String },
    },
    { _id: false }
);

const sliderCountdownSchema = new Schema<ISliderCountdown>(
    {
        endsAt: { type: Date },
        label: { type: String, trim: true },
        showDays: { type: Boolean, default: true },
    },
    { _id: false }
);

const sliderScheduleSchema = new Schema<ISliderSchedule>(
    {
        startsAt: { type: Date },
        endsAt: { type: Date },
    },
    { _id: false }
);

const sliderBannerSchema = new Schema<ISliderBanner>(
    {
        title: { type: String, trim: true },
        subtitle: { type: String, trim: true },
        description: { type: String, trim: true },
        terms: { type: String, trim: true },
        price: { type: sliderPriceSchema },
        destUrl: { type: String, trim: true },
        openInNewTab: { type: Boolean, default: false },
        media: { type: sliderMediaSchema },
        design: { type: sliderDesignSchema, default: () => ({ layout: 'default', theme: 'dark' }) },
        countdown: { type: sliderCountdownSchema },
        schedule: { type: sliderScheduleSchema },
        isActive: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
    },
    { timestamps: true }
);

sliderBannerSchema.index({ isActive: 1, order: 1 });
sliderBannerSchema.index({ 'schedule.startsAt': 1, 'schedule.endsAt': 1 });

export default mongoose.model<ISliderBanner>('SliderBanner', sliderBannerSchema);
