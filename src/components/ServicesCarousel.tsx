"use client";

import { Carousel, Card } from "@/components/ui/apple-cards-carousel";
import { DETAILED_SERVICES } from "@/lib/site-data";

const SERVICE_IMAGES: Record<string, string> = {
  "01": "/images/service-01.jpg",
  "02": "/images/service-02.jpg",
  "03": "/images/service-03.jpg",
  "04": "/images/service-04.jpg",
};

export function ServicesCarousel() {
  const cards = DETAILED_SERVICES.map((svc, index) => (
    <Card
      key={svc.id}
      index={index}
      layout
      card={{
        category: `${svc.id} · ${svc.category}`,
        title: svc.headline,
        src: SERVICE_IMAGES[svc.id] ?? "/images/service-01.jpg",
        content: (
          <div className="rounded-3xl bg-[#0e0a07] p-8 text-[#f7ede4] md:p-12">
            <p className="max-w-3xl text-base leading-relaxed text-[#d6cac0] md:text-xl">
              {svc.headline}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {svc.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[#ff6400]/30 bg-[#1e1814] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#ffc288]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/10">
              <img
                src={SERVICE_IMAGES[svc.id] ?? "/images/service-01.jpg"}
                alt={svc.category}
                className="h-64 w-full object-cover md:h-80"
              />
            </div>
          </div>
        ),
      }}
    />
  ));

  return <Carousel items={cards} />;
}
