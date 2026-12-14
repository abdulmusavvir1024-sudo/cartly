
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

interface CartItem {
  productId: number;
  quantity: number;
}

interface ShopContextType {
  cart: CartItem[];
  wishlist: number[];
  addToCart: (productId: number, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  toggleWishlist: (productId: number) => void;
  cartCount: number;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load saved data once when the app starts
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cartly-cart");
      const savedWishlist = localStorage.getItem("cartly-wishlist");

      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      console.error("Unable to load saved Cartly data.");
    }

    setHydrated(true);
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem("cartly-cart", JSON.stringify(cart));
    localStorage.setItem("cartly-wishlist", JSON.stringify(wishlist));
  }, [cart, wishlist, hydrated]);

  const addToCart = (productId: number, quantity = 1) => {
  setCart((previous) => {
    const existing = previous.find(
      (item) => item.productId === productId
    );

    if (existing) {
      return previous.map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    }

    return [...previous, { productId, quantity }];
  });
};

  const removeFromCart = (productId: number) => {
    setCart((previous) =>
      previous.filter((item) => item.productId !== productId)
    );
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;

    setCart((previous) =>
      previous.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const toggleWishlist = (productId: number) => {
    setWishlist((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleWishlist,
        cartCount,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShop must be used inside ShopProvider");
  }

  return context;
}
