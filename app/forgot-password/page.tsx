
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, LockKeyhole, Mail, Eye, EyeOff } from "lucide-react";

interface UserAccount {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
}

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleResetPassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const savedUsers = localStorage.getItem("cartly-users");
      const users: UserAccount[] = savedUsers
        ? JSON.parse(savedUsers)
        : [];

      const userExists = users.some(
        (user) => user.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (!userExists) {
        setError("No account found with this email address.");
        return;
      }

      const updatedUsers = users.map((user) =>
        user.email.toLowerCase() === email.trim().toLowerCase()
          ? { ...user, password }
          : user
      );

      localStorage.setItem("cartly-users", JSON.stringify(updatedUsers));

      setMessage("Password reset successfully! Redirecting to login...");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setError("Unable to reset password. Please try again.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-5 py-12">

      <div className="w-full max-w-md">

        {/* Logo */}
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="rounded-xl bg-indigo-600 p-2 text-white shadow-lg">
            <ShoppingBag size={25} />
          </div>

          <span className="text-3xl font-extrabold text-gray-900">
            Cartly<span className="text-indigo-600">.</span>
          </span>
        </Link>

        {/* Reset Password Card */}
        <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-indigo-100/50">

          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <LockKeyhole size={30} />
            </div>

            <h1 className="text-2xl font-extrabold text-gray-900">
              Forgot Password?
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Enter your registered email and create a new password.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-5">

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                <Mail size={19} className="text-gray-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                New Password
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                <LockKeyhole size={19} className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-indigo-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Confirm New Password
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                <LockKeyhole size={19} className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            {/* Success */}
            {message && (
              <p className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-600">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-3.5 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
            >
              Reset Password
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              Back to Login
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 Cartly. All rights reserved.
        </p>
      </div>
    </main>
  );
}
