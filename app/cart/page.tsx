
"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { useProducts } from "@/context/useProducts";
import { useShop } from "@/context/ShopContext";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Tag,
  AlertTriangle,
  Check,
  Package,
} from "lucide-react";

export default function CartPage() {
  const { productList, hydrated } = useProducts();

  const { cart, updateQuantity, removeFromCart } = useShop();

  const formatPrice = (price: number) =>
    `₹${price.toLocaleString("en-IN")}`;

  // Automatically synchronize cart quantities with inventory.
  useEffect(() => {
    if (!hydrated) return;

    cart.forEach((cartItem) => {
      const product = productList.find(
        (item) => item.id === cartItem.productId
      );

      // Keep deleted products visible for manual removal.
      if (!product) return;

      const availableStock = Math.max(
        0,
        Number(product.stock) || 0
      );

      // Reduce quantity if available stock decreases.
      if (
        availableStock > 0 &&
        cartItem.quantity > availableStock
      ) {
        updateQuantity(
          cartItem.productId,
          availableStock
        );
      }
    });
  }, [hydrated, cart, productList, updateQuantity]);

  // Loading screen
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-gray-600 font-medium">
            Loading your cart...
          </p>
        </div>
      </div>
    );
  }

  // Get latest product information
  const cartItems = cart.map((cartItem) => {
    const product = productList.find(
      (item) => item.id === cartItem.productId
    );

    if (!product) {
      return {
        product: null,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        stock: 0,
        unavailable: true,
        insufficientStock: true,
      };
    }

    const stock = Math.max(
      0,
      Number(product.stock) || 0
    );

    return {
      product,
      productId: cartItem.productId,
      quantity: cartItem.quantity,
      stock,
      unavailable: stock <= 0,
      insufficientStock: cartItem.quantity > stock,
    };
  });

  const validItems = cartItems.filter(
    (item) => item.product !== null
  );

  // Detect unavailable or insufficient stock
  const hasStockIssues = cartItems.some(
    (item) => item.unavailable || item.insufficientStock
  );

  // Calculate totals using current product prices
  const subtotal = validItems.reduce((total, item) => {
    if (!item.product) return total;

    return total + item.product.price * item.quantity;
  }, 0);

  const originalTotal = validItems.reduce((total, item) => {
    if (!item.product) return total;

    return total + item.product.oldPrice * item.quantity;
  }, 0);

  const discount = Math.max(
    0,
    originalTotal - subtotal
  );

  const shipping =
    subtotal === 0 || subtotal >= 999 ? 0 : 99;

  const total = subtotal + shipping;

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Remove unavailable product
  const handleRemove = (productId: number) => {
    removeFromCart(productId);
  };

  // Increase quantity only within available stock
  const handleIncrease = (
    productId: number,
    currentQuantity: number,
    stock: number
  ) => {
    if (currentQuantity < stock) {
      updateQuantity(productId, currentQuantity + 1);
    }
  };

  // Decrease quantity
  const handleDecrease = (
    productId: number,
    currentQuantity: number
  ) => {
    if (currentQuantity > 1) {
      updateQuantity(productId, currentQuantity - 1);
    }
  };

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50">

        {/* Page Heading */}
        <section className="bg-gradient-to-r from-indigo-700 to-violet-600 py-12 text-white">
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest">
              Your Shopping Bag
            </p>

            <h1 className="text-4xl md:text-5xl font-extrabold mt-3">
              Shopping Cart
            </h1>

            <p className="text-indigo-100 mt-3">
              Review your items before checking out.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-12">

          {/* Empty Cart */}
          {cart.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-sm p-12 text-center">
              <div className="w-24 h-24 mx-auto rounded-full bg-indigo-50 flex items-center justify-center">
                <ShoppingBag
                  size={42}
                  className="text-indigo-600"
                />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mt-6">
                Your cart is empty!
              </h2>

              <p className="text-gray-500 mt-3">
                Looks like you haven't added anything to your cart yet.
              </p>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 mt-7 bg-indigo-600 text-white px-7 py-4 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                Start Shopping
                <ArrowRight size={19} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Cart Products */}
              <div className="lg:col-span-2 space-y-5">

                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">
                    Cart Items ({cartCount})
                  </h2>

                  <Link
                    href="/products"
                    className="text-indigo-600 text-sm font-semibold hover:text-indigo-800"
                  >
                    Continue Shopping
                  </Link>
                </div>

                {/* Stock Warning */}
                {hasStockIssues && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
                    <AlertTriangle
                      className="text-red-600 shrink-0"
                      size={22}
                    />

                    <div>
                      <p className="font-bold text-red-700">
                        Inventory issue detected
                      </p>

                      <p className="text-sm text-red-600 mt-1">
                        Some products are unavailable or have insufficient stock.
                        Remove unavailable products before checkout.
                        Quantities are automatically adjusted when stock decreases.
                      </p>
                    </div>
                  </div>
                )}

                {/* Cart Items */}
                {cartItems.map((item) => {
                  const product = item.product;

                  // Product deleted from inventory
                  if (!product) {
                    return (
                      <div
                        key={item.productId}
                        className="bg-white rounded-2xl border border-red-200 p-6 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <Package
                              size={28}
                              className="text-red-500"
                            />

                            <div>
                              <h3 className="font-bold text-gray-900">
                                Product Unavailable
                              </h3>

                              <p className="text-sm text-red-500 mt-1">
                                This product is no longer available.
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              handleRemove(item.productId)
                            }
                            className="text-red-500 hover:text-red-700"
                            aria-label="Remove unavailable product"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  const isOutOfStock = item.stock <= 0;

                  const isInsufficient =
                    item.quantity > item.stock;

                  const hasReachedMaximum =
                    item.quantity >= item.stock;

                  return (
                    <div
                      key={product.id}
                      className={`bg-white rounded-2xl border p-4 md:p-6 shadow-sm ${
                        isOutOfStock || isInsufficient
                          ? "border-red-200"
                          : "border-gray-100"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row gap-5">

                        {/* Product Image */}
                        <Link
                          href={`/product/${product.id}`}
                          className="relative w-full sm:w-36 h-40 bg-gray-100 rounded-xl overflow-hidden shrink-0"
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="144px"
                            className={`object-cover ${
                              isOutOfStock ? "opacity-50" : ""
                            }`}
                          />
                        </Link>

                        {/* Product Details */}
                        <div className="flex-1">

                          <div className="flex justify-between gap-3">
                            <div>
                              <p className="text-xs uppercase font-semibold tracking-wider text-indigo-600">
                                {product.category}
                              </p>

                              <Link href={`/product/${product.id}`}>
                                <h3 className="font-bold text-gray-900 text-lg mt-2 hover:text-indigo-600">
                                  {product.name}
                                </h3>
                              </Link>
                            </div>

                            <button
                              onClick={() =>
                                handleRemove(product.id)
                              }
                              className="text-gray-400 hover:text-red-500 transition h-fit"
                              aria-label={`Remove ${product.name} from cart`}
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>

                          {/* Price */}
                          <div className="flex items-center gap-3 mt-3">
                            <span className="font-extrabold text-xl text-gray-900">
                              {formatPrice(product.price)}
                            </span>

                            {product.oldPrice > product.price && (
                              <span className="text-sm text-gray-400 line-through">
                                {formatPrice(product.oldPrice)}
                              </span>
                            )}
                          </div>

                          {/* Stock Status */}
                          <div className="mt-3">
                            {isOutOfStock ? (
                              <p className="text-sm font-semibold text-red-600 flex items-center gap-2">
                                <Package size={16} />
                                Out of Stock
                              </p>
                            ) : isInsufficient ? (
                              <p className="text-sm font-semibold text-red-600 flex items-center gap-2">
                                <AlertTriangle size={16} />
                                Only {item.stock} available. Please reduce quantity.
                              </p>
                            ) : item.stock <= 5 ? (
                              <p className="text-sm font-semibold text-amber-600 flex items-center gap-2">
                                <AlertTriangle size={16} />
                                Only {item.stock} left in stock!
                              </p>
                            ) : (
                              <p className="text-sm font-medium text-green-600 flex items-center gap-2">
                                <Check size={16} />
                                {item.stock} items available
                              </p>
                            )}
                          </div>

                          {/* Quantity and Total */}
                          <div className="flex justify-between items-center mt-5">

                            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">

                              <button
                                onClick={() =>
                                  handleDecrease(
                                    product.id,
                                    item.quantity
                                  )
                                }
                                disabled={item.quantity <= 1}
                                className="p-2 hover:bg-gray-100 disabled:opacity-40"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={16} />
                              </button>

                              <span className="w-10 text-center font-semibold text-gray-800">
                                {item.quantity}
                              </span>

                              <button
                                onClick={() =>
                                  handleIncrease(
                                    product.id,
                                    item.quantity,
                                    item.stock
                                  )
                                }
                                disabled={
                                  hasReachedMaximum ||
                                  isOutOfStock
                                }
                                className="p-2 hover:bg-gray-100 disabled:opacity-40"
                                aria-label="Increase quantity"
                              >
                                <Plus size={16} />
                              </button>
                            </div>

                            <p className="font-bold text-gray-900">
                              {formatPrice(
                                product.price * item.quantity
                              )}
                            </p>
                          </div>

                          {hasReachedMaximum && !isOutOfStock && (
                            <p className="text-xs text-amber-600 mt-2">
                              Maximum available stock reached.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 text-gray-600 hover:text-indigo-600 font-semibold mt-3"
                >
                  <ArrowLeft size={18} />
                  Continue Shopping
                </Link>
              </div>

              {/* Order Summary */}
              <aside className="lg:col-span-1">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">

                  <h2 className="text-xl font-bold text-gray-900">
                    Order Summary
                  </h2>

                  <div className="space-y-4 mt-7">

                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>

                      <span className="font-semibold text-gray-900">
                        {formatPrice(subtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Discount</span>

                      <span className="font-semibold text-green-600">
                        -{formatPrice(discount)}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>

                      <span className="font-semibold text-gray-900">
                        {shipping === 0
                          ? "FREE"
                          : formatPrice(shipping)}
                      </span>
                    </div>

                    <div className="border-t border-gray-100 pt-5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900">
                          Total Amount
                        </span>

                        <span className="text-2xl font-extrabold text-indigo-600">
                          {formatPrice(total)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Free Shipping Message */}
                  <div className="bg-green-50 text-green-700 rounded-xl p-4 mt-6 flex gap-3">
                    <Truck size={22} className="shrink-0" />

                    <p className="text-sm font-medium">
                      {subtotal >= 999
                        ? "Congratulations! You qualify for free shipping."
                        : `Add ${formatPrice(999 - subtotal)} more to get free shipping.`}
                    </p>
                  </div>

                  {/* Checkout Button */}
                  {hasStockIssues ? (
                    <button
                      disabled
                      className="w-full flex items-center justify-center gap-3 bg-gray-300 text-gray-600 py-4 rounded-xl font-bold mt-6 cursor-not-allowed"
                    >
                      <AlertTriangle size={19} />
                      Resolve Stock Issues
                    </button>
                  ) : (
                    <Link
                      href="/checkout"
                      className="w-full flex items-center justify-center gap-3 bg-indigo-600 text-white py-4 rounded-xl font-bold mt-6 hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
                    >
                      Proceed to Checkout
                      <ArrowRight size={19} />
                    </Link>
                  )}

                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-5">
                    <ShieldCheck
                      size={17}
                      className="text-green-600"
                    />
                    Secure checkout experience
                  </div>

                  <div className="flex items-center gap-2 justify-center mt-4 text-xs text-gray-400">
                    <Tag size={15} />
                    Prices shown in Indian Rupees
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
