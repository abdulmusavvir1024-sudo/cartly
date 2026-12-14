
import {
  Shirt,
  Laptop,
  Watch,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

import Link from "next/link";

const categories = [
  {
    name: "Fashion",
    description: "Discover your style",
    icon: Shirt,
    gradient: "from-pink-500 to-rose-400",
    bg: "bg-pink-50",
    iconColor: "text-pink-600",
  },
  {
    name: "Electronics",
    description: "Upgrade your tech",
    icon: Laptop,
    gradient: "from-blue-500 to-cyan-400",
    bg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    name: "Accessories",
    description: "Complete your look",
    icon: Watch,
    gradient: "from-amber-500 to-orange-400",
    bg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    name: "Lifestyle",
    description: "Make life better",
    icon: ShoppingBag,
    gradient: "from-violet-500 to-purple-400",
    bg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
];

const Categories = () => {
  return (
    <section className="bg-gray-50/70 py-20">
      <div className="max-w-7xl mx-auto px-6">

        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Explore Collections
            </span>

            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-3">
              Shop By Category
            </h2>

            <p className="text-gray-500 mt-3 text-base">
              Find everything you love, all in one place.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-indigo-600 font-semibold hover:text-indigo-800 transition"
          >
            View All Categories
            <ArrowUpRight size={19} />
          </Link>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                href={`/products?category=${category.name.toLowerCase()}`}
                key={category.name}
                className="group relative overflow-hidden rounded-3xl bg-white border border-gray-100 p-6 md:p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              >
                {/* Decorative Background */}
                <div
                  className={`absolute -right-10 -top-10 w-36 h-36 rounded-full ${category.bg} opacity-70 group-hover:scale-150 transition-transform duration-500`}
                />

                <div className="relative z-10">
                  {/* Icon */}
                  <div
                    className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br ${category.gradient} flex items-center justify-center shadow-lg group-hover:rotate-6 group-hover:scale-110 transition-all duration-300`}
                  >
                    <Icon size={34} className="text-white" strokeWidth={1.8} />
                  </div>

                  {/* Content */}
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mt-7 group-hover:text-indigo-600 transition-colors">
                    {category.name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    {category.description}
                  </p>

                  {/* Explore Link */}
                  <div className="flex items-center gap-2 mt-6 text-sm font-semibold text-indigo-600">
                    Explore
                    <ArrowUpRight
                      size={17}
                      className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default Categories;
