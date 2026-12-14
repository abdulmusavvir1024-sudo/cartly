
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Package,
  Eye,
  X,
  CalendarDays,
  User,
  MapPin,
  IndianRupee,
  ShoppingBag,
  RefreshCw,
  AlertTriangle,
  Image as ImageIcon,
} from "lucide-react";

import {
  products as initialProducts,
  type Product,
} from "@/data/products";

interface OrderItem {
  productId: number;
  quantity: number;

  // Current order fields
  productName?: string;
  productImage?: string;
  unitPrice?: number;
  itemTotal?: number;

  // Older order field compatibility
  id?: number;
  name?: string;
  image?: string;
  price?: number;
  total?: number;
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
  stockRestored?: boolean;
}

interface StockHistoryEntry {
  id: string;
  productId: number;
  productName: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
}

const statuses: OrderStatus[] = [
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const ORDERS_KEY = "cartly-orders";
const PRODUCTS_KEY = "cartly-products";
const HISTORY_KEY = "cartly-stock-history";

const isValidNumber = (value: unknown): value is number => {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
};

const toNumber = (value: unknown, fallback = 0): number => {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
};

const getStatus = (value: unknown): OrderStatus => {
  if (
    value === "Confirmed" ||
    value === "Shipped" ||
    value === "Delivered" ||
    value === "Cancelled"
  ) {
    return value;
  }

  return "Confirmed";
};

// Supports both current and older saved order formats.
function normalizeOrder(
  rawOrder: Record<string, unknown>,
  productList: Product[]
): Order {
  const rawItems = Array.isArray(rawOrder.items)
    ? rawOrder.items
    : [];

  const items: OrderItem[] = rawItems.map((rawItem) => {
    const item = rawItem as Record<string, unknown>;

    const productId = toNumber(
      item.productId ?? item.id,
      0
    );

    const product = productList.find(
      (p) => Number(p.id) === productId
    );

    const quantity = Math.max(
      1,
      Math.floor(toNumber(item.quantity, 1))
    );

    const unitPrice = toNumber(
      item.unitPrice ?? item.price ?? product?.price,
      0
    );

    const itemTotal = toNumber(
      item.itemTotal ?? item.total,
      unitPrice * quantity
    );

    const productName =
      (typeof item.productName === "string" &&
        item.productName.trim()) ||
      (typeof item.name === "string" &&
        item.name.trim()) ||
      product?.name ||
      `Product #${productId}`;

    const productImage =
      (typeof item.productImage === "string" &&
        item.productImage.trim()) ||
      (typeof item.image === "string" &&
        item.image.trim()) ||
      product?.image ||
      "";

    return {
      productId,
      quantity,
      productName,
      productImage,
      unitPrice,
      itemTotal,
    };
  });

  const calculatedSubtotal = items.reduce(
    (sum, item) =>
      sum + toNumber(item.itemTotal),
    0
  );

  const subtotal = toNumber(
    rawOrder.subtotal,
    calculatedSubtotal
  );

  const shipping = toNumber(rawOrder.shipping, 0);

  const total = toNumber(
    rawOrder.total,
    subtotal + shipping
  );

  const rawCustomer =
    rawOrder.customer &&
    typeof rawOrder.customer === "object"
      ? (rawOrder.customer as Record<string, unknown>)
      : {};

  const customer: Customer = {
    name: String(rawCustomer.name || "Customer"),
    email: String(rawCustomer.email || ""),
    phone: String(rawCustomer.phone || ""),
    address: String(rawCustomer.address || ""),
    city: String(rawCustomer.city || ""),
    state: String(rawCustomer.state || ""),
    pincode: String(rawCustomer.pincode || ""),
  };

  return {
    id: String(rawOrder.id || rawOrder.orderId || "UNKNOWN"),
    customer,
    items,
    subtotal,
    shipping,
    total,
    paymentMethod: String(
      rawOrder.paymentMethod || "Not specified"
    ),
    status: getStatus(rawOrder.status),
    date: String(
      rawOrder.date || rawOrder.createdAt || ""
    ),
    stockRestored: rawOrder.stockRestored === true,
  };
}

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [productList, setProductList] =
    useState<Product[]>(initialProducts);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] =
    useState("All");

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load products and orders.
  useEffect(() => {
    try {
      const currentUser = localStorage.getItem(
        "cartly-current-user"
      );

      if (!currentUser) {
        router.replace("/login");
        return;
      }

      const user = JSON.parse(currentUser);

      if (user.role !== "admin") {
        router.replace("/");
        return;
      }

      const savedProducts =
        localStorage.getItem(PRODUCTS_KEY);

      let loadedProducts = initialProducts;

      if (savedProducts) {
        const parsedProducts: unknown =
          JSON.parse(savedProducts);

        if (Array.isArray(parsedProducts)) {
          loadedProducts = parsedProducts as Product[];
        }
      } else {
        localStorage.setItem(
          PRODUCTS_KEY,
          JSON.stringify(initialProducts)
        );
      }

      setProductList(loadedProducts);

      const savedOrders =
        localStorage.getItem(ORDERS_KEY);

      if (savedOrders) {
        const parsedOrders: unknown =
          JSON.parse(savedOrders);

        if (Array.isArray(parsedOrders)) {
          const normalizedOrders = parsedOrders.map(
            (order) =>
              normalizeOrder(
                order as Record<string, unknown>,
                loadedProducts
              )
          );

          setOrders(normalizedOrders);
        }
      }
    } catch (err) {
      console.error("Admin order loading error:", err);
      setError("Unable to load orders. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Reload order data when another page changes localStorage.
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.key !== ORDERS_KEY &&
        event.key !== PRODUCTS_KEY
      ) {
        return;
      }

      try {
        const savedProducts =
          localStorage.getItem(PRODUCTS_KEY);

        const latestProducts: Product[] = savedProducts
          ? JSON.parse(savedProducts)
          : initialProducts;

        const savedOrders =
          localStorage.getItem(ORDERS_KEY);

        const latestOrders = savedOrders
          ? JSON.parse(savedOrders)
          : [];

        if (Array.isArray(latestProducts)) {
          setProductList(latestProducts);
        }

        if (Array.isArray(latestOrders)) {
          setOrders(
            latestOrders.map(
              (order: Record<string, unknown>) =>
                normalizeOrder(order, latestProducts)
            )
          );
        }
      } catch (err) {
        console.error("Order synchronization error:", err);
      }
    };

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );
    };
  }, []);

  const showMessage = (text: string) => {
    setMessage(text);
    setError("");

    window.setTimeout(() => {
      setMessage("");
    }, 4000);
  };

  const showError = (text: string) => {
    setError(text);
    setMessage("");

    window.setTimeout(() => {
      setError("");
    }, 5000);
  };

  const saveOrders = (updatedOrders: Order[]) => {
    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify(updatedOrders)
    );

    setOrders(updatedOrders);
  };

  const getProduct = (productId: number) => {
    return productList.find(
      (product) =>
        Number(product.id) === Number(productId)
    );
  };

  // Never display NaN.
  const formatPrice = (price: unknown) => {
    const safePrice = toNumber(price, 0);

    return `₹${safePrice.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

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

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case "Confirmed":
        return "bg-blue-50 text-blue-700";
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

  // Search and filter.
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(searchValue) ||
        order.customer.name
          .toLowerCase()
          .includes(searchValue) ||
        order.customer.email
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        filterStatus === "All" ||
        order.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filterStatus]);

  // Update status and restore stock when an order is cancelled.
  const updateOrderStatus = (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    try {
      const savedOrders =
        localStorage.getItem(ORDERS_KEY);

      const rawOrders: unknown = savedOrders
        ? JSON.parse(savedOrders)
        : [];

      if (!Array.isArray(rawOrders)) {
        throw new Error("Invalid order history.");
      }

      const latestProductsRaw =
        localStorage.getItem(PRODUCTS_KEY);

      const latestProducts: Product[] =
        latestProductsRaw
          ? JSON.parse(latestProductsRaw)
          : initialProducts;

      if (!Array.isArray(latestProducts)) {
        throw new Error("Invalid product inventory.");
      }

      const latestOrders: Order[] = rawOrders.map(
        (item) =>
          normalizeOrder(
            item as Record<string, unknown>,
            latestProducts
          )
      );

      const order = latestOrders.find(
        (item) => item.id === orderId
      );

      if (!order) {
        showError("Order could not be found.");
        return;
      }

      if (
        order.status === "Cancelled" &&
        newStatus !== "Cancelled"
      ) {
        showError(
          "Cancelled orders cannot be reopened."
        );
        return;
      }

      if (order.status === newStatus) {
        return;
      }

      if (newStatus === "Cancelled") {
        if (order.stockRestored) {
          showError(
            "Stock has already been restored for this order."
          );
          return;
        }

        const savedHistory =
          localStorage.getItem(HISTORY_KEY);

        const existingHistory: StockHistoryEntry[] =
          savedHistory ? JSON.parse(savedHistory) : [];

        if (!Array.isArray(existingHistory)) {
          throw new Error("Invalid inventory history.");
        }

        const quantityByProduct =
          new Map<number, number>();

        for (const item of order.items) {
          if (
            !Number.isInteger(item.quantity) ||
            item.quantity < 1
          ) {
            throw new Error(
              `Invalid quantity in order ${order.id}.`
            );
          }

          quantityByProduct.set(
            item.productId,
            (quantityByProduct.get(item.productId) || 0) +
              item.quantity
          );
        }

        const updatedProducts = [...latestProducts];
        const newHistoryEntries: StockHistoryEntry[] = [];
        const missingProducts: string[] = [];

        for (const [productId, quantity] of quantityByProduct) {
          const productIndex = updatedProducts.findIndex(
            (item) =>
              Number(item.id) === Number(productId)
          );

          if (productIndex === -1) {
            const orderItem = order.items.find(
              (item) => item.productId === productId
            );

            missingProducts.push(
              orderItem?.productName ||
                `Product #${productId}`
            );

            continue;
          }

          const product = updatedProducts[productIndex];
          const previousStock = toNumber(
            product.stock,
            -1
          );

          if (
            !Number.isInteger(previousStock) ||
            previousStock < 0
          ) {
            throw new Error(
              `Invalid stock for ${product.name}.`
            );
          }

          const newStock = previousStock + quantity;

          updatedProducts[productIndex] = {
            ...product,
            stock: newStock,
          };

          newHistoryEntries.push({
            id: `stock-${Date.now()}-${productId}-${Math.random()
              .toString(36)
              .slice(2, 8)}`,
            productId,
            productName:
              product.name ||
              `Product #${productId}`,
            change: quantity,
            previousStock,
            newStock,
            reason: `Cancelled Order ${order.id}`,
            createdAt: new Date().toISOString(),
          });
        }

        const updatedOrders = latestOrders.map((item) =>
          item.id === orderId
            ? {
                ...item,
                status: "Cancelled" as OrderStatus,
                stockRestored: true,
              }
            : item
        );

        // Save the updated records.
        localStorage.setItem(
          PRODUCTS_KEY,
          JSON.stringify(updatedProducts)
        );

        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify([
            ...newHistoryEntries,
            ...existingHistory,
          ])
        );

        localStorage.setItem(
          ORDERS_KEY,
          JSON.stringify(updatedOrders)
        );

        setProductList(updatedProducts);
        setOrders(updatedOrders);

        window.dispatchEvent(
          new CustomEvent("cartly-products-updated", {
            detail: updatedProducts,
          })
        );

        const updatedSelectedOrder = updatedOrders.find(
          (item) => item.id === orderId
        );

        if (updatedSelectedOrder) {
          setSelectedOrder(updatedSelectedOrder);
        }

        if (missingProducts.length > 0) {
          showError(
            `Order cancelled. Some deleted products could not be restored: ${missingProducts.join(", ")}.`
          );
        } else {
          showMessage(
            `Order ${orderId} cancelled. Inventory restored successfully.`
          );
        }

        return;
      }

      const updatedOrders = latestOrders.map((item) =>
        item.id === orderId
          ? { ...item, status: newStatus }
          : item
      );

      saveOrders(updatedOrders);

      const updatedSelectedOrder = updatedOrders.find(
        (item) => item.id === orderId
      );

      if (updatedSelectedOrder) {
        setSelectedOrder(updatedSelectedOrder);
      }

      showMessage(
        `Order ${orderId} updated to ${newStatus}.`
      );
    } catch (err) {
      console.error("Order status update error:", err);

      showError(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    }
  };

  // Statistics.
  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (sum, order) => sum + toNumber(order.total),
      0
    );

  const confirmedCount = orders.filter(
    (order) => order.status === "Confirmed"
  ).length;

  const shippedCount = orders.filter(
    (order) => order.status === "Shipped"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <ShoppingBag size={22} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-gray-900">
                Cartly Admin
              </h1>
              <p className="text-xs text-gray-500">
                Order Management
              </p>
            </div>
          </Link>

          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        {/* Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold text-indigo-600">
            ADMINISTRATION
          </p>

          <h2 className="text-3xl font-extrabold text-gray-900">
            Order Management
          </h2>

          <p className="mt-2 text-gray-500">
            Manage customer orders, products and delivery status.
          </p>
        </div>

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <AlertTriangle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Package size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  Total Orders
                </p>
                <h3 className="text-2xl font-extrabold text-gray-900">
                  {orders.length}
                </h3>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <IndianRupee size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  Revenue
                </p>
                <h3 className="text-2xl font-extrabold text-gray-900">
                  {formatPrice(totalRevenue)}
                </h3>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <RefreshCw size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  Confirmed
                </p>
                <h3 className="text-2xl font-extrabold text-gray-900">
                  {confirmedCount}
                </h3>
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
                  Shipped / Delivered
                </p>
                <h3 className="text-2xl font-extrabold text-gray-900">
                  {shippedCount + deliveredCount}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 md:w-96">
            <Search size={19} className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, customer or email..."
              className="w-full text-sm outline-none"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none focus:border-indigo-500"
          >
            <option value="All">All Orders</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Orders Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h3 className="font-bold text-gray-900">
              Customer Orders
            </h3>
            <span className="text-sm text-gray-500">
              {filteredOrders.length} results
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Package
                size={45}
                className="mx-auto text-gray-300"
              />
              <h3 className="mt-4 font-bold text-gray-900">
                No orders found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try another search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-gray-900">
                          {order.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {order.customer.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.customer.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(order.date)}
                      </td>

                      <td className="px-5 py-4 font-bold text-gray-900">
                        {formatPrice(order.total)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() =>
                            setSelectedOrder(order)
                          }
                          className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
          <div className="mx-auto my-6 max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
            {/* Modal Header */}
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-indigo-600">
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

                {selectedOrder.stockRestored && (
                  <p className="mt-2 text-xs font-semibold text-green-700">
                    Inventory has been restored for this order.
                  </p>
                )}
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            {/* Customer Information */}
            <div className="mb-6 rounded-xl bg-gray-50 p-4">
              <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-900">
                <User size={18} />
                Customer Information
              </h3>

              <p className="font-semibold">
                {selectedOrder.customer.name}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {selectedOrder.customer.email}
              </p>

              <p className="text-sm text-gray-600">
                {selectedOrder.customer.phone}
              </p>

              <p className="mt-2 flex items-start gap-2 text-sm text-gray-600">
                <MapPin size={16} className="mt-1 shrink-0" />
                <span>
                  {selectedOrder.customer.address}
                  {selectedOrder.customer.city
                    ? `, ${selectedOrder.customer.city}`
                    : ""}
                  {selectedOrder.customer.state
                    ? `, ${selectedOrder.customer.state}`
                    : ""}
                  {selectedOrder.customer.pincode
                    ? ` - ${selectedOrder.customer.pincode}`
                    : ""}
                </span>
              </p>
            </div>

            {/* Order Information */}
            <div className="mb-6 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400">
                  ORDER DATE
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
                  <CalendarDays size={16} />
                  {formatDate(selectedOrder.date)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  PAYMENT METHOD
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {selectedOrder.paymentMethod}
                </p>
              </div>
            </div>

            {/* Ordered Products */}
            <div className="mb-6">
              <h3 className="mb-4 font-bold text-gray-900">
                Ordered Products ({selectedOrder.items.length})
              </h3>

              <div className="space-y-3">
                {selectedOrder.items.map((item, index) => {
                  const product = getProduct(item.productId);

                  const productName =
                    item.productName ||
                    product?.name ||
                    `Product #${item.productId}`;

                  const productImage =
                    item.productImage ||
                    product?.image ||
                    "";

                  const unitPrice = toNumber(
                    item.unitPrice,
                    toNumber(item.price, toNumber(product?.price))
                  );

                  const quantity = Math.max(
                    1,
                    toNumber(item.quantity, 1)
                  );

                  const itemTotal = toNumber(
                    item.itemTotal,
                    unitPrice * quantity
                  );

                  return (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex flex-col gap-4 rounded-xl border border-gray-100 p-3 sm:flex-row sm:items-center"
                    >
                      {/* Product Image */}
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
                        {productImage ? (
                          <img
                            src={productImage}
                            alt={productName}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
                          />
                        ) : (
                          <ImageIcon
                            size={28}
                            className="text-gray-400"
                          />
                        )}
                      </div>

                      {/* Product Details */}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-gray-900">
                          {productName}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          Product ID: {item.productId}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          Unit Price: {formatPrice(unitPrice)}
                        </p>

                        <p className="text-sm text-gray-600">
                          Quantity: {quantity}
                        </p>
                      </div>

                      {/* Item Total */}
                      <div className="sm:text-right">
                        <p className="text-xs text-gray-400">
                          ITEM TOTAL
                        </p>

                        <p className="mt-1 text-lg font-extrabold text-indigo-600">
                          {formatPrice(itemTotal)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Price Summary */}
            <div className="space-y-3 border-t pt-4 text-sm">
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
                <span className="font-bold">
                  Grand Total
                </span>
                <span className="font-extrabold text-indigo-600">
                  {formatPrice(selectedOrder.total)}
                </span>
              </div>
            </div>

            {/* Update Status */}
            <div className="mt-6 border-t pt-5">
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Update Order Status
              </label>

              <select
                value={selectedOrder.status}
                disabled={
                  selectedOrder.status === "Cancelled"
                }
                onChange={(e) =>
                  updateOrderStatus(
                    selectedOrder.id,
                    e.target.value as OrderStatus
                  )
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:bg-gray-100"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-gray-400">
                {selectedOrder.status === "Cancelled"
                  ? "Cancelled orders cannot be reopened. Stock restoration is recorded only once."
                  : "Selecting Cancelled will restore purchased quantities to inventory and record the transactions."}
              </p>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-6 w-full rounded-xl bg-gray-100 py-3 font-bold text-gray-700 hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
