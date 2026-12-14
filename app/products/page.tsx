
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  Search,
  Heart,
  ShoppingCart,
  Star,
  SlidersHorizontal,
  Check,
  Package,
  AlertTriangle,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import { useProducts } from "@/context/useProducts";
import { useShop } from "@/context/ShopContext";

const LOW_STOCK_LIMIT = 5;

const categories = [
  "All",
  "Fashion",
  "Electronics",
  "Accessories",
  "Lifestyle",
];

function ProductsContent() {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const { productList, hydrated } = useProducts();

  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [added, setAdded] = useState<number[]>([]);

  // Read search and category from URL
  useEffect(() => {
    const searchQuery = searchParams.get("search") || "";
    const categoryQuery = searchParams.get("category") || "";

    setSearch(searchQuery);

    if (categories.includes(categoryQuery)) {
      setCategory(categoryQuery);
    } else {
      setCategory("All");
    }
  }, [searchParams]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    let result = productList.filter((product) => {
      const productName = product.name?.toLowerCase() || "";
      const productCategory = product.category?.toLowerCase() || "";
      const productDescription =
        product.description?.toLowerCase() || "";

      const matchesSearch =
        !searchTerm ||
        productName.includes(searchTerm) ||
        productCategory.includes(searchTerm) ||
        productDescription.includes(searchTerm);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "price-low") {
      result = [...result].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    } else if (sort === "price-high") {
      result = [...result].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    } else if (sort === "rating") {
      result = [...result].sort(
        (a, b) => Number(b.rating) - Number(a.rating)
      );
    }

    return result;
  }, [productList, search, category, sort]);

  // Add product to cart
  const handleAddToCart = (id: number) => {
    const selectedProduct = productList.find(
      (product) => product.id === id
    );

    if (!selectedProduct || Number(selectedProduct.stock) <= 0) {
      return;
    }

    addToCart(id);

    setAdded((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );

    window.setTimeout(() => {
      setAdded((previous) =>
        previous.filter((item) => item !== id)
      );
    }, 1200);
  };

  // Clear search and category filters
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("featured");
  };

  // Loading screen
  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 font-medium text-gray-600">
            Loading products...
          </p>
        </div>
      </div>
    );
  }

  // Inventory statistics
  const totalProducts = productList.length;

  const availableProducts = productList.filter(
    (product) => Number(product.stock) > 0
  ).length;

  const lowStockProducts = productList.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= LOW_STOCK_LIMIT
  ).length;

  const outOfStockProducts = productList.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50">

        {/* Page Heading */}
        <section className="bg-gradient-to-r from-indigo-700 to-violet-600 py-16 text-white">
          <div className="mx-auto max-w-7xl px-6">
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-200">
              Discover your favorites
            </p>

            <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
              Explore Products
            </h1>

            <p className="mt-4 max-w-xl text-indigo-100">
              Find quality products, discover new collections and shop
              your favorite styles at Cartly.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12">

          {/* Inventory Summary */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {/* Total Products */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Total Products
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold text-gray-900">
                    {totalProducts}
                  </h3>
                </div>

                <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                  <Package size={23} />
                </div>
              </div>
            </div>

            {/* Available Products */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Available Products
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold text-green-600">
                    {availableProducts}
                  </h3>
                </div>

                <div className="rounded-xl bg-green-100 p-3 text-green-600">
                  <Check size={23} />
                </div>
              </div>
            </div>

            {/* Low Stock */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Low Stock
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold text-amber-600">
                    {lowStockProducts}
                  </h3>
                </div>

                <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
                  <AlertTriangle size={23} />
                </div>
              </div>
            </div>

            {/* Out of Stock */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Out of Stock
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold text-red-600">
                    {outOfStockProducts}
                  </h3>
                </div>

                <div className="rounded-xl bg-red-100 p-3 text-red-600">
                  <Package size={23} />
                </div>
              </div>
            </div>
          </div>

          {/* Search and Sorting */}
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row">

            {/* Product Search */}
            <div className="relative max-w-xl flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />

              <input
                type="search"
                placeholder="Search your favorite products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-3">
              <SlidersHorizontal size={20} className="text-gray-500" />

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-gray-700 outline-none focus:border-indigo-400"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-8 flex gap-3 overflow-x-auto pb-4">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold transition ${
                  category === item
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-indigo-400 hover:text-indigo-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Results Heading */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {category === "All" ? "All Products" : category}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {filteredProducts.length} products found
              </p>
            </div>

            {(search || category !== "All") && (
              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {filteredProducts.map((product) => {
                const isWishlisted = wishlist.includes(product.id);
                const isAdded = added.includes(product.id);

                const stock = Number(product.stock) || 0;
                const price = Number(product.price) || 0;
                const oldPrice = Number(product.oldPrice) || 0;

                const isOutOfStock = stock <= 0;

                const isLowStock =
                  stock > 0 && stock <= LOW_STOCK_LIMIT;

                const discount =
                  oldPrice > 0 && oldPrice > price
                    ? Math.round(
                        ((oldPrice - price) / oldPrice) * 100
                      )
                    : 0;

                return (
                  <div
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl"
                  >
                    {/* Product Image */}
                    <div className="relative h-64 overflow-hidden bg-gray-100">
                      <Link href={`/product/${product.id}`}>
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className={`object-cover transition-transform duration-500 group-hover:scale-110 ${
                            isOutOfStock ? "opacity-60" : ""
                          }`}
                        />
                      </Link>

                      {/* Discount Badge */}
                      {discount > 0 && (
                        <span className="absolute left-4 top-4 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white">
                          {discount}% OFF
                        </span>
                      )}

                      {/* Wishlist Button */}
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Toggle wishlist"
                        className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition ${
                          isWishlisted
                            ? "bg-red-500 text-white"
                            : "bg-white text-gray-600 hover:text-red-500"
                        }`}
                      >
                        <Heart
                          size={19}
                          fill={isWishlisted ? "currentColor" : "none"}
                        />
                      </button>

                      {/* Out of Stock Overlay */}
                      {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <span className="rounded-full bg-white px-5 py-2 font-bold text-red-600 shadow-lg">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="p-5">

                      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                        {product.category}
                      </p>

                      <Link href={`/product/${product.id}`}>
                        <h3 className="mt-2 font-bold text-gray-900 transition hover:text-indigo-600">
                          {product.name}
                        </h3>
                      </Link>

                      {/* Rating */}
                      <div className="mt-3 flex items-center gap-1">
                        <Star
                          size={15}
                          className="fill-amber-400 text-amber-400"
                        />

                        <span className="text-sm font-semibold text-gray-700">
                          {product.rating}
                        </span>

                        <span className="text-xs text-gray-400">
                          ({product.reviews} reviews)
                        </span>
                      </div>

                      {/* Price */}
                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-xl font-extrabold text-gray-900">
                          ₹{price.toLocaleString("en-IN")}
                        </span>

                        {oldPrice > price && (
                          <span className="text-sm text-gray-400 line-through">
                            ₹{oldPrice.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      {/* Stock Status */}
                      <div className="mt-3">
                        {isOutOfStock ? (
                          <p className="flex items-center gap-2 text-xs font-semibold text-red-600">
                            <Package size={15} />
                            Currently unavailable
                          </p>
                        ) : isLowStock ? (
                          <p className="flex items-center gap-2 text-xs font-semibold text-amber-600">
                            <AlertTriangle size={15} />
                            Only {stock} left! Order soon
                          </p>
                        ) : (
                          <p className="flex items-center gap-2 text-xs font-medium text-green-600">
                            <Check size={15} />
                            {stock} items in stock
                          </p>
                        )}
                      </div>

                      {/* Add to Cart */}
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        disabled={isOutOfStock || isAdded}
                        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
                          isAdded
                            ? "bg-green-100 text-green-700"
                            : isOutOfStock
                              ? "cursor-not-allowed bg-gray-200 text-gray-500"
                              : "bg-indigo-600 text-white hover:bg-indigo-700"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check size={18} />
                            Added to Cart
                          </>
                        ) : isOutOfStock ? (
                          <>
                            <Package size={18} />
                            Out of Stock
                          </>
                        ) : (
                          <>
                            <ShoppingCart size={18} />
                            Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* No Products Found */
            <div className="rounded-2xl bg-white p-12 text-center">
              <Search size={40} className="mx-auto text-gray-300" />

              <h3 className="mt-4 text-xl font-bold text-gray-800">
                No products found
              </h3>

              <p className="mt-2 text-gray-500">
                {search
                  ? `No products match "${search}". Try another search.`
                  : "Try another search or category."}
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

// Main page with Suspense for useSearchParams
export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            <p className="mt-4 font-medium text-gray-600">
              Loading products...
            </p>
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
