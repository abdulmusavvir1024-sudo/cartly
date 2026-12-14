
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
    Heart,
    ShoppingCart,
    User,
    Menu,
    X,
    LogOut,
    Search,
    LayoutDashboard,
} from "lucide-react";

import { useShop } from "@/context/ShopContext";

interface CurrentUser {
    id: number;
    name: string;
    email: string;
    role: "user" | "admin";
}

export default function Header() {
    const router = useRouter();
    const { wishlist, cartCount } = useShop();

    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [search, setSearch] = useState("");

    // Load logged-in user
    useEffect(() => {
        const loadUser = () => {
            try {
                const savedUser = localStorage.getItem("cartly-current-user");
                setCurrentUser(savedUser ? JSON.parse(savedUser) : null);
            } catch {
                setCurrentUser(null);
            }
        };

        loadUser();

        window.addEventListener("storage", loadUser);
        window.addEventListener("cartly-auth-change", loadUser);

        return () => {
            window.removeEventListener("storage", loadUser);
            window.removeEventListener("cartly-auth-change", loadUser);
        };
    }, []);

    // Search products
    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const searchValue = search.trim();

        if (!searchValue) {
            router.push("/products");
            return;
        }

        router.push(`/products?search=${encodeURIComponent(searchValue)}`);

        setSearch("");
        setMobileMenu(false);
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("cartly-current-user");
        setCurrentUser(null);
        setMobileMenu(false);

        window.dispatchEvent(new Event("cartly-auth-change"));

        router.push("/");
        router.refresh();
    };

    const navLinks = [
        { name: "Home", href: "/" },
        { name: "Shop", href: "/products" },
        { name: "Fashion", href: "/products?category=Fashion" },
        { name: "Electronics", href: "/products?category=Electronics" },
        { name: "Orders", href: "/orders" },
        { name: "Track Order", href: "/track-order" },
    ];

    return (
        <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md">

            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">

                {/* Logo */}
                <Link href="/" className="flex shrink-0 items-center">
                    <Image
                        src="/cartly-logo.png"
                        alt="Cartly"
                        width={160}
                        height={65}
                        priority
                        className="h-10 w-auto object-contain"
                    />
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-6 lg:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="whitespace-nowrap text-sm font-semibold text-gray-600 transition hover:text-indigo-600"
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                {/* Desktop Search */}
                <form
                    onSubmit={handleSearch}
                    className="hidden max-w-xs flex-1 items-center rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 md:flex"
                >
                    <Search size={18} className="shrink-0 text-gray-400" />

                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search products..."
                        aria-label="Search products"
                        className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                    />

                    <button
                        type="submit"
                        aria-label="Search"
                        className="rounded-lg bg-indigo-600 p-2 text-white transition hover:bg-indigo-700"
                    >
                        <Search size={16} />
                    </button>
                </form>

                {/* Desktop Right Actions */}
                <div className="hidden items-center gap-4 sm:flex">

                    {/* Wishlist */}
                    <Link
                        href="/wishlist"
                        className="relative text-gray-600 transition hover:text-pink-500"
                        aria-label="Wishlist"
                    >
                        <Heart size={22} />

                        {wishlist.length > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
                                {wishlist.length}
                            </span>
                        )}
                    </Link>

                    {/* Cart */}
                    <Link
                        href="/cart"
                        className="relative text-gray-600 transition hover:text-indigo-600"
                        aria-label="Shopping cart"
                    >
                        <ShoppingCart size={22} />

                        {cartCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {/* User Account */}
                    {currentUser ? (
                        <div className="flex items-center gap-3">

                            <div className="text-right">
                                <p className="text-xs text-gray-400">
                                    Welcome
                                </p>

                                <p className="max-w-28 truncate text-sm font-bold text-gray-800">
                                    {currentUser.name}
                                </p>
                            </div>

                            {/* Profile */}
                            <Link
                                href="/profile"
                                title="My Profile"
                                className="rounded-lg bg-gray-100 p-2 text-gray-700 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                                <User size={20} />
                            </Link>

                            {/* Admin Dashboard */}
                            {currentUser.role === "admin" && (
                                <Link
                                    href="/admin"
                                    title="Admin Dashboard"
                                    className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100"
                                >
                                    <LayoutDashboard size={20} />
                                </Link>
                            )}

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                title="Logout"
                                className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
                        >
                            <User size={17} />
                            Login
                        </Link>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setMobileMenu(!mobileMenu)}
                    className="rounded-lg p-2 text-gray-700 transition hover:bg-gray-100 sm:hidden"
                    aria-label="Toggle menu"
                >
                    {mobileMenu ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenu && (
                <div className="border-t border-gray-100 bg-white px-5 py-5 shadow-lg sm:hidden">

                    {/* Mobile Search */}
                    <form
                        onSubmit={handleSearch}
                        className="mb-5 flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 focus-within:border-indigo-400"
                    >
                        <Search size={18} className="shrink-0 text-gray-400" />

                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search products..."
                            aria-label="Search products"
                            className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none"
                        />

                        <button
                            type="submit"
                            aria-label="Search"
                            className="rounded-lg bg-indigo-600 p-2 text-white transition hover:bg-indigo-700"
                        >
                            <Search size={16} />
                        </button>
                    </form>

                    {/* Mobile Navigation */}
                    <nav className="space-y-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setMobileMenu(false)}
                                className="block rounded-lg px-3 py-3 font-semibold text-gray-700 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>

                    {/* Mobile Wishlist and Cart */}
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4">
                        <Link
                            href="/wishlist"
                            onClick={() => setMobileMenu(false)}
                            className="flex items-center justify-center gap-2 rounded-xl bg-pink-50 p-3 text-sm font-semibold text-pink-600"
                        >
                            <Heart size={18} />
                            Wishlist ({wishlist.length})
                        </Link>

                        <Link
                            href="/cart"
                            onClick={() => setMobileMenu(false)}
                            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-600"
                        >
                            <ShoppingCart size={18} />
                            Cart ({cartCount})
                        </Link>
                    </div>

                    {/* Mobile User Account */}
                    {currentUser ? (
                        <div className="mt-4 rounded-xl bg-gray-50 p-4">

                            <p className="font-bold text-gray-900">
                                {currentUser.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                {currentUser.email}
                            </p>

                            <Link
                                href="/profile"
                                onClick={() => setMobileMenu(false)}
                                className="mt-4 flex items-center gap-2 font-semibold text-indigo-600"
                            >
                                <User size={17} />
                                My Profile
                            </Link>

                            {currentUser.role === "admin" && (
                                <Link
                                    href="/admin"
                                    onClick={() => setMobileMenu(false)}
                                    className="mt-3 flex items-center gap-2 font-semibold text-indigo-600"
                                >
                                    <LayoutDashboard size={17} />
                                    Admin Dashboard
                                </Link>
                            )}

                            <button
                                onClick={handleLogout}
                                className="mt-3 flex items-center gap-2 font-semibold text-red-600"
                            >
                                <LogOut size={17} />
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            onClick={() => setMobileMenu(false)}
                            className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 p-3 font-bold text-white"
                        >
                            <User size={18} />
                            Login / Register
                        </Link>
                    )}
                </div>
            )}
        </header>
    );
}
