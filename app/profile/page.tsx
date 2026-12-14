
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import {
  User,
  Mail,
  Lock,
  Save,
  LogOut,
  ShieldCheck,
  ArrowLeft,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Home,
  Briefcase,
  Star,
  X,
  Phone,
} from "lucide-react";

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

interface UserAccount {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  addresses?: DeliveryAddress[];
}

const emptyAddress = (): DeliveryAddress => ({
  id: "",
  label: "Home",
  name: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
});

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<UserAccount | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [addressForm, setAddressForm] = useState<DeliveryAddress>(emptyAddress());
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedSession = localStorage.getItem("cartly-current-user");
      const savedUsers = localStorage.getItem("cartly-users");

      if (!savedSession || !savedUsers) {
        router.replace("/login");
        return;
      }

      const session = JSON.parse(savedSession);
      const users: UserAccount[] = JSON.parse(savedUsers);

      const account = users.find((item) => item.id === session.id);

      if (!account) {
        localStorage.removeItem("cartly-current-user");
        router.replace("/login");
        return;
      }

      setUser(account);
      setName(account.name);
      setEmail(account.email);

      // Load saved addresses or migrate the existing single address.
      let savedAddresses = account.addresses || [];

      if (savedAddresses.length === 0 && account.address) {
        savedAddresses = [{
          id: `ADDR-${Date.now()}`,
          label: "Home",
          name: account.name,
          phone: account.phone || "",
          address: account.address,
          city: account.city || "",
          state: account.state || "",
          pincode: account.pincode || "",
          isDefault: true,
        }];
      }

      setAddresses(savedAddresses);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  const handleAccountUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!user) return;

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const users: UserAccount[] = JSON.parse(
        localStorage.getItem("cartly-users") || "[]"
      );

      const duplicate = users.some(
        (item) =>
          item.id !== user.id &&
          item.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (duplicate) {
        setError("This email is already registered.");
        return;
      }

      const account = users.find((item) => item.id === user.id);

      if (!account) {
        setError("Account not found.");
        return;
      }

      let updatedPassword = account.password;

      if (currentPassword || newPassword || confirmPassword) {
        if (currentPassword !== account.password) {
          setError("Your current password is incorrect.");
          return;
        }

        if (newPassword.length < 6) {
          setError("New password must contain at least 6 characters.");
          return;
        }

        if (newPassword !== confirmPassword) {
          setError("New passwords do not match.");
          return;
        }

        updatedPassword = newPassword;
      }

      const updatedUsers = users.map((item) =>
        item.id === user.id
          ? {
              ...item,
              name: name.trim(),
              email: email.trim().toLowerCase(),
              password: updatedPassword,
              addresses,
            }
          : item
      );

      const updatedUser = updatedUsers.find(
        (item) => item.id === user.id
      )!;

      localStorage.setItem("cartly-users", JSON.stringify(updatedUsers));

      localStorage.setItem(
        "cartly-current-user",
        JSON.stringify({
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
        })
      );

      setUser(updatedUser);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Your account details have been updated!");
    } catch {
      setError("Unable to update your account.");
    }
  };

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      ...emptyAddress(),
      name: name || user?.name || "",
      phone: user?.phone || "",
      isDefault: addresses.length === 0,
    });
    setShowAddressForm(true);
    setMessage("");
    setError("");
  };

  const openEditAddress = (address: DeliveryAddress) => {
    setEditingAddressId(address.id);
    setAddressForm({ ...address });
    setShowAddressForm(true);
    setMessage("");
    setError("");
  };

  const handleAddressChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]:
        name === "phone"
          ? value.replace(/\D/g, "").slice(0, 10)
          : name === "pincode"
            ? value.replace(/\D/g, "").slice(0, 6)
            : value,
    }));
  };

  const saveAddress = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !addressForm.name.trim() ||
      !addressForm.phone.trim() ||
      !addressForm.address.trim() ||
      !addressForm.city.trim() ||
      !addressForm.state.trim() ||
      !addressForm.pincode.trim()
    ) {
      setError("Please complete all address fields.");
      return;
    }

    if (!/^\d{10}$/.test(addressForm.phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(addressForm.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    const id = editingAddressId || `ADDR-${Date.now()}`;

    const newAddress: DeliveryAddress = {
      ...addressForm,
      id,
      name: addressForm.name.trim(),
      phone: addressForm.phone.trim(),
      address: addressForm.address.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      pincode: addressForm.pincode.trim(),
      isDefault: addressForm.isDefault || addresses.length === 0,
    };

    let updatedAddresses = editingAddressId
      ? addresses.map((item) =>
          item.id === editingAddressId ? newAddress : item
        )
      : [...addresses, newAddress];

    if (newAddress.isDefault) {
      updatedAddresses = updatedAddresses.map((item) => ({
        ...item,
        isDefault: item.id === id,
      }));
    }

    setAddresses(updatedAddresses);
    setShowAddressForm(false);
    setEditingAddressId(null);
    setMessage("Address saved. Click Save Account Details to store all changes.");
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((previous) =>
      previous.map((item) => ({
        ...item,
        isDefault: item.id === id,
      }))
    );
    setMessage("Default address changed. Click Save Account Details to store it.");
  };

  const deleteAddress = (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this address?");
    if (!confirmed) return;

    setAddresses((previous) => {
      const remaining = previous.filter((item) => item.id !== id);

      if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
        remaining[0].isDefault = true;
      }

      return remaining;
    });

    setMessage("Address deleted. Click Save Account Details to store the change.");
  };

  const handleLogout = () => {
    localStorage.removeItem("cartly-current-user");
    router.push("/login");
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50 px-5 py-12">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900">My Profile</h1>
            <p className="mt-2 text-gray-500">
              Manage your Cartly account and saved delivery addresses.
            </p>
          </div>

          <div className="grid gap-7 lg:grid-cols-3">
            {/* Profile Card */}
            <div className="h-fit rounded-2xl border bg-white p-7 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                  <User size={45} />
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-gray-900">
                  {user.name}
                </h2>

                <p className="mt-1 break-all text-sm text-gray-500">
                  {user.email}
                </p>

                <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-600">
                  <ShieldCheck size={17} />
                  {user.role === "admin" ? "Administrator" : "Customer"}
                </span>
              </div>

              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="mt-7 block rounded-xl bg-indigo-600 py-3 text-center font-bold text-white hover:bg-indigo-700"
                >
                  Admin Dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 py-3 font-bold text-red-600 hover:bg-red-100"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>

            {/* Account and Address Management */}
            <div className="space-y-7 lg:col-span-2">
              <div className="rounded-2xl border bg-white p-7 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-900">
                  Account Information
                </h2>

                <form onSubmit={handleAccountUpdate} className="mt-6 space-y-5">
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      placeholder="Your email"
                    />
                  </div>

                  <div className="border-t pt-5">
                    <h3 className="font-bold text-gray-900">Change Password</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Leave these fields empty if you don't want to change your password.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>Current Password</label>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={inputClass}
                      placeholder="Current password"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>New Password</label>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={inputClass}
                      placeholder="New password"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`${inputClass} pr-12`}
                        placeholder="Confirm new password"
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

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-bold text-white hover:bg-indigo-700"
                  >
                    <Save size={19} />
                    Save Account Details
                  </button>
                </form>
              </div>

              {/* Saved Addresses */}
              <div className="rounded-2xl border bg-white p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-gray-900">
                      Saved Addresses
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Manage your Home, Office, and other delivery addresses.
                    </p>
                  </div>

                  <button
                    onClick={openAddAddress}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    <Plus size={18} />
                    Add Address
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className="mt-7 rounded-xl border-2 border-dashed border-gray-200 p-8 text-center">
                    <MapPin size={35} className="mx-auto text-gray-400" />
                    <h3 className="mt-3 font-bold text-gray-800">
                      No saved addresses
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Add an address to make checkout faster.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className={`rounded-xl border p-5 ${
                          address.isDefault
                            ? "border-indigo-300 bg-indigo-50/50"
                            : "border-gray-200"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            {address.label === "Office" ? (
                              <Briefcase size={19} className="text-indigo-600" />
                            ) : (
                              <Home size={19} className="text-indigo-600" />
                            )}

                            <span className="font-bold text-gray-900">
                              {address.label}
                            </span>

                            {address.isDefault && (
                              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                                Default
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openEditAddress(address)}
                              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                              aria-label="Edit address"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              onClick={() => deleteAddress(address.id)}
                              className="text-sm font-semibold text-red-500 hover:text-red-700"
                              aria-label="Delete address"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        <p className="mt-4 font-semibold text-gray-900">
                          {address.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                          {address.address}
                        </p>
                        <p className="text-sm text-gray-600">
                          {address.city}, {address.state} - {address.pincode}
                        </p>
                        <p className="mt-2 text-sm text-gray-600">
                          <Phone size={14} className="mr-1 inline" />
                          {address.phone}
                        </p>

                        {!address.isDefault && (
                          <button
                            onClick={() => setDefaultAddress(address.id)}
                            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            <Star size={16} />
                            Set as Default
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Address Editor */}
                {showAddressForm && (
                  <div className="mt-7 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-lg font-extrabold text-gray-900">
                        {editingAddressId ? "Edit Address" : "Add New Address"}
                      </h3>

                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        aria-label="Close address form"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <form onSubmit={saveAddress} className="mt-5 space-y-4">
                      <div>
                        <label className={labelClass}>Address Label</label>
                        <select
                          name="label"
                          value={addressForm.label}
                          onChange={handleAddressChange}
                          className={inputClass}
                        >
                          <option value="Home">Home</option>
                          <option value="Office">Office</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className={labelClass}>Full Name</label>
                        <input
                          name="name"
                          value={addressForm.name}
                          onChange={handleAddressChange}
                          className={inputClass}
                          placeholder="Recipient name"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Mobile Number</label>
                        <input
                          name="phone"
                          inputMode="numeric"
                          value={addressForm.phone}
                          onChange={handleAddressChange}
                          className={inputClass}
                          placeholder="10-digit mobile number"
                          maxLength={10}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Complete Address</label>
                        <textarea
                          name="address"
                          value={addressForm.address}
                          onChange={handleAddressChange}
                          rows={3}
                          className={inputClass}
                          placeholder="House number, street, area, landmark..."
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>City</label>
                          <input
                            name="city"
                            value={addressForm.city}
                            onChange={handleAddressChange}
                            className={inputClass}
                            placeholder="City"
                          />
                        </div>

                        <div>
                          <label className={labelClass}>State</label>
                          <input
                            name="state"
                            value={addressForm.state}
                            onChange={handleAddressChange}
                            className={inputClass}
                            placeholder="State"
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>PIN Code</label>
                        <input
                          name="pincode"
                          inputMode="numeric"
                          value={addressForm.pincode}
                          onChange={handleAddressChange}
                          className={inputClass}
                          placeholder="6-digit PIN code"
                          maxLength={6}
                        />
                      </div>

                      <label className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                        <input
                          type="checkbox"
                          checked={addressForm.isDefault}
                          onChange={(e) =>
                            setAddressForm((previous) => ({
                              ...previous,
                              isDefault: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-indigo-600"
                        />
                        Set as my default delivery address
                      </label>

                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-bold text-white hover:bg-indigo-700"
                      >
                        <Save size={18} />
                        Save Address
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                  {message}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!user) return;

                  try {
                    const users: UserAccount[] = JSON.parse(
                      localStorage.getItem("cartly-users") || "[]"
                    );

                    const updatedUsers = users.map((item) =>
                      item.id === user.id
                        ? {
                            ...item,
                            name: name.trim(),
                            email: email.trim().toLowerCase(),
                            addresses,
                          }
                        : item
                    );

                    const updatedUser = updatedUsers.find(
                      (item) => item.id === user.id
                    );

                    if (!updatedUser) {
                      setError("Account not found.");
                      return;
                    }

                    localStorage.setItem(
                      "cartly-users",
                      JSON.stringify(updatedUsers)
                    );

                    setUser(updatedUser);
                    setMessage("Your addresses have been saved successfully!");
                    setError("");
                  } catch {
                    setError("Unable to save your addresses.");
                  }
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-4 font-bold text-white hover:bg-black"
              >
                <Save size={19} />
                Save All Profile and Address Changes
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
