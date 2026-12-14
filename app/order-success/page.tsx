
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import {
  CheckCircle,
  Package,
  ShoppingBag,
  MapPin,
  Truck,
} from "lucide-react";

interface OrderItem {
  productId: number;
  productName?: string;
  productImage?: string;
  unitPrice?: number;
  quantity: number;
  itemTotal?: number;
}

interface Customer {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface Order {
  id: string;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  status: string;
  date: string;
}

const formatPrice = (value: unknown) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "₹0";
  }

  return `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

export default function OrderSuccessPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedOrder = localStorage.getItem("cartly-last-order");

      if (!savedOrder) {
        setOrder(null);
        return;
      }

      const parsed: unknown = JSON.parse(savedOrder);

      if (
        parsed &&
        typeof parsed === "object" &&
        "id" in parsed &&
        "items" in parsed &&
        Array.isArray(parsed.items)
      ) {
        setOrder(parsed as Order);
      }
    } catch (error) {
      console.error("Unable to load order:", error);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex min-h-[60vh] items-center justify-center bg-gray-50">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        </main>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Header />
        <main className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-5">
          <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-sm">
            <Package size={50} className="mx-auto text-gray-300" />

            <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
              No Order Found
            </h1>

            <p className="mt-2 text-gray-500">
              We could not find your recent order details.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700"
            >
              <ShoppingBag size={18} />
              Continue Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const items = Array.isArray(order.items) ? order.items : [];

  const subtotal = Number(order.subtotal) || 0;
  const shipping = Number(order.shipping) || 0;
  const total = Number(order.total) || subtotal + shipping;

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50 px-5 py-12">
        <div className="mx-auto max-w-4xl">

          {/* Success Message */}
          <div className="mb-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
              <CheckCircle size={48} className="text-green-600" />
            </div>

            <h1 className="mt-5 text-3xl font-extrabold text-gray-900">
              Order Placed Successfully!
            </h1>

            <p className="mt-3 text-gray-500">
              Thank you for shopping with Cartly. Your order has been confirmed.
            </p>

            <div className="mt-6 inline-block rounded-xl bg-indigo-50 px-6 py-3">
              <p className="text-xs font-semibold text-indigo-500">
                ORDER ID
              </p>
              <p className="mt-1 font-extrabold text-indigo-700">
                {order.id}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-extrabold text-gray-900">
              Ordered Products ({items.length})
            </h2>

            <div className="space-y-5">
              {items.map((item, index) => {
                const quantity = Math.max(
                  0,
                  Number(item.quantity) || 0
                );

                const unitPrice = Number(item.unitPrice) || 0;

                const itemTotal =
                  Number.isFinite(Number(item.itemTotal)) &&
                  item.itemTotal !== undefined
                    ? Number(item.itemTotal)
                    : unitPrice * quantity;

                return (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center"
                  >
                    {/* Product Image */}
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      {item.productImage ? (
                        <img
                          src={item.productImage}
                          alt={item.productName || "Product"}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                          <Package size={32} />
                        </div>
                      )}
                    </div>

                    {/* Product Information */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-900">
                        {item.productName || `Product #${item.productId}`}
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        Product ID: {item.productId}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Price: {formatPrice(unitPrice)}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Quantity: {quantity}
                      </p>
                    </div>

                    {/* Item Total */}
                    <div className="sm:text-right">
                      <p className="text-xs font-semibold text-gray-400">
                        ITEM TOTAL
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-indigo-600">
                        {formatPrice(itemTotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Price Summary */}
          <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-extrabold text-gray-900">
              Payment Summary
            </h2>

            <div className="space-y-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-green-600">
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>

              <div className="flex justify-between border-t border-gray-100 pt-4">
                <span className="text-lg font-bold text-gray-900">
                  Grand Total
                </span>
                <span className="text-2xl font-extrabold text-indigo-600">
                  {formatPrice(total)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Payment Method</span>
                <span className="font-semibold text-gray-800">
                  {order.paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : "Online Payment (Demo)"}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Order Status</span>
                <span className="font-bold text-green-600">
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-extrabold text-gray-900">
              <MapPin className="text-indigo-600" size={22} />
              Delivery Address
            </h2>

            <p className="font-bold text-gray-900">
              {order.customer?.name || "Customer"}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {order.customer?.phone || ""}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {order.customer?.email || ""}
            </p>

            <p className="mt-3 text-sm text-gray-600">
              {[
                order.customer?.address,
                order.customer?.city,
                order.customer?.state,
                order.customer?.pincode,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/orders"
              className="flex items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-6 py-4 font-bold text-indigo-600 hover:bg-indigo-50"
            >
              <Truck size={19} />
              View My Orders
            </Link>

            <Link
              href="/products"
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white hover:bg-indigo-700"
            >
              <ShoppingBag size={19} />
              Continue Shopping
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}
