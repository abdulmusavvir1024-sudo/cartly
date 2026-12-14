
"use client";

import { useEffect, useState } from "react";
import {
    products as initialProducts,
    type Product,
} from "@/data/products";

const STORAGE_KEY = "cartly-products";
const UPDATE_EVENT = "cartly-products-updated";

export function useProducts() {
    const [productList, setProductList] =
        useState<Product[]>(initialProducts);

    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        const loadProducts = () => {
            try {
                const savedProducts =
                    localStorage.getItem(STORAGE_KEY);

                // First-time visitor: load all 28 products.
                if (!savedProducts) {
                    localStorage.setItem(
                        STORAGE_KEY,
                        JSON.stringify(initialProducts)
                    );

                    setProductList(initialProducts);
                    return;
                }

                const parsedProducts: Product[] =
                    JSON.parse(savedProducts);

                if (!Array.isArray(parsedProducts)) {
                    setProductList(initialProducts);
                    return;
                }

                // Only add products with IDs 9-28.
                // Existing products and admin changes are preserved.
                const additionalProducts =
                    initialProducts.filter(
                        (product) => product.id >= 9
                    );

                const existingNames = new Set(
                    parsedProducts.map((product) =>
                        product.name.trim().toLowerCase()
                    )
                );

                let nextId =
                    parsedProducts.length > 0
                        ? Math.max(
                              ...parsedProducts.map(
                                  (product) => product.id
                              )
                          ) + 1
                        : 1;

                const missingProducts: Product[] = [];

                additionalProducts.forEach((product) => {
                    const productName =
                        product.name.trim().toLowerCase();

                    if (!existingNames.has(productName)) {
                        missingProducts.push({
                            ...product,
                            id: nextId,
                        });

                        existingNames.add(productName);
                        nextId++;
                    }
                });

                const updatedProducts = [
                    ...parsedProducts,
                    ...missingProducts,
                ];

                // Save only if new products were added.
                if (missingProducts.length > 0) {
                    localStorage.setItem(
                        STORAGE_KEY,
                        JSON.stringify(updatedProducts)
                    );
                }

                setProductList(updatedProducts);
            } catch (error) {
                console.error(
                    "Unable to load Cartly products:",
                    error
                );

                setProductList(initialProducts);
            } finally {
                setHydrated(true);
            }
        };

        loadProducts();

        // Same-tab updates
        const handleProductUpdate = (event: Event) => {
            const customEvent =
                event as CustomEvent<Product[]>;

            if (Array.isArray(customEvent.detail)) {
                setProductList(customEvent.detail);
            }
        };

        // Other-tab updates
        const handleStorageChange = (
            event: StorageEvent
        ) => {
            if (event.key === STORAGE_KEY) {
                if (event.newValue) {
                    try {
                        const updated: Product[] =
                            JSON.parse(event.newValue);

                        if (Array.isArray(updated)) {
                            setProductList(updated);
                        }
                    } catch (error) {
                        console.error(
                            "Unable to sync inventory:",
                            error
                        );
                    }
                } else {
                    setProductList(initialProducts);
                }
            }
        };

        window.addEventListener(
            UPDATE_EVENT,
            handleProductUpdate
        );

        window.addEventListener(
            "storage",
            handleStorageChange
        );

        return () => {
            window.removeEventListener(
                UPDATE_EVENT,
                handleProductUpdate
            );

            window.removeEventListener(
                "storage",
                handleStorageChange
            );
        };
    }, []);

    return {
        productList,
        hydrated,
    };
}

