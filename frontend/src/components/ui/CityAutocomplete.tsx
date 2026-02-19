"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { autocompletePlaces } from "@/lib/places";

type CityAutocompleteProps = {
  value: string;
  onChange: (value: string) => void;
  onSelect: (city: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export default function CityAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = "Type a city or state (e.g., Seattle, WA or Tokyo)",
  disabled = false,
}: CityAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const abortRef = useRef<AbortController | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch suggestions with debounce
  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    // Cancel previous request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const results = await autocompletePlaces(query, controller.signal);
      setSuggestions(results);
      setShowDropdown(results.length > 0);
      setHighlightedIndex(-1);
    } catch (error: any) {
      if (error?.name === "AbortError") return;
      console.error("Autocomplete error:", error);
      setSuggestions([]);
      setShowDropdown(false);
    }
  }, []);

  // Debounced input handler
  const handleInputChange = useCallback(
    (newValue: string) => {
      onChange(newValue);

      // Clear previous debounce
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      // Debounce for 300ms
      debounceRef.current = setTimeout(() => {
        fetchSuggestions(newValue);
      }, 300);
    },
    [onChange, fetchSuggestions]
  );

  // Handle suggestion selection
  const handleSelect = useCallback(
    (city: string) => {
      onChange(city);
      onSelect(city);
      setSuggestions([]);
      setShowDropdown(false);
      setHighlightedIndex(-1);
    },
    [onChange, onSelect]
  );

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!showDropdown || suggestions.length === 0) {
        if (e.key === "Enter") {
          onSelect(value);
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev < suggestions.length - 1 ? prev + 1 : prev
          );
          break;

        case "ArrowUp":
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
          break;

        case "Enter":
          e.preventDefault();
          if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
            handleSelect(suggestions[highlightedIndex]);
          } else {
            onSelect(value);
          }
          break;

        case "Escape":
          e.preventDefault();
          setShowDropdown(false);
          setHighlightedIndex(-1);
          break;
      }
    },
    [showDropdown, suggestions, highlightedIndex, handleSelect, onSelect, value]
  );

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <input
        type="text"
        className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900"
        placeholder={placeholder}
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />

      {showDropdown && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-auto">
          {suggestions.map((city, index) => (
            <button
              key={index}
              type="button"
              className={`w-full text-left px-3 py-2 hover:bg-gray-100 ${
                index === highlightedIndex ? "bg-gray-100" : ""
              }`}
              onClick={() => handleSelect(city)}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              <div className="text-sm font-medium">{city}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}