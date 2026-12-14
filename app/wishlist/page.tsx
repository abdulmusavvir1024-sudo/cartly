
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { products } from "@/data/products";
import { useShop } from "@/context/ShopContext";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Star,
} from "lucide-react";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useShop();
  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  const wishlistProducts = products.filter((product) =>
    wishlist.includes(product.id)
  );

  const formatPrice = (price: number) =>
    `₹${price.toLocaleString("en-IN")}`;

  const handleAddToCart = (productId: number) => {
    addToCart(productId);
    setAddedProduct(productId);

    setTimeout(() => {
      setAddedProduct(null);
    }, 1500);
  };

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50">

        {/* Heading */}
        <section className="bg-gradient-to-r from-indigo-700 to-violet-600 py-12 text-white">
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest">
              Your Favorites
            </p>

            <h1 className="text-4xl md:text-5xl font-extrabold mt-3">
              My Wishlist
            </h1>

            <p className="text-indigo-100 mt-3">
              Keep your favorite products in one place.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-12">

          {/* Wishlist Count */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Saved Products
              </h2>

              <p className="text-gray-500 mt-1">
                {wishlistProducts.length} product(s) saved
              </p>
            </div>

            <div className="bg-pink-50 text-pink-600 p-4 rounded-xl">
              <Heart size={26} />
            </div>
          </div>

          {wishlistProducts.length === 0 ? (

            /* Empty Wishlist */
            <div className="bg-white rounded-3xl shadow-sm p-12 text-center">

              <div className="w-24 h-24 mx-auto bg-pink-50 rounded-full flex items-center justify-center">
                <Heart size={42} className="text-pink-500" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mt-6">
                Your Wishlist is Empty
              </h2>

              <p className="text-gray-500 mt-3">
                Save products you love and find them here later.
              </p>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 mt-7 bg-indigo-600 text-white px-7 py-4 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                Explore Products
                <ArrowRight size={19} />
              </Link>

            </div>

          ) : (

            /* Wishlist Products */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

              {wishlistProducts.map((product) => (

                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition duration-300 group"
                >

                  {/* Product Image */}
                  <div className="relative h-64 bg-gray-100 overflow-hidden">

                    <Link href={`/product/${product.id}`}>
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover group-hover:scale-105 transition duration-500"
                      />
                    </Link>

                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-4 right-4 bg-white rounded-full p-3 text-pink-600 shadow-md hover:bg-pink-50 transition"
                      aria-label={`Remove ${product.name} from wishlist`}
                    >
                      <Heart size={20} fill="currentColor" />
                    </button>

                    {product.oldPrice > product.price && (
                      <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-2 rounded-full">
                        {Math.round(
                          ((product.oldPrice - product.price) /
                            product.oldPrice) *
                            100
                        )}
                        % OFF
                      </span>
                    )}

                  </div>

                  {/* Product Information */}
                  <div className="p-5">

                    <p className="text-xs uppercase tracking-wider font-semibold text-indigo-600">
                      {product.category}
                    </p>

                    <Link href={`/product/${product.id}`}>
                      <h3 className="font-bold text-gray-900 text-lg mt-2 hover:text-indigo-600 transition">
                        {product.name}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-1 mt-3">
                      <Star
                        size={16}
                        fill="#FBBF24"
                        className="text-amber-400"
                      />

                      <span className="text-sm font-semibold text-gray-700">
                        {product.rating}
                      </span>

                      <span className="text-xs text-gray-400">
                        ({product.reviews} reviews)
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-4">
                      <span className="text-xl font-extrabold text-gray-900">
                        {formatPrice(product.price)}
                      </span>

                      <span className="text-sm text-gray-400 line-through">
                        {formatPrice(product.oldPrice)}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                      {product.stock > 0
                        ? `${product.stock} available in stock`
                        : "Out of stock"}
                    </p>

                    {/* Add to Cart */}
                    <button
                      onClick={() => handleAddToCart(product.id)}
                      disabled={product.stock <= 0}
                      className="w-full mt-5 flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart size={18} />

                      {addedProduct === product.id
                        ? "Added to Cart!"
                        : product.stock <= 0
                        ? "Out of Stock"
                        : "Add to Cart"}
                    </button>

                    {/* Remove */}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="w-full mt-3 flex items-center justify-center gap-2 text-gray-500 hover:text-red-500 py-2 text-sm font-semibold transition"
                    >
                      <Trash2 size={16} />
                      Remove from Wishlist
                    </button>

                  </div>
                </div>

              ))}

            </div>
          )}

          {wishlistProducts.length > 0 && (
            <div className="mt-10 text-center">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-indigo-600 font-semibold hover:text-indigo-800"
              >
                <ShoppingBag size={19} />
                Continue Shopping
              </Link>
            </div>
          )}

        </section>
      </main>

      <Footer />
    </>
  );
}
