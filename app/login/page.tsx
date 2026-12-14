
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ShoppingBag,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
} from "lucide-react";

interface UserAccount {
    id: number;
    name: string;
    email: string;
    password: string;
    role: "user" | "admin";
}

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            const savedUsers = localStorage.getItem("cartly-users");
            const users: UserAccount[] = savedUsers
                ? JSON.parse(savedUsers)
                : [];

            if (!Array.isArray(users)) {
                setError("Unable to read saved accounts.");
                setLoading(false);
                return;
            }

            // Demo admin account
            const adminEmail = "admin@cartly.com";
            const adminPassword = "admin123";

            let updatedUsers = [...users];

            const adminExists = updatedUsers.some(
                (user) => user.email.toLowerCase() === adminEmail
            );

            if (!adminExists) {
                updatedUsers.push({
                    id: 1,
                    name: "Cartly Admin",
                    email: adminEmail,
                    password: adminPassword,
                    role: "admin",
                });
            }

            localStorage.setItem("cartly-users", JSON.stringify(updatedUsers));

            const loggedInUser = updatedUsers.find(
                (user) =>
                    user.email.toLowerCase() === email.trim().toLowerCase() &&
                    user.password === password
            );

            if (!loggedInUser) {
                setError("Invalid email address or password.");
                setLoading(false);
                return;
            }

            const currentUser = {
                id: loggedInUser.id,
                name: loggedInUser.name,
                email: loggedInUser.email,
                role: loggedInUser.role,
            };

            localStorage.setItem(
                "cartly-current-user",
                JSON.stringify(currentUser)
            );
            window.dispatchEvent(new Event("cartly-auth-change"));

            router.push(
                loggedInUser.role === "admin" ? "/admin" : "/"
            );
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-100 flex items-center justify-center px-5 py-12">

            <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

                {/* Left Branding */}
                <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-indigo-700 to-violet-600 p-12 text-white">

                    <Link href="/" className="flex items-center gap-2">
                        <ShoppingBag size={30} />
                        <span className="text-3xl font-extrabold">
                            Cartly<span className="text-indigo-200">.</span>
                        </span>
                    </Link>

                    <div>
                        <h1 className="text-4xl font-extrabold leading-tight">
                            Welcome back to smarter shopping.
                        </h1>

                        <p className="text-indigo-100 mt-5 leading-7">
                            Sign in to explore products, manage your wishlist,
                            and keep track of your orders.
                        </p>

                        <div className="mt-8 flex items-center gap-3">
                            <ShieldCheck size={24} className="text-indigo-200" />
                            <span className="text-sm">
                                Your Cartly shopping experience starts here.
                            </span>
                        </div>
                    </div>

                    <p className="text-indigo-200 text-sm">
                        © 2026 Cartly. All rights reserved.
                    </p>
                </div>

                {/* Login Form */}
                <div className="p-7 sm:p-10 md:p-12">

                    <Link
                        href="/"
                        className="md:hidden text-2xl font-extrabold text-indigo-700"
                    >
                        Cartly.
                    </Link>

                    <div className="mt-5 md:mt-0">
                        <h2 className="text-3xl font-extrabold text-gray-900">
                            Welcome Back
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Enter your details to access your account.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="mt-9 space-y-6">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="example@email.com"
                                    className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-4 outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="w-full border border-gray-200 rounded-xl pl-12 pr-12 py-4 outline-none focus:ring-2 focus:ring-indigo-500"
                                />

                                <div className="text-right">
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm font-semibold text-indigo-600 hover:underline"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>


                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <p className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                                {error}
                            </p>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-indigo-100"
                        >
                            {loading ? "Signing in..." : "Login"}
                            {!loading && <ArrowRight size={19} />}
                        </button>

                    </form>

                    <p className="text-center text-gray-500 text-sm mt-8">
                        Don't have an account?{" "}
                        <Link
                            href="/register"
                            className="text-indigo-600 font-bold hover:underline"
                        >
                            Register
                        </Link>
                    </p>

                    {/* Demo Admin Credentials */}
                    <div className="mt-8 bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                        <h3 className="font-bold text-indigo-900 text-sm">
                            Demo Admin Account
                        </h3>

                        <p className="text-sm text-gray-600 mt-2">
                            Email: admin@cartly.com
                        </p>

                        <p className="text-sm text-gray-600">
                            Password: admin123
                        </p>
                    </div>

                </div>
            </div>
        </main>
    );
}
