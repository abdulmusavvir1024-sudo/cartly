
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

interface UserAccount {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
}

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const savedUsers = localStorage.getItem("cartly-users");
      const users: UserAccount[] = savedUsers
        ? JSON.parse(savedUsers)
        : [];

      if (!Array.isArray(users)) {
        setError("Unable to read saved accounts.");
        return;
      }

      const email = form.email.trim().toLowerCase();

      const existingUser = users.find(
        (user) => user.email.toLowerCase() === email
      );

      if (existingUser) {
        setError("An account with this email already exists.");
        return;
      }

      const newUser: UserAccount = {
        id: Date.now(),
        name: form.name.trim(),
        email,
        password: form.password,
        role: "user",
      };

      localStorage.setItem(
        "cartly-users",
        JSON.stringify([...users, newUser])
      );

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setError("Unable to create your account. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-100 flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

        {/* Left Branding Section */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-indigo-700 to-violet-600 p-12 text-white">

          <Link href="/" className="flex items-center gap-2">
            <ShoppingBag size={30} />
            <span className="text-3xl font-extrabold">
              Cartly<span className="text-indigo-200">.</span>
            </span>
          </Link>

          <div>
            <h1 className="text-4xl font-extrabold leading-tight">
              Your next favorite find starts here.
            </h1>

            <p className="text-indigo-100 mt-5 leading-7">
              Create your Cartly account and enjoy a simple, convenient
              shopping experience.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Discover amazing products",
                "Save your favorite items",
                "Track your orders",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <CheckCircle size={20} className="text-indigo-200" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-indigo-200 text-sm">
            © 2026 Cartly. All rights reserved.
          </p>
        </div>

        {/* Registration Form */}
        <div className="p-7 sm:p-10 md:p-12">

          <Link
            href="/"
            className="md:hidden text-2xl font-extrabold text-indigo-700"
          >
            Cartly.
          </Link>

          <div className="mt-5 md:mt-0">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Create Account
            </h2>

            <p className="text-gray-500 mt-2">
              Join Cartly and start shopping today.
            </p>
          </div>

          <form onSubmit={handleRegister} className="mt-8 space-y-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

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
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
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
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="w-full border border-gray-200 rounded-xl pl-12 pr-12 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
                />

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

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className="w-full border border-gray-200 rounded-xl pl-12 pr-12 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </p>
            )}

            {/* Success */}
            {success && (
              <p className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                {success}
              </p>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-indigo-100"
            >
              Create Account
              <ArrowRight size={19} />
            </button>

          </form>

          <p className="text-center text-gray-500 text-sm mt-7">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-indigo-600 font-bold hover:underline"
            >
              Login
            </Link>
          </p>

          <p className="text-center text-xs text-gray-400 mt-6">
            By registering, you agree to Cartly's demo terms and conditions.
          </p>

        </div>
      </div>
    </main>
  );
}
