"use client";
import React from "react";
import { HeroParallax } from "@/components/ui/hero-parallax";

export default function HeroParallaxDemo() {
  return <HeroParallax products={products} />;
}

export const products = [
  {
    title: "Enterprise Web Portal",
    link: "#footer",
    thumbnail: "/images/service-01.jpg",
  },
  {
    title: "On-Demand Mobile App",
    link: "#footer",
    thumbnail: "/images/service-02.jpg",
  },
  {
    title: "Cloud Operations Dashboard",
    link: "#footer",
    thumbnail: "/images/service-04.jpg",
  },
  {
    title: "Multi-Vendor Marketplace",
    link: "#footer",
    thumbnail: "/images/platforms-01.jpg",
  },
  {
    title: "Engineering Workspace",
    link: "#footer",
    thumbnail: "/images/who-we-are.jpg",
  },
  {
    title: "Logistics & Fleet Dashboard",
    link: "#footer",
    thumbnail: "/images/platforms-03.jpg",
  },
  {
    title: "Hosting & Server Console",
    link: "#footer",
    thumbnail: "/images/platforms-02.jpg",
  },
  {
    title: "Product Design System",
    link: "#footer",
    thumbnail: "/images/process-02.jpg",
  },
  {
    title: "Real-Time Analytics UI",
    link: "#footer",
    thumbnail: "/images/process-03.jpg",
  },
  {
    title: "Dedicated Team Hub",
    link: "#footer",
    thumbnail: "/images/service-03.jpg",
  },
  {
    title: "Discovery & Architecture",
    link: "#footer",
    thumbnail: "/images/process-01.jpg",
  },
  {
    title: "Global Launch Pipeline",
    link: "#footer",
    thumbnail: "/images/process-04.jpg",
  },
  {
    title: "SaaS Revenue Dashboard",
    link: "#footer",
    thumbnail: "/images/service-01.jpg",
  },
  {
    title: "iOS & Android Commerce",
    link: "#footer",
    thumbnail: "/images/service-02.jpg",
  },
  {
    title: "24/7 Infrastructure Monitor",
    link: "#footer",
    thumbnail: "/images/service-04.jpg",
  },
];
