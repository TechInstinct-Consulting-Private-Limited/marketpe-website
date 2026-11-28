
"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { categories } from "@/config/categories";

export default function CategoryNavigation() {
  const [activeCategory, setActiveCategory] =
    useState("all");

  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const scrollCategories = (
    direction: "left" | "right"
  ) => {
    scrollRef.current?.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="Explore MarketPe categories"
      className="w-full"
    >
      {/* Section Heading */}

      <div className="mb-4 flex items-center justify-between">

        <h2 className="text-lg font-bold text-[#081C2C] sm:text-xl">
          Explore MarketPe
        </h2>

        {/* Scroll Navigation */}

        <div className="flex items-center gap-2 xl:hidden">

          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => scrollCategories("left")}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#00BF83] hover:text-[#00865D]"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => scrollCategories("right")}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#00BF83] hover:text-[#00865D]"
          >
            <ChevronRight size={18} />
          </button>

        </div>
      </div>

      {/* Category Cards */}

      <div
        ref={scrollRef}
        className="marketpe-category-scroll flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pt-1 sm:gap-4 xl:grid xl:grid-cols-8 xl:overflow-visible"
      >
        {categories.map((category) => {
          const Icon = category.icon;

          const isActive =
            activeCategory === category.id;

          return (
            <motion.a
              key={category.id}
              href={category.href}
              aria-current={
                isActive ? "location" : undefined
              }
              onClick={() =>
                setActiveCategory(category.id)
              }
              whileHover={
                reduceMotion ? undefined : { y: -3 }
              }
              whileTap={
                reduceMotion ? undefined : { scale: 0.97 }
              }
              transition={{ duration: 0.18 }}
              className={`
                group
                flex
                min-h-[120px]
                min-w-[110px]
                shrink-0
                snap-start
                flex-col
                items-center
                justify-center
                gap-3
                rounded-xl
                border
                px-3
                py-4
                transition-colors
                sm:min-w-[135px]
                xl:min-w-0
                ${
                  isActive
                    ? "border-[#00BF83] bg-[#ECFDF5]"
                    : "border-slate-200 bg-white hover:border-[#00BF83]/60"
                }
              `}
            >
              {/* Category Icon */}

              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none sm:h-14 sm:w-14"
                style={{
                  backgroundColor: category.background,
                  color: category.color,
                }}
              >
                <Icon
                  size={27}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              {/* Category Name */}

              <span
                className={`
                  whitespace-nowrap
                  text-xs
                  font-semibold
                  sm:text-sm
                  ${
                    isActive
                      ? "text-[#00865D]"
                      : "text-[#081C2C]"
                  }
                `}
              >
                {category.name}
              </span>

            </motion.a>
          );
        })}
      </div>
    </section>
  );
}
