
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  ArrowLeft,
  Check,
  Package,
  AlertTriangle,
} from "lucide-react";

import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { useProducts } from "@/context/useProducts";
import { useShop } from "@/context/ShopContext";

const LOW_STOCK_LIMIT = 5;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = Number(params.id);

  const { productList, hydrated } = useProducts();

  const { addToCart, wishlist, toggleWishlist } = useShop();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Wait until localStorage products are loaded
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-gray-600 font-medium">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  // Find product
  const product = productList.find(
    (item) => item.id === id
  );

  if (!product) {
    return (
      <>
        <Header />

        <main className="min-h-[60vh] flex flex-col items-center justify-center px-6">
          <Package size={55} className="text-gray-300" />

          <h1 className="text-3xl font-bold text-gray-900 mt-5">
            Product Not Found
          </h1>

          <p className="text-gray-500 mt-3 text-center">
            Sorry, this product does not exist or may have been removed.
          </p>

          <Link
            href="/products"
            className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
          >
            Back to Products
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  const stock = Number(product.stock) || 0;

  const isOutOfStock = stock <= 0;

  const isLowStock =
    stock > 0 && stock <= LOW_STOCK_LIMIT;

  const isWishlisted = wishlist.includes(product.id);

  const discount =
    product.oldPrice > product.price &&
    product.oldPrice > 0
      ? Math.round(
          ((product.oldPrice - product.price) /
            product.oldPrice) *
            100
        )
      : 0;

  // Use fallback image if the original image fails
  const productImage =
    imageError || !product.image
      ? FALLBACK_IMAGE
      : product.image;

  // Add to cart with stock validation
  const handleAddToCart = () => {
    if (
      isOutOfStock ||
      quantity > stock ||
      quantity < 1
    ) {
      return;
    }

    addToCart(product.id, quantity);

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 1800);
  };

  // Increase quantity
  const increaseQuantity = () => {
    setQuantity((current) =>
      Math.min(stock, current + 1)
    );
  };

  // Decrease quantity
  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(1, current - 1)
    );
  };

  return (
    <>
      <Header />

      <main className="bg-gray-50 min-h-screen">

        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition"
          >
            <ArrowLeft size={18} />
            Back to Products
          </Link>
        </div>

        {/* Product Details */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl p-6 md:p-10 shadow-sm">

            {/* Product Image */}
            <div className="relative">
              <div className="relative h-[350px] md:h-[520px] bg-gray-100 rounded-2xl overflow-hidden">

                <Image
                  key={productImage}
                  src={productImage}
                  alt={product.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  onError={() => {
                    if (!imageError) {
                      setImageError(true);
                    }
                  }}
                  className={`object-cover ${
                    isOutOfStock ? "opacity-60" : ""
                  }`}
                />

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <span className="bg-white text-red-600 font-bold px-6 py-3 rounded-full shadow-lg">
                      Out of Stock
                    </span>
                  </div>
                )}

              </div>

              {/* Discount */}
              {discount > 0 && (
                <span className="absolute top-5 left-5 bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full">
                  {discount}% OFF
                </span>
              )}
            </div>

            {/* Product Information */}
            <div className="flex flex-col justify-center">

              {/* Category */}
              <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest">
                {product.category}
              </p>

              {/* Product Name */}
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-4 leading-tight">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mt-5">
                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      fill={
                        star <= Math.round(product.rating)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>

                <span className="font-semibold text-gray-700">
                  {product.rating}
                </span>

                <span className="text-gray-400 text-sm">
                  ({product.reviews} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex flex-wrap items-center gap-4 mt-7">
                <span className="text-3xl font-extrabold text-gray-900">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>

                {product.oldPrice > product.price && (
                  <span className="text-xl text-gray-400 line-through">
                    ₹{product.oldPrice.toLocaleString("en-IN")}
                  </span>
                )}

                {discount > 0 && (
                  <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    Save {discount}%
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-gray-500 leading-relaxed mt-7">
                {product.description}
              </p>

              {/* Inventory Status */}
              <div className="mt-6 p-4 rounded-xl border">

                {isOutOfStock ? (
                  <div className="flex items-center gap-3 text-red-600">
                    <Package size={22} />

                    <div>
                      <p className="font-bold">
                        Out of Stock
                      </p>

                      <p className="text-sm text-red-500 mt-1">
                        This product is currently unavailable.
                      </p>
                    </div>
                  </div>
                ) : isLowStock ? (
                  <div className="flex items-center gap-3 text-amber-600">
                    <AlertTriangle size={22} />

                    <div>
                      <p className="font-bold">
                        Only {stock} items left!
                      </p>

                      <p className="text-sm text-amber-600 mt-1">
                        Hurry! Order before it sells out.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-green-600">
                    <Check size={22} />

                    <div>
                      <p className="font-bold">
                        In Stock
                      </p>

                      <p className="text-sm text-green-600 mt-1">
                        {stock} items available.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* Quantity Selector */}
              <div className="mt-8">
                <p className="font-semibold text-gray-800 mb-3">
                  Select Quantity
                </p>

                <div className="flex items-center border border-gray-200 rounded-xl w-fit overflow-hidden">

                  <button
                    onClick={decreaseQuantity}
                    disabled={
                      quantity <= 1 || isOutOfStock
                    }
                    className="p-3 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={18} />
                  </button>

                  <span className="w-14 text-center font-bold text-gray-900">
                    {quantity}
                  </span>

                  <button
                    onClick={increaseQuantity}
                    disabled={
                      isOutOfStock || quantity >= stock
                    }
                    className="p-3 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    <Plus size={18} />
                  </button>

                </div>

                {!isOutOfStock && (
                  <p className="text-xs text-gray-400 mt-2">
                    Maximum quantity: {stock}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8">

                <button
                  onClick={handleAddToCart}
                  disabled={
                    isOutOfStock ||
                    quantity > stock ||
                    added
                  }
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold transition ${
                    added
                      ? "bg-green-600 text-white"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                  }`}
                >
                  {added ? (
                    <>
                      <Check size={20} />
                      Added to Cart
                    </>
                  ) : isOutOfStock ? (
                    <>
                      <Package size={20} />
                      Out of Stock
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={20} />
                      Add to Cart
                    </>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl border font-semibold transition ${
                    isWishlisted
                      ? "border-red-200 bg-red-50 text-red-500"
                      : "border-gray-200 text-gray-700 hover:border-red-300 hover:text-red-500"
                  }`}
                >
                  <Heart
                    size={20}
                    fill={
                      isWishlisted
                        ? "currentColor"
                        : "none"
                    }
                  />

                  {isWishlisted
                    ? "Wishlisted"
                    : "Wishlist"}
                </button>

              </div>

              {/* Shopping Cart Link */}
              <button
                onClick={() => router.push("/cart")}
                className="mt-4 text-indigo-600 font-semibold hover:text-indigo-800 transition"
              >
                Go to Shopping Cart →
              </button>

              {/* Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 pt-8 border-t border-gray-100">

                <div className="flex items-center gap-3">
                  <Truck
                    className="text-indigo-600"
                    size={23}
                  />

                  <span className="text-xs font-semibold text-gray-600">
                    Fast Delivery
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck
                    className="text-indigo-600"
                    size={23}
                  />

                  <span className="text-xs font-semibold text-gray-600">
                    Secure Shopping
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <RotateCcw
                    className="text-indigo-600"
                    size={23}
                  />

                  <span className="text-xs font-semibold text-gray-600">
                    Easy Returns
                  </span>
                </div>

              </div>

            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
