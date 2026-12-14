
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  CheckCircle2,
  Truck,
  XCircle,
  CalendarDays,
  MapPin,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";

interface Order {
  id: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    productId: number;
    quantity: number;
    productName?: string;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  status:
    | "Confirmed"
    | "Processing"
    | "Shipped"
    | "Delivered"
    | "Cancelled";
  date: string;
}

const trackingSteps = [
  {
    status: "Confirmed",
    title: "Order Confirmed",
    description: "Your order has been successfully placed.",
    icon: CheckCircle2,
  },
  {
    status: "Processing",
    title: "Processing",
    description: "Your order is being prepared.",
    icon: Package,
  },
  {
    status: "Shipped",
    title: "Shipped",
    description: "Your order is on its way.",
    icon: Truck,
  },
  {
    status: "Delivered",
    title: "Delivered",
    description: "Your order has been delivered successfully.",
    icon: CheckCircle2,
  },
];

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const formatPrice = (price: number) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getEstimatedDelivery = (date: string) => {
    const estimatedDate = new Date(date);

    if (Number.isNaN(estimatedDate.getTime())) {
      return "Not available";
    }

    estimatedDate.setDate(estimatedDate.getDate() + 5);

    return formatDate(estimatedDate.toISOString());
  };

  const getCurrentStep = (status: Order["status"]) => {
    if (status === "Cancelled") return -1;

    return trackingSteps.findIndex(
      (step) => step.status === status
    );
  };

  const searchOrder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const searchId = orderId.trim();

    if (!searchId) {
      setOrder(null);
      setSearched(false);
      return;
    }

    try {
      const savedOrders = localStorage.getItem("cartly-orders");
      const orders: Order[] = savedOrders
        ? JSON.parse(savedOrders)
        : [];

      const foundOrder = orders.find(
        (item) =>
          item.id.toLowerCase() === searchId.toLowerCase()
      );

      setOrder(foundOrder || null);
      setSearched(true);
    } catch (error) {
      console.error("Unable to search order:", error);
      setOrder(null);
      setSearched(true);
    }
  };

  const getStatusStyle = (status: Order["status"]) => {
    switch (status) {
      case "Confirmed":
        return "bg-blue-50 text-blue-700";
      case "Processing":
        return "bg-amber-50 text-amber-700";
      case "Shipped":
        return "bg-purple-50 text-purple-700";
      case "Delivered":
        return "bg-green-50 text-green-700";
      case "Cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-tight text-indigo-600"
          >
            Cartly
          </Link>

          <Link
            href="/orders"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            My Orders
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12">
        {/* Page Heading */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Truck size={32} />
          </div>

          <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Cartly Delivery
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Track Your Order
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-gray-500">
            Enter your order number to check the latest delivery
            status of your purchase.
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={searchOrder}
          className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
        >
          <label className="mb-2 block text-sm font-bold text-gray-700">
            Order ID
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 focus-within:border-indigo-500">
              <Package size={20} className="text-gray-400" />

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Example: ORD-123456"
                className="w-full bg-transparent text-sm outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 font-bold text-white transition hover:bg-indigo-700"
            >
              <Search size={18} />
              Track Order
            </button>
          </div>

          <p className="mt-3 text-xs text-gray-400">
            You can find your Order ID in your order confirmation
            and My Orders page.
          </p>
        </form>

        {/* Not Found */}
        {searched && !order && (
          <div className="mt-8 rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <XCircle size={28} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Order Not Found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              We couldn't find an order with that ID. Please
              check the number and try again.
            </p>
          </div>
        )}

        {/* Order Result */}
        {order && (
          <div className="mt-8 space-y-6">
            {/* Order Overview */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-gray-400">
                    ORDER NUMBER
                  </p>

                  <h2 className="mt-1 break-all text-xl font-extrabold text-gray-900">
                    {order.id}
                  </h2>

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <CalendarDays size={16} />
                    Ordered on {formatDate(order.date)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-bold ${getStatusStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-400">
                    TOTAL AMOUNT
                  </p>

                  <p className="mt-1 text-xl font-extrabold text-gray-900">
                    {formatPrice(order.total)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    PRODUCTS
                  </p>

                  <p className="mt-1 font-bold text-gray-900">
                    {order.items.reduce(
                      (total, item) => total + item.quantity,
                      0
                    )}{" "}
                    items
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    PAYMENT METHOD
                  </p>

                  <p className="mt-1 font-bold text-gray-900">
                    {order.paymentMethod}
                  </p>
                </div>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-extrabold text-gray-900">
                Delivery Progress
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Current status of your Cartly order.
              </p>

              {order.status === "Cancelled" ? (
                <div className="mt-7 rounded-xl border border-red-100 bg-red-50 p-5">
                  <div className="flex items-center gap-3 text-red-600">
                    <XCircle size={30} />

                    <div>
                      <h3 className="font-bold">
                        Order Cancelled
                      </h3>

                      <p className="mt-1 text-sm">
                        This order has been cancelled and will
                        not be delivered.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-8 space-y-0">
                  {trackingSteps.map((step, index) => {
                    const currentStep = getCurrentStep(order.status);
                    const completed = index <= currentStep;
                    const active = index === currentStep;
                    const StepIcon = step.icon;

                    return (
                      <div key={step.status} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                              completed
                                ? "bg-indigo-600 text-white"
                                : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            <StepIcon size={22} />
                          </div>

                          {index !== trackingSteps.length - 1 && (
                            <div
                              className={`my-1 h-12 w-0.5 ${
                                index < currentStep
                                  ? "bg-indigo-600"
                                  : "bg-gray-200"
                              }`}
                            />
                          )}
                        </div>

                        <div className="pb-10 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`font-bold ${
                                completed
                                  ? "text-gray-900"
                                  : "text-gray-400"
                              }`}
                            >
                              {step.title}
                            </h3>

                            {active && (
                              <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-600">
                                CURRENT
                              </span>
                            )}
                          </div>

                          <p
                            className={`mt-1 text-sm ${
                              completed
                                ? "text-gray-500"
                                : "text-gray-400"
                            }`}
                          >
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Estimated Delivery */}
              {order.status !== "Cancelled" && (
                <div className="mt-2 flex items-start gap-3 rounded-xl bg-indigo-50 p-5">
                  <CalendarDays
                    size={23}
                    className="mt-0.5 shrink-0 text-indigo-600"
                  />

                  <div>
                    <p className="font-bold text-indigo-900">
                      Estimated Delivery
                    </p>

                    <p className="mt-1 text-lg font-extrabold text-indigo-700">
                      {getEstimatedDelivery(order.date)}
                    </p>

                    <p className="mt-1 text-xs text-indigo-500">
                      Estimated date only. Actual delivery may vary.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Information */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-extrabold text-gray-900">
                Delivery Information
              </h2>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <MapPin size={22} />
                </div>

                <div className="text-sm leading-7 text-gray-600">
                  <p className="font-bold text-gray-900">
                    {order.customer.name}
                  </p>

                  <p>{order.customer.phone}</p>

                  <p>
                    {order.customer.address},{" "}
                    {order.customer.city},{" "}
                    {order.customer.state} -{" "}
                    {order.customer.pincode}
                  </p>
                </div>
              </div>
            </div>

            {/* Ordered Products */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-extrabold text-gray-900">
                Ordered Products
              </h2>

              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <ShoppingBag size={22} />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.productName ||
                            `Product #${item.productId}`}
                        </p>

                        <p className="text-sm text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom Link */}
        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 font-bold text-indigo-600 transition hover:text-indigo-800"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </main>
    </div>
  );
}
