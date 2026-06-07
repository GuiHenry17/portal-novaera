"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Newspaper,
  Star,
} from "lucide-react";

type FeaturedNews = {
  id: string;
  title: string;
  subtitle: string | null;
  summary: string | null;
  slug: string;
  category: string;
  cover_image: string | null;
  published_at: string | null;
  created_at: string;
};

export function FeaturedNewsCarousel({ items }: { items: FeaturedNews[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;

    const interval = setInterval(() => {
      setIndex((current) => (current === items.length - 1 ? 0 : current + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [items.length]);

  if (!items.length) return null;

  function previous() {
    setIndex((current) => (current === 0 ? items.length - 1 : current - 1));
  }

  function next() {
    setIndex((current) => (current === items.length - 1 ? 0 : current + 1));
  }

  return (
    <section className="relative mb-10 overflow-hidden border border-stone-300 bg-white shadow-sm">
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{
          transform: `translateX(-${index * 100}%)`,
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="grid min-w-full lg:grid-cols-[1.15fr_0.85fr]"
          >
            <div className="relative h-[360px] bg-stone-300 lg:h-[460px]">
              {item.cover_image ? (
                <img
                  src={item.cover_image}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#d8d0bd]">
                  <Newspaper className="h-16 w-16 text-[#3f4f24]" />
                </div>
              )}

              <div className="absolute left-4 top-4 inline-flex items-center gap-2 bg-[#f4ecd0] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#7a5f11]">
                <Star className="h-3.5 w-3.5" />
                Destaque
              </div>
            </div>

            <div className="flex min-h-[360px] flex-col justify-center p-6 md:p-8 lg:min-h-[460px]">
              <span className="mb-4 inline-block w-fit border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                {item.category}
              </span>

              <h3 className="text-3xl font-black uppercase leading-tight md:text-4xl">
                {item.title}
              </h3>

              {item.subtitle && (
                <p className="mt-4 text-base font-semibold leading-7 text-stone-700">
                  {item.subtitle}
                </p>
              )}

              <p className="mt-4 line-clamp-3 text-sm leading-7 text-stone-600">
                {item.summary || "Matéria oficial disponível para leitura."}
              </p>

              <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-stone-500">
                <CalendarDays className="h-4 w-4" />
                {new Date(item.published_at || item.created_at).toLocaleDateString(
                  "pt-BR"
                )}
              </div>

              <div className="mt-7 border-t border-stone-200 pt-5">
                <Link
                  href={`/jornal/${item.slug}`}
                  className="inline-flex items-center gap-2 bg-[#3f4f24] px-5 py-3 text-sm font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#526534]"
                >
                  Ler matéria
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={previous}
            className="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-stone-300 bg-white/90 text-[#3f4f24] shadow-sm backdrop-blur transition hover:bg-[#eef0e7]"
            aria-label="Destaque anterior"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={next}
            className="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-stone-300 bg-white/90 text-[#3f4f24] shadow-sm backdrop-blur transition hover:bg-[#eef0e7]"
            aria-label="Próximo destaque"
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full bg-white/85 px-3 py-2 shadow-sm backdrop-blur">
            {items.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  itemIndex === index
                    ? "w-8 bg-[#3f4f24]"
                    : "w-2.5 bg-stone-400 hover:bg-[#526534]"
                }`}
                aria-label={`Ir para destaque ${itemIndex + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}