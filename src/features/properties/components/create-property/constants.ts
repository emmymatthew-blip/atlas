import {
  Building2,
  Home,
  Briefcase,
  Trees,
  MoonStar,
} from "lucide-react";

export const PROPERTY_TYPES = [
  {
    value: "APARTMENT",
    label: "Apartment",
    description: "Flats, duplexes, and multi-unit homes.",
    icon: Building2,
  },
  {
    value: "HOUSE",
    label: "House",
    description: "Detached, semi-detached, or terraced homes.",
    icon: Home,
  },
  {
    value: "OFFICE",
    label: "Office",
    description: "Workspaces, studios, and commercial suites.",
    icon: Briefcase,
  },
  {
    value: "LAND",
    label: "Land",
    description: "Plots and undeveloped land for sale or lease.",
    icon: Trees,
  },
  {
    value: "SHORT_LET",
    label: "Short Stay",
    description: "Furnished stays for nights or short trips.",
    icon: MoonStar,
  },
] as const;

export const LISTING_TYPES = [
  { value: "FOR_RENT", label: "Rent", description: "Long-term rental" },
  { value: "FOR_SALE", label: "Sale", description: "Buy outright" },
  { value: "SHORT_LET", label: "Short Stay", description: "Nightly stays" },
] as const;

export type PropertyTypeValue = (typeof PROPERTY_TYPES)[number]["value"];
export type ListingTypeValue = (typeof LISTING_TYPES)[number]["value"];

export const AMENITY_PRESETS = [
  "Parking",
  "Security",
  "Generator",
  "Borehole",
  "Gym",
  "Swimming Pool",
  "Elevator",
  "Fibre Internet",
  "Air Conditioning",
  "Furnished",
  "Prepaid Meter",
  "Water Heater",
  "CCTV",
  "Gated Estate",
] as const;

export function priceLabelForListing(listingType: ListingTypeValue): string {
  switch (listingType) {
    case "FOR_SALE":
      return "Selling price";
    case "SHORT_LET":
      return "Price per night";
    case "FOR_RENT":
    default:
      return "Price per year";
  }
}

export function priceHintForListing(listingType: ListingTypeValue): string {
  switch (listingType) {
    case "FOR_SALE":
      return "Total asking price in Naira";
    case "SHORT_LET":
      return "Nightly rate guests will see";
    case "FOR_RENT":
    default:
      return "Annual rent in Naira";
  }
}
