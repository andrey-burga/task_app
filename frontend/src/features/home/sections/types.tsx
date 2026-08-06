import type { ReactNode } from "react";

export type HeroSection = {
  type: "hero";
  variant?: "split" | "centered";
  badge?: string;
  title: string;
  description: string;
  image?: string;
  imagePosition?: "left" | "right";
  primaryButton?: {
    label: string;
    to: string;
  };
  secondaryButton?: {
    label: string;
    to: string;
  };
  children?: ReactNode;
};

export type FeatureItem = {
  title: string;
  description: string;
};

export type FeaturesGrid = {
  type: "features-grid";
  title: string;
  items: FeatureItem[];
};

export type FAQSection = {
  type: "faq";
};

export type Section = HeroSection | FeaturesGrid | FAQSection;