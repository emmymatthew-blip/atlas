export type PropertyTypeValue =
  | "APARTMENT"
  | "HOUSE"
  | "OFFICE"
  | "LAND"
  | "SHORT_LET";

export type PropertyListingTypeValue = "FOR_SALE" | "FOR_RENT" | "SHORT_LET";

/** Future AI property recommendations — shape only. */
export type PropertyRecommendation = {
  discoveryId: string;
  score: number;
  reasons: string[];
};
