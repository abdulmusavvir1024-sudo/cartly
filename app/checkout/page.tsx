
"use client";

import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
} from "react";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

import {
    products as initialProducts,
    type Product,
} from "@/data/products";

import { useShop } from "@/context/ShopContext";

import {
    MapPin,
    User,
    Phone,
    Mail,
    CreditCard,
    Truck,
    ShieldCheck,
    ArrowLeft,
    CheckCircle,
    AlertTriangle,
    UserCheck,
    Home,
    Briefcase,
    MapPinned,
    ImageOff,
} from "lucide-react";

// -----------------------------------------
// Interfaces
// -----------------------------------------

interface DeliveryAddress {
    id: string;
    label: string;
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
}

interface SavedUser {
    id: number | string;
    name: string;
    email: string;
    role: "user" | "admin";
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    addresses?: DeliveryAddress[];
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

interface OrderItem {
    productId: number;
    productName: string;
    productImage: string;
    unitPrice: number;
    quantity: number;
    itemTotal: number;
}

interface OrderCustomer {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
}

interface CheckoutOrder {
    id: string;
    customer: OrderCustomer;
    items: OrderItem[];
    subtotal: number;
    shipping: number;
    total: number;
    paymentMethod: string;
    status: "Confirmed";
    date: string;
    stockRestored: boolean;
}

// -----------------------------------------
// Storage Keys
// -----------------------------------------

const PRODUCTS_KEY = "cartly-products";
const ORDERS_KEY = "cartly-orders";
const HISTORY_KEY = "cartly-stock-history";
const USER_KEY = "cartly-current-user";
const USERS_KEY = "cartly-users";

// -----------------------------------------
// Safe Helpers
// -----------------------------------------

const getSafeNumber = (
    value: unknown,
    fallback = 0
): number => {
    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : fallback;
};

const getSafePrice = (value: unknown): number => {
    const price = Number(value);

    if (!Number.isFinite(price) || price < 0) {
        return 0;
    }

    return price;
};

const getSafeImage = (value: unknown): string => {
    if (
        typeof value === "string" &&
        value.trim().length > 0
    ) {
        return value.trim();
    }

    return "";
};

// -----------------------------------------
// Checkout Component
// -----------------------------------------

export default function CheckoutPage() {
    const router = useRouter();

    const { cart, removeFromCart } = useShop();

    const submissionLock = useRef(false);

    // -----------------------------------------
    // Delivery Form
    // -----------------------------------------

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    // -----------------------------------------
    // Saved Addresses
    // -----------------------------------------

    const [profileLoaded, setProfileLoaded] =
        useState(false);

    const [savedAddresses, setSavedAddresses] =
        useState<DeliveryAddress[]>([]);

    const [selectedAddressId, setSelectedAddressId] =
        useState("manual");

    // -----------------------------------------
    // Payment
    // -----------------------------------------

    const [paymentMethod, setPaymentMethod] =
        useState("cod");

    // -----------------------------------------
    // Inventory
    // -----------------------------------------

    const [productList, setProductList] =
        useState<Product[]>(initialProducts);

    const [productsLoaded, setProductsLoaded] =
        useState(false);

    // -----------------------------------------
    // UI States
    // -----------------------------------------

    const [error, setError] = useState("");

    const [isPlacingOrder, setIsPlacingOrder] =
        useState(false);

    // -----------------------------------------
    // Load Customer Profile
    // -----------------------------------------

    useEffect(() => {
        try {
            const savedSession =
                localStorage.getItem(USER_KEY);

            if (!savedSession) {
                setProfileLoaded(true);
                return;
            }

            const sessionData: unknown =
                JSON.parse(savedSession);

            if (
                !sessionData ||
                typeof sessionData !== "object"
            ) {
                setProfileLoaded(true);
                return;
            }

            const session = sessionData as Record<
                string,
                unknown
            >;

            // Support sessions that store the user
            // inside a nested "user" object.
            const nestedUser =
                session.user &&
                typeof session.user === "object"
                    ? session.user as Record<string, unknown>
                    : {};

            const sessionId =
                session.id ??
                session.userId ??
                nestedUser.id;

            const sessionName =
                String(
                    session.name ??
                    nestedUser.name ??
                    ""
                );

            const sessionEmail =
                String(
                    session.email ??
                    nestedUser.email ??
                    ""
                ).trim().toLowerCase();

            // Fill available session details immediately.
            setForm((previous) => ({
                ...previous,
                name: sessionName || previous.name,
                email: sessionEmail || previous.email,
            }));

            // Load registered user records.
            const savedUsers =
                localStorage.getItem(USERS_KEY);

            if (!savedUsers) {
                setProfileLoaded(true);
                return;
            }

            const parsedUsers: unknown =
                JSON.parse(savedUsers);

            if (!Array.isArray(parsedUsers)) {
                setProfileLoaded(true);
                return;
            }

            const users =
                parsedUsers as SavedUser[];

            // Match by ID first, then by email.
            const account = users.find((item) => {
                const idMatches =
                    sessionId !== undefined &&
                    sessionId !== null &&
                    String(item.id) === String(sessionId);

                const emailMatches =
                    sessionEmail.length > 0 &&
                    String(item.email || "")
                        .trim()
                        .toLowerCase() === sessionEmail;

                return idMatches || emailMatches;
            });

            if (!account) {
                setProfileLoaded(true);
                return;
            }

            // ---------------------------------
            // Load Saved Addresses
            // ---------------------------------

            let addresses: DeliveryAddress[] =
                Array.isArray(account.addresses)
                    ? account.addresses.filter(
                        (item) =>
                            item &&
                            typeof item === "object"
                    )
                    : [];

            // Migrate old single-address profiles.
            if (
                addresses.length === 0 &&
                account.address
            ) {
                addresses = [
                    {
                        id: "legacy-address",
                        label: "Home",
                        name: account.name || "",
                        phone: account.phone || "",
                        address: account.address || "",
                        city: account.city || "",
                        state: account.state || "",
                        pincode: account.pincode || "",
                        isDefault: true,
                    },
                ];
            }

            setSavedAddresses(addresses);

            // ---------------------------------
            // Find Default Address
            // ---------------------------------

            const defaultAddress =
                addresses.find(
                    (item) => item.isDefault
                ) || addresses[0];

            if (defaultAddress) {
                setSelectedAddressId(
                    String(defaultAddress.id)
                );

                setForm({
                    name:
                        defaultAddress.name ||
                        account.name ||
                        sessionName ||
                        "",

                    email:
                        account.email ||
                        sessionEmail ||
                        "",

                    phone:
                        defaultAddress.phone ||
                        account.phone ||
                        "",

                    address:
                        defaultAddress.address || "",

                    city:
                        defaultAddress.city || "",

                    state:
                        defaultAddress.state || "",

                    pincode:
                        defaultAddress.pincode || "",
                });
            } else {
                // No saved address: use profile information.
                setSelectedAddressId("manual");

                setForm({
                    name:
                        account.name ||
                        sessionName ||
                        "",

                    email:
                        account.email ||
                        sessionEmail ||
                        "",

                    phone: account.phone || "",

                    address: account.address || "",

                    city: account.city || "",

                    state: account.state || "",

                    pincode: account.pincode || "",
                });
            }
        } catch (err) {
            console.error(
                "Unable to load saved customer details:",
                err
            );
        } finally {
            setProfileLoaded(true);
        }
    }, []);

    // -----------------------------------------
    // Load Product Inventory
    // -----------------------------------------

    useEffect(() => {
        try {
            const savedProducts =
                localStorage.getItem(PRODUCTS_KEY);

            if (savedProducts) {
                const parsedProducts: unknown =
                    JSON.parse(savedProducts);

                if (!Array.isArray(parsedProducts)) {
                    throw new Error(
                        "Invalid product inventory."
                    );
                }

                setProductList(
                    parsedProducts as Product[]
                );
            } else {
                localStorage.setItem(
                    PRODUCTS_KEY,
                    JSON.stringify(initialProducts)
                );

                setProductList(initialProducts);
            }
        } catch (err) {
            console.error(
                "Inventory loading error:",
                err
            );

            setError(
                "Unable to load product inventory."
            );
        } finally {
            setProductsLoaded(true);
        }
    }, []);

    // -----------------------------------------
    // Select Saved Delivery Address
    // -----------------------------------------

    const handleAddressSelect = (
        addressId: string
    ) => {
        setSelectedAddressId(addressId);
        setError("");

        if (addressId === "manual") {
            setForm((previous) => ({
                ...previous,
                name: "",
                phone: "",
                address: "",
                city: "",
                state: "",
                pincode: "",
            }));

            return;
        }

        const selectedAddress =
            savedAddresses.find(
                (item) =>
                    String(item.id) === addressId
            );

        if (!selectedAddress) {
            return;
        }

        setForm((previous) => ({
            ...previous,

            name:
                selectedAddress.name ||
                previous.name,

            phone:
                selectedAddress.phone || "",

            address:
                selectedAddress.address || "",

            city:
                selectedAddress.city || "",

            state:
                selectedAddress.state || "",

            pincode:
                selectedAddress.pincode || "",
        }));
    };

    // -----------------------------------------
    // Get Cart Products
    // -----------------------------------------

    const cartItems = cart.flatMap((item) => {
        const product = productList.find(
            (product) =>
                Number(product.id) ===
                Number(item.productId)
        );

        if (!product) {
            return [];
        }

        const quantity = Math.max(
            0,
            Math.floor(
                getSafeNumber(item.quantity)
            )
        );

        return [
            {
                ...product,
                price: getSafePrice(product.price),
                stock: getSafeNumber(product.stock),
                image: getSafeImage(product.image),
                quantity,
            },
        ];
    });

    // -----------------------------------------
    // Check Inventory Problems
    // -----------------------------------------

    const hasInventoryIssues =
        productsLoaded &&
        cart.some((item) => {
            const product = productList.find(
                (product) =>
                    Number(product.id) ===
                    Number(item.productId)
            );

            if (!product) {
                return true;
            }

            const stock = Number(product.stock);

            return (
                !Number.isInteger(stock) ||
                stock < 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                stock < item.quantity
            );
        });

    // -----------------------------------------
    // Calculate Prices
    // -----------------------------------------

    const subtotal = cartItems.reduce(
        (sum, item) => {
            return (
                sum +
                getSafePrice(item.price) *
                item.quantity
            );
        },
        0
    );

    const shipping =
        subtotal === 0 || subtotal >= 999
            ? 0
            : 99;

    const total = subtotal + shipping;

    // -----------------------------------------
    // Format INR
    // -----------------------------------------

    const formatPrice = (price: unknown) => {
        const safePrice = getSafeNumber(price);

        return `₹${safePrice.toLocaleString(
            "en-IN",
            {
                maximumFractionDigits: 2,
            }
        )}`;
    };

    // -----------------------------------------
    // Handle Form Changes
    // -----------------------------------------

    const handleChange = (
        e: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value } = e.target;

        setSelectedAddressId("manual");
        setError("");

        setForm((previous) => ({
            ...previous,

            [name]:
                name === "phone"
                    ? value
                        .replace(/\D/g, "")
                        .slice(0, 10)
                    : name === "pincode"
                        ? value
                            .replace(/\D/g, "")
                            .slice(0, 6)
                        : value,
        }));
    };

    // -----------------------------------------
    // Show Error
    // -----------------------------------------

    const showError = (message: string) => {
        setError(message);
        setIsPlacingOrder(false);

        submissionLock.current = false;
    };

    // -----------------------------------------
    // Place Order
    // -----------------------------------------

    const handlePlaceOrder = () => {
        if (submissionLock.current) {
            return;
        }

        submissionLock.current = true;

        setError("");

        if (!productsLoaded) {
            showError(
                "Please wait while inventory loads."
            );
            return;
        }

        if (cart.length === 0) {
            showError("Your cart is empty.");
            return;
        }

        // ---------------------------------
        // Validate Customer Information
        // ---------------------------------

        const customerDetails: OrderCustomer = {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode.trim(),
        };

        if (
            !customerDetails.name ||
            !customerDetails.email ||
            !customerDetails.phone ||
            !customerDetails.address ||
            !customerDetails.city ||
            !customerDetails.state ||
            !customerDetails.pincode
        ) {
            showError(
                "Please complete all delivery details."
            );
            return;
        }

        if (
            !/^\S+@\S+\.\S+$/.test(
                customerDetails.email
            )
        ) {
            showError(
                "Please enter a valid email address."
            );
            return;
        }

        if (
            !/^\d{10}$/.test(
                customerDetails.phone
            )
        ) {
            showError(
                "Enter a valid 10-digit mobile number."
            );
            return;
        }

        if (
            !/^\d{6}$/.test(
                customerDetails.pincode
            )
        ) {
            showError(
                "Enter a valid 6-digit PIN code."
            );
            return;
        }

        setIsPlacingOrder(true);

        try {
            // ---------------------------------
            // Read Latest Inventory
            // ---------------------------------

            const savedProducts =
                localStorage.getItem(PRODUCTS_KEY);

            const latestProducts: Product[] =
                savedProducts
                    ? JSON.parse(savedProducts)
                    : initialProducts;

            if (!Array.isArray(latestProducts)) {
                throw new Error(
                    "Invalid inventory data."
                );
            }

            // ---------------------------------
            // Combine Duplicate Cart Products
            // ---------------------------------

            const quantityByProduct =
                new Map<number, number>();

            cart.forEach((item) => {
                const productId = Number(
                    item.productId
                );

                const quantity = Number(
                    item.quantity
                );

                if (
                    !Number.isInteger(productId) ||
                    !Number.isInteger(quantity) ||
                    quantity < 1
                ) {
                    throw new Error(
                        "Invalid product quantity."
                    );
                }

                quantityByProduct.set(
                    productId,
                    (
                        quantityByProduct.get(
                            productId
                        ) || 0
                    ) + quantity
                );
            });

            // ---------------------------------
            // Validate Stock
            // ---------------------------------

            for (const [
                productId,
                requiredQuantity,
            ] of quantityByProduct) {
                const product =
                    latestProducts.find(
                        (item) =>
                            Number(item.id) ===
                            productId
                    );

                if (!product) {
                    showError(
                        "A product in your cart is no longer available. Please return to your cart."
                    );
                    return;
                }

                const availableStock = Number(
                    product.stock
                );

                if (
                    !Number.isInteger(availableStock) ||
                    availableStock < 0 ||
                    availableStock < requiredQuantity
                ) {
                    showError(
                        `Insufficient stock for ${product.name}. Available stock: ${
                            Number.isFinite(availableStock)
                                ? availableStock
                                : 0
                        }. Please update your cart.`
                    );
                    return;
                }

                const price = Number(product.price);

                if (
                    !Number.isFinite(price) ||
                    price < 0
                ) {
                    showError(
                        `Invalid price for ${product.name}. Please update the product price in Admin.`
                    );
                    return;
                }
            }

            // ---------------------------------
            // Create Product Snapshots
            // ---------------------------------

            const orderItems: OrderItem[] =
                Array.from(
                    quantityByProduct.entries()
                ).map(([productId, quantity]) => {
                    const product =
                        latestProducts.find(
                            (item) =>
                                Number(item.id) ===
                                productId
                        );

                    if (!product) {
                        throw new Error(
                            "Product is unavailable."
                        );
                    }

                    const unitPrice =
                        getSafePrice(product.price);

                    return {
                        productId: Number(product.id),
                        productName: product.name,
                        productImage: getSafeImage(
                            product.image
                        ),
                        unitPrice,
                        quantity,
                        itemTotal:
                            unitPrice * quantity,
                    };
                });

            // ---------------------------------
            // Calculate Order Totals
            // ---------------------------------

            const currentSubtotal =
                orderItems.reduce(
                    (sum, item) =>
                        sum + item.itemTotal,
                    0
                );

            const currentShipping =
                currentSubtotal === 0 ||
                currentSubtotal >= 999
                    ? 0
                    : 99;

            const currentTotal =
                currentSubtotal + currentShipping;

            if (!Number.isFinite(currentTotal)) {
                throw new Error(
                    "Unable to calculate the order total."
                );
            }

            // ---------------------------------
            // Generate Order ID
            // ---------------------------------

            const orderId = `ORD-${Date.now()}`;

            const createdAt =
                new Date().toISOString();

            // ---------------------------------
            // Deduct Stock
            // ---------------------------------

            const updatedProducts =
                latestProducts.map((product) => {
                    const quantity =
                        quantityByProduct.get(
                            Number(product.id)
                        ) || 0;

                    return {
                        ...product,
                        stock:
                            Number(product.stock) -
                            quantity,
                    };
                });

            // ---------------------------------
            // Load Existing Stock History
            // ---------------------------------

            const parsedHistory: unknown =
                JSON.parse(
                    localStorage.getItem(HISTORY_KEY) ||
                    "[]"
                );

            if (!Array.isArray(parsedHistory)) {
                throw new Error(
                    "Invalid inventory history."
                );
            }

            const existingHistory =
                parsedHistory as StockHistoryEntry[];

            // ---------------------------------
            // Create Stock History
            // ---------------------------------

            const newStockHistory:
                StockHistoryEntry[] =
                Array.from(
                    quantityByProduct.entries()
                ).map(([productId, quantity]) => {
                    const product =
                        latestProducts.find(
                            (item) =>
                                Number(item.id) ===
                                productId
                        );

                    if (!product) {
                        throw new Error(
                            "Unable to create inventory history."
                        );
                    }

                    const previousStock =
                        Number(product.stock);

                    const newStock =
                        previousStock - quantity;

                    return {
                        id: `stock-${Date.now()}-${productId}-${Math.random()
                            .toString(36)
                            .slice(2, 8)}`,

                        productId: Number(product.id),

                        productName: product.name,

                        change: -quantity,

                        previousStock,

                        newStock,

                        reason: `Order ${orderId}`,

                        createdAt,
                    };
                });

            // ---------------------------------
            // Create Order
            // ---------------------------------

            const order: CheckoutOrder = {
                id: orderId,

                customer: customerDetails,

                items: orderItems,

                subtotal: currentSubtotal,

                shipping: currentShipping,

                total: currentTotal,

                paymentMethod,

                status: "Confirmed",

                date: createdAt,

                stockRestored: false,
            };

            // ---------------------------------
            // Load Previous Orders
            // ---------------------------------

            const parsedOrders: unknown =
                JSON.parse(
                    localStorage.getItem(ORDERS_KEY) ||
                    "[]"
                );

            if (!Array.isArray(parsedOrders)) {
                throw new Error(
                    "Invalid order history."
                );
            }

            const existingOrders =
                parsedOrders as CheckoutOrder[];

            // ---------------------------------
            // Prepare Updated Data
            // ---------------------------------

            const updatedHistory = [
                ...newStockHistory,
                ...existingHistory,
            ];

            const updatedOrders = [
                order,
                ...existingOrders,
            ];

            // ---------------------------------
            // Save Data
            // ---------------------------------

            localStorage.setItem(
                HISTORY_KEY,
                JSON.stringify(updatedHistory)
            );

            localStorage.setItem(
                PRODUCTS_KEY,
                JSON.stringify(updatedProducts)
            );

            localStorage.setItem(
                ORDERS_KEY,
                JSON.stringify(updatedOrders)
            );

            localStorage.setItem(
                "cartly-last-order",
                JSON.stringify(order)
            );

            // ---------------------------------
            // Update Product State
            // ---------------------------------

            setProductList(updatedProducts);

            window.dispatchEvent(
                new CustomEvent(
                    "cartly-products-updated",
                    {
                        detail: updatedProducts,
                    }
                )
            );

            // ---------------------------------
            // Clear Cart
            // ---------------------------------

            for (const productId of
                quantityByProduct.keys()) {
                removeFromCart(productId);
            }

            // ---------------------------------
            // Navigate to Success Page
            // ---------------------------------

            router.push("/order-success");
        } catch (err) {
            console.error(
                "Checkout error:",
                err
            );

            showError(
                err instanceof Error
                    ? err.message
                    : "Unable to save your order. Please try again."
            );
        }
    };

    // -----------------------------------------
    // Render
    // -----------------------------------------

    return (
        <>
            <Header />

            <main className="min-h-screen bg-gray-50">

                {/* Page Header */}

                <section className="bg-gradient-to-r from-indigo-700 to-violet-600 py-12 text-white">
                    <div className="mx-auto max-w-7xl px-6">

                        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-200">
                            Almost There
                        </p>

                        <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
                            Checkout
                        </h1>

                        <p className="mt-3 text-indigo-100">
                            Complete your details and place your order.
                        </p>

                    </div>
                </section>

                {/* Checkout Content */}

                <section className="mx-auto max-w-7xl px-6 py-12">

                    {!productsLoaded ? (

                        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">

                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                            <p className="mt-4 text-gray-500">
                                Loading inventory...
                            </p>

                        </div>

                    ) : cart.length === 0 ? (

                        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">

                            <CheckCircle
                                className="mx-auto text-indigo-600"
                                size={48}
                            />

                            <h2 className="mt-5 text-2xl font-bold">
                                Your cart is empty
                            </h2>

                            <p className="mt-2 text-gray-500">
                                Add some products before checking out.
                            </p>

                            <Link
                                href="/products"
                                className="mt-6 inline-block rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white transition hover:bg-indigo-700"
                            >
                                Browse Products
                            </Link>

                        </div>

                    ) : (

                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

                            {/* Customer Details */}

                            <div className="space-y-7 lg:col-span-2">

                                {/* Delivery Details */}

                                <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">

                                    <div className="mb-7 flex items-center gap-3">

                                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                            <MapPin size={22} />
                                        </div>

                                        <div>
                                            <h2 className="text-xl font-bold">
                                                Delivery Details
                                            </h2>

                                            <p className="text-sm text-gray-500">
                                                Choose a saved address or enter new details.
                                            </p>
                                        </div>

                                    </div>

                                    {/* Saved Address Selector */}

                                    {savedAddresses.length > 0 && (

                                        <div className="mb-7 rounded-xl border border-indigo-100 bg-indigo-50/50 p-5">

                                            <div className="mb-3 flex items-center gap-2">

                                                <MapPinned
                                                    size={19}
                                                    className="text-indigo-600"
                                                />

                                                <h3 className="font-bold text-gray-900">
                                                    Choose Delivery Address
                                                </h3>

                                            </div>

                                            <select
                                                value={selectedAddressId}
                                                onChange={(e) =>
                                                    handleAddressSelect(
                                                        e.target.value
                                                    )
                                                }
                                                disabled={isPlacingOrder}
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
                                            >

                                                {savedAddresses.map(
                                                    (address) => (

                                                        <option
                                                            key={address.id}
                                                            value={String(address.id)}
                                                        >
                                                            {address.label}

                                                            {address.isDefault
                                                                ? " (Default)"
                                                                : ""}

                                                            {" - "}

                                                            {address.city}
                                                        </option>

                                                    )
                                                )}

                                                <option value="manual">
                                                    Use Another Address
                                                </option>

                                            </select>

                                            {selectedAddressId !== "manual" && (

                                                <div className="mt-4 flex items-start gap-3 rounded-lg bg-white p-4">

                                                    {savedAddresses.find(
                                                        (item) =>
                                                            String(item.id) ===
                                                            selectedAddressId
                                                    )?.label === "Office" ? (

                                                        <Briefcase
                                                            size={20}
                                                            className="mt-1 text-indigo-600"
                                                        />

                                                    ) : (

                                                        <Home
                                                            size={20}
                                                            className="mt-1 text-indigo-600"
                                                        />

                                                    )}

                                                    <div className="text-sm text-gray-600">

                                                        <p className="font-bold text-gray-900">
                                                            {
                                                                savedAddresses.find(
                                                                    (item) =>
                                                                        String(item.id) ===
                                                                        selectedAddressId
                                                                )?.name
                                                            }
                                                        </p>

                                                        <p>
                                                            {
                                                                savedAddresses.find(
                                                                    (item) =>
                                                                        String(item.id) ===
                                                                        selectedAddressId
                                                                )?.address
                                                            }
                                                        </p>

                                                        <p>
                                                            {
                                                                savedAddresses.find(
                                                                    (item) =>
                                                                        String(item.id) ===
                                                                        selectedAddressId
                                                                )?.city
                                                            }

                                                            ,{" "}

                                                            {
                                                                savedAddresses.find(
                                                                    (item) =>
                                                                        String(item.id) ===
                                                                        selectedAddressId
                                                                )?.state
                                                            }

                                                            {" - "}

                                                            {
                                                                savedAddresses.find(
                                                                    (item) =>
                                                                        String(item.id) ===
                                                                        selectedAddressId
                                                                )?.pincode
                                                            }
                                                        </p>

                                                    </div>

                                                </div>

                                            )}

                                            <Link
                                                href="/profile"
                                                className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                            >
                                                Manage Saved Addresses →
                                            </Link>

                                        </div>

                                    )}

                                    {/* Profile Notice */}

                                    {profileLoaded && (

                                        <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">

                                            <UserCheck
                                                size={20}
                                                className="mt-0.5 shrink-0 text-green-600"
                                            />

                                            <div>

                                                <p className="text-sm font-semibold text-green-800">
                                                    {selectedAddressId === "manual"
                                                        ? "Profile details loaded"
                                                        : "Saved address selected"}
                                                </p>

                                                <p className="mt-1 text-xs text-green-700">
                                                    Your available saved information has been filled in automatically. You can edit the delivery details below.
                                                </p>

                                            </div>

                                        </div>

                                    )}

                                    {/* Delivery Form */}

                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                        {[
                                            {
                                                name: "name",
                                                label: "Full Name",
                                                icon: User,
                                                placeholder: "Enter your full name",
                                                type: "text",
                                            },
                                            {
                                                name: "email",
                                                label: "Email Address",
                                                icon: Mail,
                                                placeholder: "example@email.com",
                                                type: "email",
                                            },
                                            {
                                                name: "phone",
                                                label: "Mobile Number",
                                                icon: Phone,
                                                placeholder: "10-digit mobile number",
                                                type: "tel",
                                                inputMode: "numeric" as const,
                                            },
                                            {
                                                name: "city",
                                                label: "City",
                                                icon: MapPin,
                                                placeholder: "Enter your city",
                                                type: "text",
                                            },
                                            {
                                                name: "state",
                                                label: "State",
                                                icon: MapPin,
                                                placeholder: "Enter your state",
                                                type: "text",
                                            },
                                            {
                                                name: "pincode",
                                                label: "PIN Code",
                                                icon: MapPin,
                                                placeholder: "6-digit PIN code",
                                                type: "text",
                                                inputMode: "numeric" as const,
                                            },
                                        ].map((field) => {

                                            const Icon = field.icon;

                                            return (

                                                <div key={field.name}>

                                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                        {field.label}
                                                    </label>

                                                    <div className="relative">

                                                        <Icon
                                                            size={18}
                                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                                        />

                                                        <input
                                                            type={field.type}
                                                            inputMode={field.inputMode}
                                                            name={field.name}
                                                            value={
                                                                form[
                                                                    field.name as keyof typeof form
                                                                ]
                                                            }
                                                            onChange={handleChange}
                                                            placeholder={field.placeholder}
                                                            disabled={isPlacingOrder}
                                                            autoComplete={
                                                                field.name === "name"
                                                                    ? "name"
                                                                    : field.name === "email"
                                                                        ? "email"
                                                                        : field.name === "phone"
                                                                            ? "tel"
                                                                            : "off"
                                                            }
                                                            className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
                                                        />

                                                    </div>

                                                </div>

                                            );

                                        })}

                                    </div>

                                    {/* Complete Address */}

                                    <div className="mt-5">

                                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                                            Complete Address
                                        </label>

                                        <textarea
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            rows={4}
                                            disabled={isPlacingOrder}
                                            placeholder="House number, street, area, landmark..."
                                            autoComplete="street-address"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
                                        />

                                    </div>

                                </div>

                                {/* Payment Method */}

                                <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">

                                    <div className="mb-7 flex items-center gap-3">

                                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                            <CreditCard size={22} />
                                        </div>

                                        <div>

                                            <h2 className="text-xl font-bold">
                                                Payment Method
                                            </h2>

                                            <p className="text-sm text-gray-500">
                                                Choose how you want to pay.
                                            </p>

                                        </div>

                                    </div>

                                    <div className="space-y-4">

                                        {/* COD */}

                                        <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 p-5 transition hover:border-indigo-500">

                                            <input
                                                type="radio"
                                                name="payment"
                                                value="cod"
                                                checked={
                                                    paymentMethod === "cod"
                                                }
                                                disabled={isPlacingOrder}
                                                onChange={(e) =>
                                                    setPaymentMethod(
                                                        e.target.value
                                                    )
                                                }
                                                className="accent-indigo-600"
                                            />

                                            <div className="flex-1">

                                                <p className="font-bold text-gray-900">
                                                    Cash on Delivery
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    Pay when your order arrives.
                                                </p>

                                            </div>

                                            <Truck className="text-indigo-600" />

                                        </label>

                                        {/* Online Payment */}

                                        <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 p-5 transition hover:border-indigo-500">

                                            <input
                                                type="radio"
                                                name="payment"
                                                value="online"
                                                checked={
                                                    paymentMethod === "online"
                                                }
                                                disabled={isPlacingOrder}
                                                onChange={(e) =>
                                                    setPaymentMethod(
                                                        e.target.value
                                                    )
                                                }
                                                className="accent-indigo-600"
                                            />

                                            <div className="flex-1">

                                                <p className="font-bold text-gray-900">
                                                    Online Payment (Demo)
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    Simulated payment selection. No money is charged.
                                                </p>

                                            </div>

                                            <CreditCard className="text-indigo-600" />

                                        </label>

                                    </div>

                                </div>

                            </div>

                            {/* Order Summary */}

                            <aside>

                                <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-sm">

                                    <h2 className="mb-6 text-xl font-bold">
                                        Your Order
                                    </h2>

                                    {/* Cart Products */}

                                    <div className="max-h-80 space-y-5 overflow-y-auto">

                                        {cartItems.map((item) => (

                                            <div
                                                key={item.id}
                                                className="flex gap-4"
                                            >

                                                {/* Product Image */}

                                                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">

                                                    {item.image ? (

                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            fill
                                                            sizes="64px"
                                                            className="object-cover"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display =
                                                                    "none";
                                                            }}
                                                        />

                                                    ) : (

                                                        <ImageOff
                                                            size={23}
                                                            className="text-gray-400"
                                                        />

                                                    )}

                                                </div>

                                                {/* Product Details */}

                                                <div className="min-w-0 flex-1">

                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {item.name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Quantity: {item.quantity}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Available stock: {item.stock}
                                                    </p>

                                                </div>

                                                {/* Item Price */}

                                                <p className="text-sm font-bold">
                                                    {formatPrice(
                                                        getSafePrice(item.price) *
                                                        item.quantity
                                                    )}
                                                </p>

                                            </div>

                                        ))}

                                    </div>

                                    {/* Inventory Warning */}

                                    {hasInventoryIssues && (

                                        <div className="mt-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                                            <AlertTriangle
                                                size={20}
                                                className="shrink-0 text-red-600"
                                            />

                                            <p className="text-sm text-red-700">
                                                Some cart products are unavailable or have insufficient stock. Please review your cart before ordering.
                                            </p>

                                        </div>

                                    )}

                                    {/* Price Details */}

                                    <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">

                                        <div className="flex justify-between text-gray-600">

                                            <span>Subtotal</span>

                                            <span className="font-semibold text-gray-900">
                                                {formatPrice(subtotal)}
                                            </span>

                                        </div>

                                        <div className="flex justify-between text-gray-600">

                                            <span>Shipping</span>

                                            <span className="font-semibold text-green-600">
                                                {shipping === 0
                                                    ? "FREE"
                                                    : formatPrice(shipping)}
                                            </span>

                                        </div>

                                        <div className="flex justify-between border-t border-gray-100 pt-4">

                                            <span className="font-bold text-gray-900">
                                                Total
                                            </span>

                                            <span className="text-2xl font-extrabold text-indigo-600">
                                                {formatPrice(total)}
                                            </span>

                                        </div>

                                    </div>

                                    {/* Error */}

                                    {error && (

                                        <p
                                            role="alert"
                                            className="mt-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
                                        >
                                            {error}
                                        </p>

                                    )}

                                    {/* Place Order */}

                                    <button
                                        onClick={handlePlaceOrder}
                                        disabled={
                                            !productsLoaded ||
                                            isPlacingOrder ||
                                            hasInventoryIssues
                                        }
                                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                                    >

                                        {isPlacingOrder ? (

                                            <>
                                                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                                                Processing Order...
                                            </>

                                        ) : hasInventoryIssues ? (

                                            "Resolve Stock Issues"

                                        ) : (

                                            `Place Order · ${formatPrice(total)}`

                                        )}

                                    </button>

                                    {/* Security Notice */}

                                    <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">

                                        <ShieldCheck
                                            size={17}
                                            className="text-green-600"
                                        />

                                        Demo checkout — no real payment processing

                                    </div>

                                    {/* Back to Cart */}

                                    <Link
                                        href="/cart"
                                        className="mt-5 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-indigo-600"
                                    >

                                        <ArrowLeft size={16} />

                                        Back to Cart

                                    </Link>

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
