
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50 to-violet-100">

      {/* Background Decorations */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-violet-200/40 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">

        <div className="grid lg:grid-cols-2 gap-14 items-center">

          {/* Left Content */}
          <div className="max-w-xl">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white border border-indigo-100 shadow-sm rounded-full px-4 py-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-indigo-700">
                Discover the New Collection 2026
              </span>
            </div>

            {/* Heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 leading-[1.1] mt-8">
              Shop Smarter.
              <br />
              Live <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Better.</span>
            </h1>

            {/* Description */}
            <p className="text-gray-600 text-lg leading-relaxed mt-7 max-w-lg">
              Discover products you'll love. From the latest fashion to
              everyday essentials, experience a better way to shop with Cartly.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center gap-4 mt-9">

              <Link
                href="/products"
                className="group inline-flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition duration-300"
              >
                Explore Products
                <ArrowRight size={20} className="group-hover:translate-x-1 transition" />
              </Link>

              <Link
                href="/categories"
                className="inline-flex items-center gap-2 bg-white text-slate-800 px-7 py-4 rounded-xl font-semibold border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 transition"
              >
                Browse Categories
                <ArrowUpRight size={19} />
              </Link>

            </div>

            {/* Customer Rating */}
            <div className="flex items-center gap-4 mt-10">

              <div className="flex -space-x-3">
                {[
                  "photo-1500648767791-00dcc994a43e",
                  "photo-1534528741775-53994a69daeb",
                  "photo-1506794778202-cad84cf45f1d",
                  "photo-1531123897727-8f129e1688ce",
                ].map((photo) => (
                  <Image
                    key={photo}
                    src={`https://images.unsplash.com/${photo}?w=80`}
                    alt="Cartly customer"
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full border-2 border-white object-cover"
                  />
                ))}
              </div>

              <div>
                <div className="flex items-center gap-1 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} fill="currentColor" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Loved by <span className="font-bold text-slate-900">10,000+</span> shoppers
                </p>
              </div>

            </div>
          </div>

          {/* Right Image */}
          <div className="relative">

            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-indigo-200/60 border-8 border-white">

              <Image
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
                alt="Modern Cartly shopping collection"
                width={1000}
                height={800}
                priority
                className="w-full h-[420px] sm:h-[500px] object-cover hover:scale-105 transition duration-700"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

            </div>

            {/* Floating Discount Card */}
            <div className="absolute -left-5 sm:-left-10 top-16 bg-white rounded-2xl shadow-xl p-5 border border-gray-100">

              <p className="text-sm text-gray-500 font-medium">
                Special Offer
              </p>

              <h3 className="text-3xl font-black text-indigo-600 mt-1">
                30% OFF
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                On selected products
              </p>

            </div>

            {/* Floating Delivery Card */}
            <div className="absolute -right-3 sm:-right-6 bottom-10 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 border border-gray-100">

              <div className="bg-green-100 text-green-600 p-3 rounded-xl">
                <Truck size={25} />
              </div>

              <div>
                <h4 className="font-bold text-gray-900 text-sm">
                  Fast Delivery
                </h4>
                <p className="text-xs text-gray-500">
                  To your doorstep
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* Bottom Benefits */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-24 pt-10 border-t border-indigo-200/60">

          <div className="flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl shadow-sm text-indigo-600">
              <Truck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Free Shipping</h3>
              <p className="text-sm text-gray-500">On orders above ₹999</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl shadow-sm text-indigo-600">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Secure Payments</h3>
              <p className="text-sm text-gray-500">100% secure checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl shadow-sm text-indigo-600">
              <RotateCcw size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Easy Returns</h3>
              <p className="text-sm text-gray-500">Hassle-free returns</p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default Hero;
