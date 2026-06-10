import { useState, useEffect } from "react";
import { RoomCategory } from "@/lib/firestore";

const STORAGE_KEY = "ohi_custom_categories";

export function useCustomCategories() {
  const [customCategories, setCustomCategories] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setCustomCategories(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, []);

  const addCategory = (name: string): string => {
    const trimmed = name.trim();
    if (!trimmed) return "";
    setCustomCategories((prev) => {
      if (prev.includes(trimmed)) return prev;
      const next = [...prev, trimmed];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return trimmed;
  };

  const allCategories: (RoomCategory | string)[] = [
    "Whole House",
    "Exterior",
    "Living Room",
    "Kitchen",
    "Dining",
    "Bedrooms",
    "Bathrooms",
    "Laundry",
    "Garage",
    "Landscaping",
    "Budget",
    ...customCategories,
  ];

  return { customCategories, addCategory, allCategories };
}
