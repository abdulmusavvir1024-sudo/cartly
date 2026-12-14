
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Star,
  ShoppingCart,
  Heart,
  ArrowRight,
  Eye,
  Check,
} from "lucide-react";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  discount: string;
  image: string;
}

const products: Product[] = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "Electronics",
    price: 2499,
    oldPrice: 3499,
    rating: 4.8,
    reviews: 124,
    discount: "29% OFF",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  },
  {
    id: 2,
    name: "Classic Luxury Wrist Watch",
    category: "Accessories",
    price: 1899,
    oldPrice: 2499,
    rating: 4.7,
    reviews: 98,
    discount: "24% OFF",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  },
  {
    id: 3,
    name: "Modern Casual Sneakers",
    category: "Footwear",
    price: 2999,
    oldPrice: 3999,
    rating: 4.9,
    reviews: 210,
    discount: "25% OFF",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  },
  {
    id: 4,
    name: "Premium Travel Backpack",
    category: "Lifestyle",
    price: 1499,
    oldPrice: 1999,
    rating: 4.6,
    reviews: 85,
    discount: "25% OFF",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
  },
];

const Products = () => {
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cart, setCart] = useState<number[]>([]);

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const addToCart = (id: number) => {
    setCart((prev) => [...prev, id]);
  };

  return (
    <section className="bg-gray-50/70 py-20">

      <div className="max-w-7xl mx-auto px-5 lg:px-8">

        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-12">

          <div>
            <span className="text-indigo-600 text-sm font-bold uppercase tracking-widest">
              Our Collection
            </span>

            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-3">
              Featured Products<span className="text-indigo-600">.</span>
            </h2>

            <p className="text-gray-500 mt-3">
              Handpicked products you'll love to shop.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:gap-4 transition-all"
          >
            View All Products
            <ArrowRight size={19} />
          </Link>

        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

          {products.map((product) => (

            <div
              key={product.id}
              className="group bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-indigo-100/70 hover:-translate-y-2 transition-all duration-300"
            >

              {/* Product Image */}
              <div className="relative h-64 overflow-hidden bg-gray-100">

                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />

                {/* Discount Badge */}
                <span className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-bold px-3 py-2 rounded-full shadow-md">
                  {product.discount}
                </span>

                {/* Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={
                    wishlist.includes(product.id)
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                  className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition ${
                    wishlist.includes(product.id)
                      ? "bg-red-500 text-white"
                      : "bg-white text-gray-600 hover:bg-red-500 hover:text-white"
                  }`}
                >
                  <Heart
                    size={19}
                    fill={
                      wishlist.includes(product.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>

                {/* Quick View */}
                <Link
                  href={`/products/${product.id}`}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-16 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 bg-white text-gray-900 px-5 py-3 rounded-full text-sm font-bold shadow-lg flex items-center gap-2 transition-all duration-300 whitespace-nowrap"
                >
                  <Eye size={17} />
                  Quick View
                </Link>

              </div>

              {/* Product Details */}
              <div className="p-5">

                <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider">
                  {product.category}
                </p>

                <h3 className="text-base font-bold text-gray-900 mt-2 line-clamp-1">
                  {product.name}
                </h3>

                {/* Rating */}
                <div className="flex items-center gap-2 mt-3">

                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star size={15} fill="currentColor" />
                    <span className="text-sm font-bold text-gray-700">
                      {product.rating}
                    </span>
                  </div>

                  <span className="text-xs text-gray-400">
                    ({product.reviews} reviews)
                  </span>

                </div>

                {/* Price */}
                <div className="flex items-center gap-3 mt-4">

                  <span className="text-xl font-extrabold text-gray-900">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>

                  <span className="text-sm text-gray-400 line-through">
                    ₹{product.oldPrice.toLocaleString("en-IN")}
                  </span>

                </div>

                {/* Add to Cart */}
                <button
                  onClick={() => addToCart(product.id)}
                  className={`w-full mt-5 flex justify-center items-center gap-2 py-3.5 rounded-xl font-bold transition ${
                    cart.includes(product.id)
                      ? "bg-green-600 text-white"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-100"
                  }`}
                >
                  {cart.includes(product.id) ? (
                    <>
                      <Check size={19} />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={19} />
                      Add to Cart
                    </>
                  )}
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>
    </section>
  );
};

export default Products;
