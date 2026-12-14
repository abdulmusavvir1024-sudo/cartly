
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    LayoutDashboard,
    Package,
    Users,
    ShoppingBag,
    Plus,
    Pencil,
    Trash2,
    LogOut,
    Search,
    X,
    Save,
    AlertTriangle,
    CheckCircle,
    XCircle,
    History,
    TrendingUp,
    TrendingDown,
    Clock,
} from "lucide-react";

import {
    products as initialProducts,
    type Product,
} from "@/data/products";

interface UserAccount {
    id: number;
    name: string;
    email: string;
    password: string;
    role: "user" | "admin";
}

interface StockHistoryEntry {
    id: number;
    productId: number;
    productName: string;
    change: number;
    previousStock: number;
    newStock: number;
    reason: string;
    createdAt: string;
}

type Tab =
    | "overview"
    | "products"
    | "orders"
    | "users"
    | "inventory-history";

type StockFilter =
    | "all"
    | "in-stock"
    | "low-stock"
    | "out-of-stock";

const LOW_STOCK_LIMIT = 5;

const STOCK_HISTORY_KEY = "cartly-stock-history";

const emptyProduct = {
    name: "",
    category: "Electronics",
    price: 0,
    oldPrice: 0,
    rating: 4.5,
    reviews: 0,
    image: "",
    description: "",
    stock: 10,
};

export default function AdminPage() {
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<Tab>("overview");
    const [adminName, setAdminName] = useState("Admin");
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);

    const [productList, setProductList] = useState<Product[]>([]);
    const [userList, setUserList] = useState<UserAccount[]>([]);
    const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    const [productForm, setProductForm] = useState(emptyProduct);
    const [editingProductId, setEditingProductId] = useState<number | null>(null);

    const [editingUserId, setEditingUserId] = useState<number | null>(null);

    const [userForm, setUserForm] = useState({
        name: "",
        email: "",
        role: "user" as "user" | "admin",
    });

    const [productSearch, setProductSearch] = useState("");
    const [stockFilter, setStockFilter] = useState<StockFilter>("all");
    const [userSearch, setUserSearch] = useState("");
    const [historySearch, setHistorySearch] = useState("");
    const [historyType, setHistoryType] = useState<
        "all" | "added" | "removed"
    >("all");
    const [historyStartDate, setHistoryStartDate] = useState("");
    const [historyEndDate, setHistoryEndDate] = useState("");
    const [showProductForm, setShowProductForm] = useState(false);

    // Load admin session and saved data
    useEffect(() => {
        const current = localStorage.getItem("cartly-current-user");

        if (!current) {
            router.replace("/login");
            return;
        }

        try {
            const loggedInUser = JSON.parse(current);

            if (loggedInUser.role !== "admin") {
                router.replace("/");
                return;
            }

            setAdminName(loggedInUser.name || "Admin");
            setCurrentUserId(Number(loggedInUser.id));

            const savedProducts = localStorage.getItem("cartly-products");
            const savedUsers = localStorage.getItem("cartly-users");
            const savedHistory = localStorage.getItem(STOCK_HISTORY_KEY);

            let loadedProducts: Product[] = initialProducts;

            if (savedProducts) {
                const parsedProducts = JSON.parse(savedProducts);

                if (Array.isArray(parsedProducts)) {
                    loadedProducts = parsedProducts.map((product) => ({
                        ...product,
                        stock: Number.isFinite(Number(product.stock))
                            ? Math.max(0, Math.floor(Number(product.stock)))
                            : 0,
                    }));
                }
            }

            setProductList(loadedProducts);

            localStorage.setItem(
                "cartly-products",
                JSON.stringify(loadedProducts)
            );

            if (savedUsers) {
                const parsedUsers = JSON.parse(savedUsers);

                if (Array.isArray(parsedUsers)) {
                    setUserList(parsedUsers);
                }
            }

            if (savedHistory) {
                const parsedHistory = JSON.parse(savedHistory);

                if (Array.isArray(parsedHistory)) {
                    setStockHistory(parsedHistory);
                }
            }

            setIsLoaded(true);
        } catch (error) {
            console.error("Unable to load admin data:", error);
            localStorage.removeItem("cartly-current-user");
            router.replace("/login");
        }
    }, [router]);

    // Get product stock safely
    const getStock = (product: Product): number => {
        const stock = Number(product.stock ?? 0);

        return Number.isFinite(stock)
            ? Math.max(0, Math.floor(stock))
            : 0;
    };

    // Save products and synchronize inventory
    const saveProducts = (updated: Product[]) => {
        setProductList(updated);

        localStorage.setItem(
            "cartly-products",
            JSON.stringify(updated)
        );

        window.dispatchEvent(
            new CustomEvent("cartly-products-updated", {
                detail: updated,
            })
        );
    };

    // Save inventory transaction history
    const addStockHistory = (
        productId: number,
        productName: string,
        previousStock: number,
        newStock: number,
        reason: string
    ) => {
        const change = newStock - previousStock;

        if (change === 0) return;

        const transaction: StockHistoryEntry = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            productId,
            productName,
            change,
            previousStock,
            newStock,
            reason,
            createdAt: new Date().toISOString(),
        };

        const updatedHistory = [
            transaction,
            ...stockHistory,
        ];

        setStockHistory(updatedHistory);

        localStorage.setItem(
            STOCK_HISTORY_KEY,
            JSON.stringify(updatedHistory)
        );
    };

    // Quick stock adjustment
    const adjustStock = (
        productId: number,
        amount: number,
        reason: string
    ) => {
        const product = productList.find(
            (item) => item.id === productId
        );

        if (!product) return;

        const previousStock = getStock(product);
        const newStock = Math.max(0, previousStock + amount);

        if (previousStock === newStock) return;

        const updated = productList.map((item) =>
            item.id === productId
                ? { ...item, stock: newStock }
                : item
        );

        saveProducts(updated);

        addStockHistory(
            productId,
            product.name,
            previousStock,
            newStock,
            reason
        );
    };

    // Save users
    const saveUsers = (updated: UserAccount[]) => {
        setUserList(updated);

        localStorage.setItem(
            "cartly-users",
            JSON.stringify(updated)
        );
    };

    // Inventory calculations
    const lowStockProducts = productList.filter((product) => {
        const stock = getStock(product);
        return stock > 0 && stock <= LOW_STOCK_LIMIT;
    });

    const outOfStockProducts = productList.filter(
        (product) => getStock(product) <= 0
    );

    const inStockProducts = productList.filter(
        (product) => getStock(product) > LOW_STOCK_LIMIT
    );

    const totalAvailableUnits = productList.reduce(
        (total, product) => total + getStock(product),
        0
    );

    // Add or update product
    const handleProductSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (
            !productForm.name.trim() ||
            productForm.price <= 0 ||
            !productForm.image.trim()
        ) {
            alert("Please enter a product name, valid price, and image URL.");
            return;
        }

        if (
            !Number.isInteger(productForm.stock) ||
            productForm.stock < 0
        ) {
            alert("Stock quantity must be a whole number and cannot be negative.");
            return;
        }

        if (
            productForm.oldPrice < 0 ||
            productForm.reviews < 0
        ) {
            alert("Old price and review count cannot be negative.");
            return;
        }

        let updated: Product[];

        if (editingProductId !== null) {
            const existingProduct = productList.find(
                (product) => product.id === editingProductId
            );

            updated = productList.map((product) =>
                product.id === editingProductId
                    ? { ...product, ...productForm }
                    : product
            );

            // Record stock changes made through product editing
            if (existingProduct) {
                const previousStock = getStock(existingProduct);
                const newStock = productForm.stock;

                if (previousStock !== newStock) {
                    addStockHistory(
                        existingProduct.id,
                        productForm.name,
                        previousStock,
                        newStock,
                        "Stock updated through product editing"
                    );
                }
            }
        } else {
            const newProduct: Product = {
                id: Date.now(),
                ...productForm,
            };

            updated = [newProduct, ...productList];

            // Record initial stock for newly created products
            if (newProduct.stock > 0) {
                addStockHistory(
                    newProduct.id,
                    newProduct.name,
                    0,
                    newProduct.stock,
                    "Initial product stock"
                );
            }
        }

        saveProducts(updated);

        setProductForm(emptyProduct);
        setEditingProductId(null);
        setShowProductForm(false);
    };

    // Edit product
    const editProduct = (product: Product) => {
        setProductForm({
            name: product.name,
            category: product.category,
            price: product.price,
            oldPrice: product.oldPrice,
            rating: product.rating,
            reviews: product.reviews,
            image: product.image,
            description: product.description,
            stock: getStock(product),
        });

        setEditingProductId(product.id);
        setShowProductForm(true);
        setActiveTab("products");
    };

    // Delete product
    const deleteProduct = (id: number) => {
        const product = productList.find((item) => item.id === id);

        if (!product) return;

        if (!confirm("Are you sure you want to delete this product?")) return;

        const previousStock = getStock(product);

        if (previousStock > 0) {
            addStockHistory(
                product.id,
                product.name,
                previousStock,
                0,
                "Product deleted from store"
            );
        }

        saveProducts(
            productList.filter((item) => item.id !== id)
        );
    };

    // Edit user
    const editUser = (user: UserAccount) => {
        setEditingUserId(user.id);

        setUserForm({
            name: user.name,
            email: user.email,
            role: user.role,
        });
    };

    // Update user
    const handleUserUpdate = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!userForm.name.trim() || !userForm.email.trim()) {
            alert("Please enter a name and email.");
            return;
        }

        const email = userForm.email.trim().toLowerCase();

        const duplicate = userList.some(
            (user) =>
                user.id !== editingUserId &&
                user.email.toLowerCase() === email
        );

        if (duplicate) {
            alert("This email address is already being used.");
            return;
        }

        const updated = userList.map((user) =>
            user.id === editingUserId
                ? { ...user, ...userForm, email }
                : user
        );

        saveUsers(updated);

        if (editingUserId === currentUserId) {
            const current = JSON.parse(
                localStorage.getItem("cartly-current-user") || "{}"
            );

            const updatedSession = {
                ...current,
                name: userForm.name.trim(),
                email,
                role: userForm.role,
            };

            localStorage.setItem(
                "cartly-current-user",
                JSON.stringify(updatedSession)
            );

            setAdminName(userForm.name.trim());

            if (userForm.role !== "admin") {
                router.replace("/");
                return;
            }
        }

        setEditingUserId(null);
    };

    // Delete user
    const deleteUser = (id: number) => {
        if (id === currentUserId) {
            alert("You cannot delete the account currently logged in.");
            return;
        }

        if (!confirm("Are you sure you want to delete this user?")) return;

        saveUsers(
            userList.filter((user) => user.id !== id)
        );
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("cartly-current-user");
        router.push("/login");
    };

    // Filter products
    const filteredProducts = productList.filter((product) => {
        const search = productSearch.toLowerCase().trim();

        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.category.toLowerCase().includes(search);

        const stock = getStock(product);

        const matchesStock =
            stockFilter === "all" ||
            (stockFilter === "in-stock" && stock > LOW_STOCK_LIMIT) ||
            (stockFilter === "low-stock" &&
                stock > 0 &&
                stock <= LOW_STOCK_LIMIT) ||
            (stockFilter === "out-of-stock" && stock <= 0);

        return matchesSearch && matchesStock;
    });

    // Filter users
    const filteredUsers = userList.filter((user) => {
        const search = userSearch.toLowerCase().trim();

        return (
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search)
        );
    });

    // Filter inventory history
    // Filter inventory history
    const filteredHistory = stockHistory.filter((item) => {
        const search = historySearch.toLowerCase().trim();

        const matchesSearch =
            item.productName.toLowerCase().includes(search) ||
            item.reason.toLowerCase().includes(search) ||
            String(item.productId).includes(search);

        const matchesType =
            historyType === "all" ||
            (historyType === "added" && item.change > 0) ||
            (historyType === "removed" && item.change < 0);

        const transactionDate = new Date(item.createdAt);

        const dateOnly = [
            transactionDate.getFullYear(),
            String(transactionDate.getMonth() + 1).padStart(2, "0"),
            String(transactionDate.getDate()).padStart(2, "0"),
        ].join("-");

        const matchesStartDate =
            !historyStartDate || dateOnly >= historyStartDate;

        const matchesEndDate =
            !historyEndDate || dateOnly <= historyEndDate;

        return (
            matchesSearch &&
            matchesType &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    const filteredStockAdded = filteredHistory
        .filter((item) => item.change > 0)
        .reduce((total, item) => total + item.change, 0);

    const filteredStockRemoved = filteredHistory
        .filter((item) => item.change < 0)
        .reduce((total, item) => total + Math.abs(item.change), 0);


    // Export filtered inventory history to CSV
    const exportHistoryCSV = () => {
        if (filteredHistory.length === 0) {
            alert("No inventory transactions available to export.");
            return;
        }

        const headers = [
            "Product",
            "Product ID",
            "Previous Stock",
            "Stock Change",
            "New Stock",
            "Reason",
            "Date & Time",
        ];

        const rows = filteredHistory.map((item) => [
            item.productName,
            item.productId,
            item.previousStock,
            item.change,
            item.newStock,
            item.reason,
            new Date(item.createdAt).toLocaleString("en-IN"),
        ]);

        const escapeCSV = (value: string | number) =>
            `"${String(value).replace(/"/g, '""')}"`;

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows.map((row) => row.map(escapeCSV).join(",")),
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `cartly-inventory-history-${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    // Print filtered inventory history
    const printInventoryHistory = () => {
        if (filteredHistory.length === 0) {
            alert("No inventory transactions available to print.");
            return;
        }

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert("Please allow pop-ups to print the inventory report.");
            return;
        }

        const escapeHTML = (value: string | number) =>
            String(value).replace(/[&<>"']/g, (character) => {
                const entities: Record<string, string> = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;",
                };

                return entities[character];
            });

        const tableRows = filteredHistory.map((item) => `
        <tr>
            <td>${escapeHTML(item.productName)}</td>
            <td>${escapeHTML(item.productId)}</td>
            <td>${escapeHTML(item.previousStock)}</td>
            <td class="${item.change > 0 ? "added" : "removed"}">
                ${item.change > 0 ? "+" : ""}${escapeHTML(item.change)}
            </td>
            <td>${escapeHTML(item.newStock)}</td>
            <td>${escapeHTML(item.reason)}</td>
            <td>${escapeHTML(
            new Date(item.createdAt).toLocaleString("en-IN")
        )}</td>
        </tr>
    `).join("");

        printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Cartly Inventory History</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #222;
                }
                h1 { margin-bottom: 5px; }
                .date { color: #666; margin-bottom: 20px; }
                .summary {
                    display: flex;
                    gap: 30px;
                    margin: 20px 0;
                    font-weight: bold;
                }
                .added { color: green; font-weight: bold; }
                .removed { color: red; font-weight: bold; }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 11px;
                }
                th, td {
                    border: 1px solid #ddd;
                    padding: 8px;
                    text-align: left;
                }
                th { background: #f1f1f1; }
                @media print {
                    body { padding: 0; }
                    tr { page-break-inside: avoid; }
                }
            </style>
        </head>
        <body>
            <h1>Cartly - Inventory Transaction History</h1>
            <p class="date">
                Generated: ${escapeHTML(new Date().toLocaleString("en-IN"))}
            </p>

            <div class="summary">
                <span>Total Transactions: ${filteredHistory.length}</span>
                <span class="added">Stock Added: +${filteredStockAdded}</span>
                <span class="removed">Stock Removed: ${filteredStockRemoved}</span>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Product ID</th>
                        <th>Previous Stock</th>
                        <th>Change</th>
                        <th>New Stock</th>
                        <th>Reason</th>
                        <th>Date & Time</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </body>
        </html>
    `);

        printWindow.document.close();
        printWindow.focus();

        printWindow.onload = () => {
            printWindow.print();
        };
    };

    // Dashboard statistics
    const stats = [
        {
            label: "Total Products",
            value: productList.length,
            icon: Package,
            color: "bg-blue-100 text-blue-600",
        },
        {
            label: "Total Users",
            value: userList.length,
            icon: Users,
            color: "bg-purple-100 text-purple-600",
        },
        {
            label: "Admin Accounts",
            value: userList.filter((user) => user.role === "admin").length,
            icon: LayoutDashboard,
            color: "bg-green-100 text-green-600",
        },
        {
            label: "Low Stock",
            value: lowStockProducts.length,
            icon: AlertTriangle,
            color: "bg-amber-100 text-amber-600",
        },
        {
            label: "Out of Stock",
            value: outOfStockProducts.length,
            icon: XCircle,
            color: "bg-red-100 text-red-600",
        },
        {
            label: "In Stock",
            value: inStockProducts.length,
            icon: CheckCircle,
            color: "bg-emerald-100 text-emerald-600",
        },
    ];

    if (!isLoaded) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
                    <p className="mt-4 font-medium text-gray-500">
                        Loading admin dashboard...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col bg-gray-950 text-white md:flex">
                <Link href="/" className="flex items-center gap-3 px-7 py-7">
                    <ShoppingBag size={29} className="text-indigo-400" />
                    <span className="text-2xl font-extrabold">
                        Cartly<span className="text-indigo-400">.</span>
                    </span>
                </Link>

                <div className="px-5 py-3 text-xs font-bold uppercase tracking-widest text-gray-500">
                    Administration
                </div>

                <nav className="flex-1 space-y-2 overflow-y-auto px-4">
                    {[
                        { id: "overview", label: "Dashboard", icon: LayoutDashboard },
                        { id: "products", label: "Products", icon: Package },
                        { id: "inventory-history", label: "Inventory History", icon: History },
                        { id: "orders", label: "Order Management", icon: ShoppingBag },
                        { id: "users", label: "Users", icon: Users },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as Tab)}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${activeTab === item.id
                                ? "bg-indigo-600 text-white"
                                : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                }`}
                        >
                            <item.icon size={19} />
                            {item.label}

                            {item.id === "products" &&
                                lowStockProducts.length + outOfStockProducts.length > 0 && (
                                    <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
                                        {lowStockProducts.length + outOfStockProducts.length}
                                    </span>
                                )}

                            {item.id === "inventory-history" && stockHistory.length > 0 && (
                                <span className="ml-auto rounded-full bg-indigo-500 px-2 py-0.5 text-xs text-white">
                                    {stockHistory.length}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="border-t border-gray-800 p-5">
                    <p className="mb-3 truncate text-sm text-gray-400">
                        {adminName}
                    </p>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 hover:bg-gray-800"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="min-h-screen md:ml-64">
                {/* Top Header */}
                <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-5 py-5 sm:px-8">
                    <div>
                        <p className="text-sm text-gray-500">Welcome back,</p>
                        <h1 className="text-xl font-extrabold text-gray-900">
                            {adminName}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/"
                            className="rounded-xl border px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                        >
                            View Store
                        </Link>

                        <button
                            onClick={handleLogout}
                            className="rounded-xl bg-red-50 p-3 text-red-600 hover:bg-red-100 md:hidden"
                            aria-label="Logout"
                        >
                            <LogOut size={19} />
                        </button>
                    </div>
                </header>

                <div className="p-5 sm:p-8">
                    {/* Order Management */}
                    {activeTab === "orders" && (
                        <section>
                            <h2 className="mb-4 text-2xl font-bold">
                                Order Management
                            </h2>

                            <p className="text-gray-500">
                                Manage customer orders and update their status.
                            </p>

                            <Link
                                href="/admin/orders"
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                            >
                                <ShoppingBag size={18} />
                                Open Order Management
                            </Link>
                        </section>
                    )}

                    {/* Dashboard Overview */}
                    {activeTab === "overview" && (
                        <section>
                            <div className="mb-8">
                                <h2 className="text-2xl font-extrabold text-gray-900">
                                    Dashboard Overview
                                </h2>

                                <p className="mt-1 text-gray-500">
                                    Manage your Cartly store and monitor inventory.
                                </p>
                            </div>

                            {/* Statistics */}
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {stats.map((stat) => (
                                    <div
                                        key={stat.label}
                                        className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-semibold text-gray-500">
                                                {stat.label}
                                            </p>

                                            <div className={`rounded-xl p-3 ${stat.color}`}>
                                                <stat.icon size={22} />
                                            </div>
                                        </div>

                                        <p className="mt-5 text-3xl font-extrabold text-gray-900">
                                            {stat.value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Total Available Units */}
                            <div className="mt-5 rounded-2xl border bg-white p-6 shadow-sm">
                                <p className="text-sm font-semibold text-gray-500">
                                    Total Available Units Across Products
                                </p>

                                <p className="mt-2 text-3xl font-extrabold text-indigo-600">
                                    {totalAvailableUnits.toLocaleString("en-IN")}
                                </p>
                            </div>

                            {/* Inventory Alerts */}
                            <div className="mt-8 rounded-2xl border bg-white shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-6">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <AlertTriangle className="text-amber-500" size={22} />
                                            <h3 className="text-lg font-bold text-gray-900">
                                                Inventory Alerts
                                            </h3>
                                        </div>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Products with 5 or fewer units remaining.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setActiveTab("products")}
                                        className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
                                    >
                                        Manage Inventory
                                    </button>
                                </div>

                                {lowStockProducts.length === 0 &&
                                    outOfStockProducts.length === 0 ? (
                                    <div className="p-8 text-center">
                                        <CheckCircle
                                            size={38}
                                            className="mx-auto text-green-500"
                                        />

                                        <p className="mt-3 font-bold text-gray-800">
                                            All products are sufficiently stocked.
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            No low-stock or out-of-stock alerts.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[600px] text-left text-sm">
                                            <thead className="bg-gray-50 text-gray-500">
                                                <tr>
                                                    <th className="px-6 py-4">Product</th>
                                                    <th className="px-6 py-4">Category</th>
                                                    <th className="px-6 py-4">Available Stock</th>
                                                    <th className="px-6 py-4">Status</th>
                                                    <th className="px-6 py-4">Action</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y">
                                                {[...outOfStockProducts, ...lowStockProducts].map(
                                                    (product) => {
                                                        const stock = getStock(product);
                                                        const outOfStock = stock <= 0;

                                                        return (
                                                            <tr key={product.id}>
                                                                <td className="px-6 py-4 font-semibold text-gray-800">
                                                                    {product.name}
                                                                </td>

                                                                <td className="px-6 py-4 text-gray-500">
                                                                    {product.category}
                                                                </td>

                                                                <td className="px-6 py-4 font-bold">
                                                                    {stock}
                                                                </td>

                                                                <td className="px-6 py-4">
                                                                    <span
                                                                        className={`rounded-full px-3 py-1 text-xs font-bold ${outOfStock
                                                                            ? "bg-red-100 text-red-700"
                                                                            : "bg-amber-100 text-amber-700"
                                                                            }`}
                                                                    >
                                                                        {outOfStock
                                                                            ? "Out of Stock"
                                                                            : "Low Stock"}
                                                                    </span>
                                                                </td>

                                                                <td className="px-6 py-4">
                                                                    <button
                                                                        onClick={() => editProduct(product)}
                                                                        className="font-semibold text-indigo-600 hover:underline"
                                                                    >
                                                                        Update Stock
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    }
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            {/* Recent Inventory Transactions */}
                            <div className="mt-8 rounded-2xl border bg-white shadow-sm">
                                <div className="flex items-center justify-between gap-3 border-b p-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">
                                            Recent Inventory Activity
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Your latest stock movements.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setActiveTab("inventory-history")}
                                        className="text-sm font-bold text-indigo-600 hover:underline"
                                    >
                                        View All
                                    </button>
                                </div>

                                {stockHistory.length === 0 ? (
                                    <p className="p-7 text-center text-sm text-gray-500">
                                        No inventory transactions yet.
                                    </p>
                                ) : (
                                    <div className="divide-y">
                                        {stockHistory.slice(0, 5).map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                                            >
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        {item.productName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {item.reason}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <p className={`font-bold ${item.change > 0 ? "text-green-600" : "text-red-600"}`}>
                                                        {item.change > 0 ? "+" : ""}
                                                        {item.change}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(item.createdAt).toLocaleDateString("en-IN")}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Quick Actions */}
                            <div className="mt-8 grid gap-5 lg:grid-cols-3">
                                <button
                                    onClick={() => setActiveTab("products")}
                                    className="rounded-2xl border bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-4 inline-flex rounded-xl bg-blue-100 p-3 text-blue-600">
                                        <Package size={25} />
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900">
                                        Manage Products
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Add products, update prices and manage inventory.
                                    </p>
                                </button>

                                <button
                                    onClick={() => setActiveTab("users")}
                                    className="rounded-2xl border bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-4 inline-flex rounded-xl bg-purple-100 p-3 text-purple-600">
                                        <Users size={25} />
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900">
                                        Manage Users
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        View customer accounts and update user information.
                                    </p>
                                </button>

                                <Link
                                    href="/admin/orders"
                                    className="rounded-2xl border bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-4 inline-flex rounded-xl bg-green-100 p-3 text-green-600">
                                        <ShoppingBag size={25} />
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900">
                                        Manage Orders
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        View customer orders and update delivery status.
                                    </p>
                                </Link>
                            </div>
                        </section>
                    )}

                    {/* Product Management */}
                    {activeTab === "products" && (
                        <section>
                            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-gray-900">
                                        Product Management
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Add, edit and delete products and manage inventory.
                                    </p>
                                </div>

                                <button
                                    onClick={() => {
                                        setProductForm(emptyProduct);
                                        setEditingProductId(null);
                                        setShowProductForm(true);
                                    }}
                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"
                                >
                                    <Plus size={19} />
                                    Add Product
                                </button>
                            </div>

                            {/* Product Stock Summary */}
                            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-xl border bg-white p-5">
                                    <p className="text-sm text-gray-500">In Stock</p>
                                    <p className="mt-2 text-2xl font-extrabold text-green-600">
                                        {inStockProducts.length}
                                    </p>
                                </div>

                                <div className="rounded-xl border bg-white p-5">
                                    <p className="text-sm text-gray-500">Low Stock</p>
                                    <p className="mt-2 text-2xl font-extrabold text-amber-600">
                                        {lowStockProducts.length}
                                    </p>
                                </div>

                                <div className="rounded-xl border bg-white p-5">
                                    <p className="text-sm text-gray-500">Out of Stock</p>
                                    <p className="mt-2 text-2xl font-extrabold text-red-600">
                                        {outOfStockProducts.length}
                                    </p>
                                </div>
                            </div>

                            {/* Search and Filter */}
                            <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
                                <div className="flex items-center gap-3 rounded-xl border bg-white px-4">
                                    <Search size={19} className="text-gray-400" />

                                    <input
                                        value={productSearch}
                                        onChange={(e) => setProductSearch(e.target.value)}
                                        placeholder="Search product name or category..."
                                        className="w-full py-3 outline-none"
                                    />
                                </div>

                                <select
                                    value={stockFilter}
                                    onChange={(e) =>
                                        setStockFilter(e.target.value as StockFilter)
                                    }
                                    className="rounded-xl border bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                >
                                    <option value="all">All Products</option>
                                    <option value="in-stock">In Stock</option>
                                    <option value="low-stock">Low Stock</option>
                                    <option value="out-of-stock">Out of Stock</option>
                                </select>
                            </div>

                            {/* Product Form */}
                            {showProductForm && (
                                <div className="mb-7 rounded-2xl border bg-white p-6 shadow-sm">
                                    <div className="mb-5 flex items-center justify-between">
                                        <h3 className="text-lg font-bold">
                                            {editingProductId !== null
                                                ? "Edit Product"
                                                : "Add New Product"}
                                        </h3>

                                        <button
                                            onClick={() => {
                                                setShowProductForm(false);
                                                setEditingProductId(null);
                                                setProductForm(emptyProduct);
                                            }}
                                            className="text-gray-400 hover:text-gray-700"
                                            aria-label="Close product form"
                                        >
                                            <X size={22} />
                                        </button>
                                    </div>

                                    <form
                                        onSubmit={handleProductSubmit}
                                        className="grid gap-4 sm:grid-cols-2"
                                    >
                                        <input
                                            required
                                            placeholder="Product name"
                                            value={productForm.name}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    name: e.target.value,
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />

                                        <select
                                            value={productForm.category}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    category: e.target.value,
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        >
                                            <option>Electronics</option>
                                            <option>Fashion</option>
                                            <option>Accessories</option>
                                            <option>Lifestyle</option>
                                        </select>

                                        <input
                                            required
                                            type="number"
                                            min="1"
                                            placeholder="Price"
                                            value={productForm.price || ""}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    price: Number(e.target.value),
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />

                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Old price"
                                            value={productForm.oldPrice || ""}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    oldPrice: Number(e.target.value),
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />

                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            step="1"
                                            placeholder="Stock quantity"
                                            value={productForm.stock}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    stock: Number(e.target.value),
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />

                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Reviews count"
                                            value={productForm.reviews}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    reviews: Number(e.target.value),
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />

                                        <input
                                            required
                                            placeholder="Product image URL"
                                            value={productForm.image}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    image: e.target.value,
                                                })
                                            }
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500 sm:col-span-2"
                                        />

                                        <textarea
                                            placeholder="Product description"
                                            value={productForm.description}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    description: e.target.value,
                                                })
                                            }
                                            rows={3}
                                            className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500 sm:col-span-2"
                                        />

                                        <button
                                            type="submit"
                                            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700 sm:col-span-2"
                                        >
                                            <Save size={18} />
                                            {editingProductId !== null
                                                ? "Update Product"
                                                : "Save Product"}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {/* Product Table */}
                            <div className="overflow-x-auto rounded-2xl border bg-white">
                                <table className="w-full min-w-[950px] text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500">
                                        <tr>
                                            <th className="px-5 py-4">Product</th>
                                            <th className="px-5 py-4">Category</th>
                                            <th className="px-5 py-4">Price</th>
                                            <th className="px-5 py-4">Stock Adjustment</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {filteredProducts.map((product) => {
                                            const stock = getStock(product);

                                            return (
                                                <tr key={product.id}>
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <img
                                                                src={product.image}
                                                                alt={product.name}
                                                                className="h-12 w-12 rounded-lg object-cover"
                                                            />

                                                            <span className="font-semibold text-gray-800">
                                                                {product.name}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-5 py-4 text-gray-600">
                                                        {product.category}
                                                    </td>

                                                    <td className="px-5 py-4 font-semibold">
                                                        ₹{product.price.toLocaleString("en-IN")}
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    adjustStock(
                                                                        product.id,
                                                                        -1,
                                                                        "Manual stock reduction"
                                                                    )
                                                                }
                                                                disabled={stock <= 0}
                                                                className="flex h-8 w-8 items-center justify-center rounded-lg border font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                                title="Decrease stock"
                                                            >
                                                                −
                                                            </button>

                                                            <span className="min-w-8 text-center font-bold text-gray-900">
                                                                {stock}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    adjustStock(
                                                                        product.id,
                                                                        1,
                                                                        "Manual stock addition"
                                                                    )
                                                                }
                                                                className="flex h-8 w-8 items-center justify-center rounded-lg border font-bold text-green-600 hover:bg-green-50"
                                                                title="Increase stock"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-bold ${stock <= 0
                                                                ? "bg-red-100 text-red-700"
                                                                : stock <= LOW_STOCK_LIMIT
                                                                    ? "bg-amber-100 text-amber-700"
                                                                    : "bg-green-100 text-green-700"
                                                                }`}
                                                        >
                                                            {stock <= 0
                                                                ? "Out of Stock"
                                                                : stock <= LOW_STOCK_LIMIT
                                                                    ? "Low Stock"
                                                                    : "In Stock"}
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => editProduct(product)}
                                                                className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                                                                aria-label="Edit product"
                                                            >
                                                                <Pencil size={17} />
                                                            </button>

                                                            <button
                                                                onClick={() => deleteProduct(product.id)}
                                                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                                                aria-label="Delete product"
                                                            >
                                                                <Trash2 size={17} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>

                                {filteredProducts.length === 0 && (
                                    <p className="p-8 text-center text-gray-500">
                                        No products found.
                                    </p>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Inventory Transaction History */}
                    {activeTab === "inventory-history" && (
                        <section>
                            <div className="mb-7">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                                        <History size={25} />
                                    </div>

                                    <div>
                                        <h2 className="text-2xl font-extrabold text-gray-900">
                                            Inventory Transaction History
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Monitor stock additions, reductions and product stock changes.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* History Summary */}
                            {/* History Summary */}
                            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-2xl border bg-white p-5">
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <History size={18} />
                                        <p className="text-sm font-semibold">
                                            Total Transactions
                                        </p>
                                    </div>

                                    <p className="mt-3 text-3xl font-extrabold text-gray-900">
                                        {filteredHistory.length}
                                    </p>
                                </div>

                                <div className="rounded-2xl border bg-white p-5">
                                    <div className="flex items-center gap-2 text-green-600">
                                        <TrendingUp size={18} />
                                        <p className="text-sm font-semibold">
                                            Stock Added
                                        </p>
                                    </div>

                                    <p className="mt-3 text-3xl font-extrabold text-green-600">
                                        +{filteredStockAdded.toLocaleString("en-IN")}
                                    </p>
                                </div>

                                <div className="rounded-2xl border bg-white p-5">
                                    <div className="flex items-center gap-2 text-red-600">
                                        <TrendingDown size={18} />
                                        <p className="text-sm font-semibold">
                                            Stock Removed
                                        </p>
                                    </div>

                                    <p className="mt-3 text-3xl font-extrabold text-red-600">
                                        {filteredStockRemoved.toLocaleString("en-IN")}
                                    </p>
                                </div>
                            </div>

                            {/* Search */}
                            {/* Inventory History Filters */}
                            <div className="mb-5 rounded-2xl border bg-white p-5 shadow-sm">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="font-bold text-gray-900">
                                        Search & Filter Transactions
                                    </h3>

                                    <button
                                        onClick={() => {
                                            setHistorySearch("");
                                            setHistoryType("all");
                                            setHistoryStartDate("");
                                            setHistoryEndDate("");
                                        }}
                                        className="text-sm font-semibold text-indigo-600 hover:underline"
                                    >
                                        Clear Filters
                                    </button>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    {/* Search */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-600">
                                            Search Product, Order ID or Reason
                                        </label>

                                        <div className="flex items-center gap-3 rounded-xl border px-4">
                                            <Search size={19} className="text-gray-400" />

                                            <input
                                                value={historySearch}
                                                onChange={(e) => setHistorySearch(e.target.value)}
                                                placeholder="Search product name or order ID..."
                                                className="w-full py-3 outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Transaction Type */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-600">
                                            Transaction Type
                                        </label>

                                        <select
                                            value={historyType}
                                            onChange={(e) =>
                                                setHistoryType(
                                                    e.target.value as "all" | "added" | "removed"
                                                )
                                            }
                                            className="w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                        >
                                            <option value="all">All Transactions</option>
                                            <option value="added">Stock Added</option>
                                            <option value="removed">Stock Removed</option>
                                        </select>
                                    </div>

                                    {/* Start Date */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-600">
                                            From Date
                                        </label>

                                        <input
                                            type="date"
                                            value={historyStartDate}
                                            max={historyEndDate || undefined}
                                            onChange={(e) => setHistoryStartDate(e.target.value)}
                                            className="w-full rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />
                                    </div>

                                    {/* End Date */}
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-600">
                                            To Date
                                        </label>

                                        <input
                                            type="date"
                                            value={historyEndDate}
                                            min={historyStartDate || undefined}
                                            onChange={(e) => setHistoryEndDate(e.target.value)}
                                            className="w-full rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                {/* Export and Print */}
                                <div className="mt-5 flex flex-wrap gap-3 border-t pt-4">
                                    <button
                                        onClick={exportHistoryCSV}
                                        className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white hover:bg-green-700"
                                    >
                                        <TrendingDown size={17} />
                                        Export CSV
                                    </button>

                                    <button
                                        onClick={printInventoryHistory}
                                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                                    >
                                        <History size={17} />
                                        Print Report
                                    </button>
                                </div>
                            </div>

                            {/* History Table */}
                            <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
                                <table className="w-full min-w-[950px] text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500">
                                        <tr>
                                            <th className="px-5 py-4">Product</th>
                                            <th className="px-5 py-4">Previous Stock</th>
                                            <th className="px-5 py-4">Change</th>
                                            <th className="px-5 py-4">New Stock</th>
                                            <th className="px-5 py-4">Reason</th>
                                            <th className="px-5 py-4">Date & Time</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {filteredHistory.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50">
                                                <td className="px-5 py-4">
                                                    <p className="font-bold text-gray-800">
                                                        {item.productName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Product ID: {item.productId}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-semibold text-gray-600">
                                                    {item.previousStock}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1 font-extrabold ${item.change > 0
                                                            ? "text-green-600"
                                                            : "text-red-600"
                                                            }`}
                                                    >
                                                        {item.change > 0 ? (
                                                            <TrendingUp size={16} />
                                                        ) : (
                                                            <TrendingDown size={16} />
                                                        )}

                                                        {item.change > 0 ? "+" : ""}
                                                        {item.change}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 font-bold text-gray-900">
                                                    {item.newStock}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {item.reason}
                                                </td>

                                                <td className="px-5 py-4 text-gray-500">
                                                    <div className="flex items-center gap-2">
                                                        <Clock size={15} />
                                                        {new Date(item.createdAt).toLocaleString("en-IN")}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {filteredHistory.length === 0 && (
                                    <div className="p-12 text-center">
                                        <Package
                                            size={42}
                                            className="mx-auto text-gray-300"
                                        />

                                        <h3 className="mt-4 font-bold text-gray-800">
                                            No transactions found
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Stock changes will appear here when you update inventory.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* User Management */}
                    {activeTab === "users" && (
                        <section>
                            <div className="mb-7">
                                <h2 className="text-2xl font-extrabold text-gray-900">
                                    User Management
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    View and manage registered accounts.
                                </p>
                            </div>

                            {/* Search */}
                            <div className="mb-5 flex items-center gap-3 rounded-xl border bg-white px-4">
                                <Search size={19} className="text-gray-400" />

                                <input
                                    value={userSearch}
                                    onChange={(e) => setUserSearch(e.target.value)}
                                    placeholder="Search by name or email..."
                                    className="w-full py-3 outline-none"
                                />
                            </div>

                            {/* Edit User Form */}
                            {editingUserId !== null && (
                                <form
                                    onSubmit={handleUserUpdate}
                                    className="mb-7 grid gap-4 rounded-2xl border bg-white p-6 sm:grid-cols-2"
                                >
                                    <h3 className="text-lg font-bold sm:col-span-2">
                                        Edit User Details
                                    </h3>

                                    <input
                                        required
                                        value={userForm.name}
                                        onChange={(e) =>
                                            setUserForm({
                                                ...userForm,
                                                name: e.target.value,
                                            })
                                        }
                                        placeholder="Full name"
                                        className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                    />

                                    <input
                                        required
                                        type="email"
                                        value={userForm.email}
                                        onChange={(e) =>
                                            setUserForm({
                                                ...userForm,
                                                email: e.target.value,
                                            })
                                        }
                                        placeholder="Email address"
                                        className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                    />

                                    <select
                                        value={userForm.role}
                                        onChange={(e) =>
                                            setUserForm({
                                                ...userForm,
                                                role: e.target.value as "user" | "admin",
                                            })
                                        }
                                        className="rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                                    >
                                        <option value="user">Customer</option>
                                        <option value="admin">Admin</option>
                                    </select>

                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white hover:bg-indigo-700"
                                        >
                                            <Save size={17} />
                                            Save Changes
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setEditingUserId(null)}
                                            className="rounded-xl border px-4 py-3 text-gray-600 hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Users Table */}
                            <div className="overflow-x-auto rounded-2xl border bg-white">
                                <table className="w-full min-w-[700px] text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500">
                                        <tr>
                                            <th className="px-5 py-4">User</th>
                                            <th className="px-5 py-4">Email</th>
                                            <th className="px-5 py-4">Role</th>
                                            <th className="px-5 py-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {filteredUsers.map((user) => (
                                            <tr key={user.id}>
                                                <td className="px-5 py-4 font-semibold text-gray-800">
                                                    {user.name}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {user.email}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-bold ${user.role === "admin"
                                                            ? "bg-purple-100 text-purple-700"
                                                            : "bg-green-100 text-green-700"
                                                            }`}
                                                    >
                                                        {user.role === "admin"
                                                            ? "Admin"
                                                            : "Customer"}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => editUser(user)}
                                                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                                                            aria-label="Edit user"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => deleteUser(user.id)}
                                                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                                            aria-label="Delete user"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {filteredUsers.length === 0 && (
                                    <p className="p-8 text-center text-gray-500">
                                        No users found.
                                    </p>
                                )}
                            </div>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}
