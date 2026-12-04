"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { playClick } from "@/lib/sound";

const SLIDE_MS = 5000;
const SLIDES = [
  { src: "/brand/promotions/custom/1.webp", alt: "KK777 Aviator" },
  { src: "/brand/promotions/custom/2.webp", alt: "KK777 Tiger" },
  { src: "/brand/promotions/custom/3.webp", alt: "KK777 casino promotion" },
  { src: "/brand/promotions/custom/4.webp", alt: "KK777 casino games" },
  { src: "/brand/promotions/custom/5.webp", alt: "KK777 Live Casino" },
];

export function LobbyImageSlider() {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % SLIDES.length),
      SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [index]);

  const goTo = (next: number) => {
    const nextIndex = (next + SLIDES.length) % SLIDES.length;
    if (nextIndex !== index) {
      playClick();
      setIndex(nextIndex);
    }
  };

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const onTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - event.changedTouches[0].clientX;
    if (Math.abs(delta) > 44) goTo(index + (delta > 0 ? 1 : -1));
    touchStartX.current = null;
  };

  return (
    <div className="space-y-2.5">
      <div
        role="region"
        aria-label="Promotions"
        aria-roledescription="carousel"
        className="overflow-hidden rounded-[20px] border border-white/[0.08] bg-bp-bg"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide, slideIndex) => (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${SLIDES.length}`}
              className="relative aspect-[2/1] min-w-full"
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(max-width: 430px) calc(100vw - 32px), 398px"
                priority={slideIndex === 0}
                draggable={false}
                className="object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5">
        {SLIDES.map((slide, slideIndex) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => goTo(slideIndex)}
            aria-label={`Show promotion ${slideIndex + 1}`}
            aria-pressed={slideIndex === index}
            className="flex h-6 min-w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bp-accent"
          >
            <span
              aria-hidden="true"
              className={`rounded-full transition-all duration-300 motion-reduce:transition-none ${
                slideIndex === index
                  ? "h-1.5 w-5 bg-bp-accent"
                  : "h-1.5 w-1.5 bg-white/[0.18]"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
