
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Tag,
  Gift,
} from "lucide-react";

const slides = [
  {
    id: 1,
    badge: "LIMITED TIME OFFER",
    title: "Get 30% Off Your First Order",
    description:
      "Discover amazing products at unbeatable prices. Start shopping today!",
    button: "Explore Products",
    icon: Sparkles,
    discount: "30% OFF",
    bg: "from-indigo-600 via-indigo-700 to-violet-800",
  },
  {
    id: 2,
    badge: "WEEKEND SPECIAL",
    title: "Upgrade Your Style With Exclusive Deals",
    description:
      "Find your favorite fashion and lifestyle products at special prices.",
    button: "Shop Fashion",
    icon: Tag,
    discount: "UP TO 50%",
    bg: "from-violet-600 via-purple-700 to-fuchsia-800",
  },
  {
    id: 3,
    badge: "SPECIAL SHOPPING REWARD",
    title: "Amazing Deals Just For You",
    description:
      "Enjoy exciting offers and discover something special with every visit.",
    button: "Shop Now",
    icon: Gift,
    discount: "HOT DEALS",
    bg: "from-blue-600 via-indigo-700 to-cyan-800",
  },
];

const PromoBanner = () => {
  const [current, setCurrent] = useState(0);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const slide = slides[current];
  const Icon = slide.icon;

  return (
    <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16">

      {/* Section Heading */}
      <div className="flex justify-between items-end mb-8">

        <div>
          <span className="text-indigo-600 font-bold text-sm uppercase tracking-widest">
            Cartly Exclusive
          </span>

          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2">
            Offers & Promotions
          </h2>

          <p className="text-gray-500 mt-2">
            Special deals you don't want to miss.
          </p>
        </div>

        {/* Navigation */}
        <div className="hidden sm:flex gap-3">

          <button
            onClick={prevSlide}
            aria-label="Previous offer"
            className="w-11 h-11 rounded-full border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition"
          >
            <ArrowLeft size={19} />
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next offer"
            className="w-11 h-11 rounded-full border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition"
          >
            <ArrowRight size={19} />
          </button>

        </div>

      </div>

      {/* Carousel */}
      <div className="relative overflow-hidden rounded-[2rem] shadow-xl">

        <div
          className={`relative bg-gradient-to-r ${slide.bg} min-h-[350px] md:min-h-[390px] px-8 py-12 md:px-16 md:py-16 flex flex-col md:flex-row items-center justify-between gap-10 text-white transition-colors duration-500`}
        >

          {/* Background Decoration */}
          <div className="absolute -right-20 -top-32 w-96 h-96 rounded-full border-[50px] border-white/10" />

          <div className="absolute right-40 -bottom-40 w-72 h-72 rounded-full bg-white/5 blur-2xl" />

          {/* Content */}
          <div className="relative z-10 max-w-2xl">

            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full">
              <Sparkles size={15} />
              <span className="text-xs md:text-sm font-bold tracking-widest">
                {slide.badge}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mt-7 leading-tight">
              {slide.title}
            </h2>

            <p className="text-white/80 text-base md:text-lg mt-5 max-w-xl leading-relaxed">
              {slide.description}
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-3 mt-8 bg-white text-indigo-700 px-7 py-4 rounded-xl font-bold hover:bg-indigo-50 hover:-translate-y-1 transition duration-300 shadow-lg"
            >
              {slide.button}
              <ArrowRight size={19} />
            </Link>

          </div>

          {/* Offer Card */}
          <div className="relative z-10 shrink-0">

            <div className="w-48 h-48 md:w-56 md:h-56 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center shadow-2xl">

              <div className="bg-white/15 p-3 rounded-2xl mb-3">
                <Icon size={30} />
              </div>

              <p className="text-white/70 text-xs font-semibold tracking-widest">
                CARTLY DEAL
              </p>

              <h3 className="text-3xl md:text-4xl font-black mt-2 text-center">
                {slide.discount}
              </h3>

            </div>

          </div>

          {/* Mobile Arrows */}
          <div className="absolute bottom-5 right-5 flex sm:hidden gap-2 z-20">

            <button
              onClick={prevSlide}
              aria-label="Previous offer"
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/40"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              onClick={nextSlide}
              aria-label="Next offer"
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/40"
            >
              <ArrowRight size={18} />
            </button>

          </div>

        </div>

      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3 mt-7">

        {slides.map((item, index) => (
          <button
            key={item.id}
            onClick={() => setCurrent(index)}
            aria-label={`Go to offer ${index + 1}`}
            aria-current={current === index ? "true" : undefined}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              current === index
                ? "w-10 bg-indigo-600"
                : "w-2.5 bg-gray-300 hover:bg-indigo-400"
            }`}
          />
        ))}

      </div>

      {/* Slide Counter */}
      <p className="text-center text-xs text-gray-400 mt-3">
        0{current + 1} / 0{slides.length}
      </p>

    </section>
  );
};

export default PromoBanner;
