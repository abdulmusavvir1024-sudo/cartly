
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Package,
  Eye,
  X,
  Printer,
  ShoppingBag,
  CalendarDays,
  MapPin,
  XCircle,
  Truck,
  CheckCircle2,
  Clock,
} from "lucide-react";

import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { products as initialProducts, Product } from "@/data/products";

interface OrderItem {
  productId: number;
  quantity: number;
  productName?: string;
  productImage?: string;
  unitPrice?: number;
  itemTotal?: number;
}

interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

type OrderStatus =
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

interface Order {
  id: string;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  date: string;
}

const statusOptions = [
  "All",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const trackingSteps: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [productList, setProductList] =
    useState<Product[]>(initialProducts);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] = useState(true);

  // Load orders and products
  useEffect(() => {
    const loadData = () => {
      try {
        const savedOrders = localStorage.getItem("cartly-orders");
        const savedProducts = localStorage.getItem("cartly-products");

        if (savedOrders) {
          const parsedOrders = JSON.parse(savedOrders);
          if (Array.isArray(parsedOrders)) {
            setOrders(parsedOrders);
          }
        }

        if (savedProducts) {
          const parsedProducts = JSON.parse(savedProducts);
          if (Array.isArray(parsedProducts)) {
            setProductList(parsedProducts);
          }
        }
      } catch {
        console.error("Unable to load order history.");
      } finally {
        setLoading(false);
      }
    };

    loadData();

    // Sync changes made in another browser tab
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "cartly-orders" && event.newValue) {
        try {
          const updatedOrders = JSON.parse(event.newValue);

          if (Array.isArray(updatedOrders)) {
            setOrders(updatedOrders);

            setSelectedOrder((current) => {
              if (!current) return null;

              return (
                updatedOrders.find(
                  (order: Order) => order.id === current.id
                ) || null
              );
            });
          }
        } catch {
          console.error("Unable to sync order updates.");
        }
      }

      if (event.key === "cartly-products" && event.newValue) {
        try {
          const updatedProducts = JSON.parse(event.newValue);

          if (Array.isArray(updatedProducts)) {
            setProductList(updatedProducts);
          }
        } catch {
          console.error("Unable to sync product updates.");
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Search and filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch = order.id
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // Total spending excluding cancelled orders
  const totalSpent = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((total, order) => total + order.total, 0);

  // Find product for older orders
  const getProduct = (productId: number) =>
    productList.find((product) => product.id === productId);

  // Get saved product information with fallback
  const getOrderProduct = (item: OrderItem) => {
    const product = getProduct(item.productId);

    const name =
      item.productName ||
      product?.name ||
      `Product #${item.productId}`;

    const image = item.productImage || product?.image;

    const unitPrice =
      item.unitPrice ?? product?.price ?? 0;

    const itemTotal =
      item.itemTotal ?? unitPrice * item.quantity;

    return {
      name,
      image,
      unitPrice,
      itemTotal,
    };
  };

  // Format price
  const formatPrice = (price: number) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  // Format date
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Estimated delivery: five days after order date
  const getEstimatedDelivery = (date: string) => {
    const estimatedDate = new Date(date);

    if (Number.isNaN(estimatedDate.getTime())) {
      return "Not available";
    }

    estimatedDate.setDate(estimatedDate.getDate() + 5);

    return formatDate(estimatedDate.toISOString());
  };

  // Status styles
  const getStatusStyle = (status: OrderStatus) => {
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

  // Tracking progress
  const getTrackingProgress = (status: OrderStatus) => {
    if (status === "Cancelled") return -1;

    return trackingSteps.indexOf(status);
  };

  // Tracking timeline
  const TrackingTimeline = ({ order }: { order: Order }) => {
    const currentStep = getTrackingProgress(order.status);

    if (order.status === "Cancelled") {
      return (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-red-100 p-3 text-red-600">
              <XCircle size={25} />
            </div>

            <div>
              <h3 className="font-bold text-red-800">
                Order Cancelled
              </h3>

              <p className="mt-1 text-sm text-red-600">
                This order has been cancelled and will not be delivered.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Order Tracking
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Follow your order progress.
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
              order.status
            )}`}
          >
            {order.status}
          </span>
        </div>

        <div className="space-y-5">
          {trackingSteps.map((step, index) => {
            const completed = index <= currentStep;
            const active = index === currentStep;

            const icons = [
              CheckCircle2,
              Package,
              Truck,
              CheckCircle2,
            ];

            const StepIcon = icons[index];

            const descriptions = [
              "Your order has been successfully placed.",
              "Your order is being prepared.",
              "Your order is on its way.",
              "Your order has been delivered.",
            ];

            return (
              <div key={step} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <StepIcon size={20} />
                  </div>

                  {index !== trackingSteps.length - 1 && (
                    <div
                      className={`my-1 h-9 w-0.5 ${
                        index < currentStep
                          ? "bg-indigo-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>

                <div className="pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={`font-bold ${
                        completed
                          ? "text-gray-900"
                          : "text-gray-400"
                      }`}
                    >
                      {step}
                    </p>

                    {active && (
                      <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-600">
                        CURRENT STATUS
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
                    {descriptions[index]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl bg-indigo-50 p-4">
          <CalendarDays
            size={20}
            className="mt-0.5 shrink-0 text-indigo-600"
          />

          <div>
            <p className="text-sm font-bold text-indigo-900">
              Estimated Delivery
            </p>

            <p className="mt-1 text-sm text-indigo-700">
              {getEstimatedDelivery(order.date)}
            </p>

            <p className="mt-1 text-xs text-indigo-500">
              This is an estimated date, not a live carrier tracking update.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Cancel order
  const cancelOrder = (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    const updatedOrders = orders.map((order) =>
      order.id === orderId && order.status === "Confirmed"
        ? { ...order, status: "Cancelled" as OrderStatus }
        : order
    );

    setOrders(updatedOrders);

    localStorage.setItem(
      "cartly-orders",
      JSON.stringify(updatedOrders)
    );

    const updatedSelectedOrder = updatedOrders.find(
      (order) => order.id === orderId
    );

    if (updatedSelectedOrder) {
      setSelectedOrder(updatedSelectedOrder);
    }
  };

  // Print order
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="print:hidden">
        <Header />
      </div>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Page Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              YOUR ACCOUNT
            </p>

            <h1 className="text-3xl font-extrabold text-gray-900">
              My Orders
            </h1>

            <p className="mt-2 text-gray-500">
              Track and manage your Cartly purchases.
            </p>
          </div>

          <Link
            href="/products"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3 print:hidden">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Package size={22} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Total Orders
                </p>

                <p className="text-2xl font-extrabold text-gray-900">
                  {orders.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <ShoppingBag size={22} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Total Spent
                </p>

                <p className="text-2xl font-extrabold text-gray-900">
                  {formatPrice(totalSpent)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Package size={22} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Delivered Orders
                </p>

                <p className="text-2xl font-extrabold text-gray-900">
                  {
                    orders.filter(
                      (order) => order.status === "Delivered"
                    ).length
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between print:hidden">
          <div className="flex w-full items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 md:max-w-sm">
            <Search size={19} className="text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order ID..."
              className="w-full text-sm outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-indigo-500"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Orders" : status}
              </option>
            ))}
          </select>
        </div>

        {/* Orders List */}
        <div className="space-y-5 print:hidden">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
              <Package
                size={48}
                className="mx-auto text-gray-300"
              />

              <h2 className="mt-4 text-xl font-bold text-gray-900">
                No orders found
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {orders.length === 0
                  ? "You haven't placed any orders yet."
                  : "Try changing your search or status filter."}
              </p>

              {orders.length === 0 && (
                <Link
                  href="/products"
                  className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700"
                >
                  Start Shopping
                </Link>
              )}
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-400">
                      ORDER ID
                    </p>

                    <h2 className="mt-1 font-bold text-gray-900">
                      {order.id}
                    </h2>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={15} />
                      {formatDate(order.date)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="my-5 border-t border-gray-100" />

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {order.items.slice(0, 3).map((item, index) => {
                      const orderProduct = getOrderProduct(item);

                      return (
                        <div
                          key={`${item.productId}-${index}`}
                          className="relative h-14 w-14 overflow-hidden rounded-xl bg-gray-100"
                        >
                          {orderProduct.image && (
                            <Image
                              src={orderProduct.image}
                              alt={orderProduct.name}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          )}
                        </div>
                      );
                    })}

                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {order.items.length}{" "}
                        {order.items.length === 1
                          ? "product"
                          : "products"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0
                        )}{" "}
                        items in total
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-gray-400">
                      ORDER TOTAL
                    </p>

                    <p className="mt-1 text-xl font-extrabold text-gray-900">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-600 transition hover:bg-indigo-100"
                  >
                    <Eye size={17} />
                    View Details & Track
                  </button>

                  {order.status === "Confirmed" && (
                    <button
                      onClick={() => cancelOrder(order.id)}
                      className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100"
                    >
                      <XCircle size={17} />
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Selected Order Details */}
        {selectedOrder && (
          <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/50 p-4 print:static print:overflow-visible print:bg-white print:p-0">
            <div className="mx-auto my-6 max-w-2xl space-y-5 rounded-2xl bg-white p-6 shadow-2xl print:my-0 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 print:hidden">
                <div>
                  <p className="text-sm font-semibold text-indigo-600">
                    ORDER DETAILS
                  </p>

                  <h2 className="mt-1 text-xl font-extrabold text-gray-900">
                    {selectedOrder.id}
                  </h2>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                      selectedOrder.status
                    )}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
                  aria-label="Close order details"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Tracking Timeline */}
              <div className="print:hidden">
                <TrackingTimeline order={selectedOrder} />
              </div>

              {/* Printable Order Content */}
              <div id="order-print-area">
                {/* Receipt Header */}
                <div className="mb-6 border-b pb-5">
                  <h2 className="text-2xl font-extrabold text-gray-900">
                    Cartly
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Order Receipt
                  </p>

                  <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
                    <div>
                      <p className="text-gray-400">
                        Order Number
                      </p>

                      <p className="font-bold">
                        {selectedOrder.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">
                        Order Date
                      </p>

                      <p className="font-bold">
                        {formatDate(selectedOrder.date)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Status</p>

                      <p className="font-bold">
                        {selectedOrder.status}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="mb-6">
                  <h3 className="mb-3 font-bold text-gray-900">
                    Delivery Details
                  </h3>

                  <div className="rounded-xl bg-gray-50 p-4 text-sm leading-7">
                    <p className="font-bold text-gray-900">
                      {selectedOrder.customer.name}
                    </p>

                    <p>{selectedOrder.customer.email}</p>
                    <p>{selectedOrder.customer.phone}</p>

                    <p className="flex items-start gap-2">
                      <MapPin size={16} className="mt-1 shrink-0" />

                      <span>
                        {selectedOrder.customer.address},{" "}
                        {selectedOrder.customer.city},{" "}
                        {selectedOrder.customer.state} -{" "}
                        {selectedOrder.customer.pincode}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Products */}
                <div className="mb-6">
                  <h3 className="mb-3 font-bold text-gray-900">
                    Ordered Products
                  </h3>

                  <div className="space-y-3">
                    {selectedOrder.items.map((item, index) => {
                      const orderProduct = getOrderProduct(item);

                      return (
                        <div
                          key={`${item.productId}-${index}`}
                          className="flex items-center gap-3 border-b border-gray-100 pb-3"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                            {orderProduct.image ? (
                              <Image
                                src={orderProduct.image}
                                alt={orderProduct.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-gray-400">
                                <Package size={24} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-gray-900">
                              {orderProduct.name}
                            </p>

                            <p className="text-sm text-gray-500">
                              Unit Price:{" "}
                              {formatPrice(orderProduct.unitPrice)}
                            </p>

                            <p className="text-sm text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="text-sm font-bold text-gray-900">
                            {formatPrice(orderProduct.itemTotal)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="ml-auto max-w-sm space-y-3 border-t pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Subtotal
                    </span>

                    <span className="font-semibold">
                      {formatPrice(selectedOrder.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Shipping
                    </span>

                    <span className="font-semibold">
                      {selectedOrder.shipping === 0
                        ? "Free"
                        : formatPrice(selectedOrder.shipping)}
                    </span>
                  </div>

                  <div className="flex justify-between border-t pt-3 text-base">
                    <span className="font-bold text-gray-900">
                      Grand Total
                    </span>

                    <span className="font-extrabold text-indigo-600">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>

                  <div className="pt-2">
                    <p className="text-gray-500">
                      Payment Method
                    </p>

                    <p className="font-semibold">
                      {selectedOrder.paymentMethod}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex flex-wrap justify-end gap-3 border-t pt-5 print:hidden">
                {selectedOrder.status === "Confirmed" && (
                  <button
                    onClick={() => cancelOrder(selectedOrder.id)}
                    className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-100"
                  >
                    <XCircle size={17} />
                    Cancel Order
                  </button>
                )}

                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  <Printer size={17} />
                  Print Order
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="print:hidden">
        <Footer />
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          #order-print-area,
          #order-print-area * {
            visibility: visible !important;
          }

          #order-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 24px;
          }

          @page {
            margin: 12mm;
          }
        }
      `}</style>
    </div>
  );
}
