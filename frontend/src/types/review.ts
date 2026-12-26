export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  reviewer: string;
  isMine: boolean;
};

export type RatingSummary = {
  average: number;
  count: number;
};

export type ReviewsResponse = {
  summary: RatingSummary;
  reviews: Review[];
};

export type SaveReviewInput = {
  listingId: string;
  rating: number;
  comment: string;
};

export type ReviewWithListing = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  listingId: string;
  listingTitle: string;
  reviewerFirstName: string | null;
  reviewerLastName: string | null;
  reviewerImageUrl: string | null;
};