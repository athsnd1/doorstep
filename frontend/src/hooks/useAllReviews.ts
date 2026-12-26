import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import api from "../config/api";
import type { ReviewWithListing } from "../types/review";

export function useAllReviews() {
  const { getToken, userId } = useAuth();

  return useQuery({
    queryKey: ["all-reviews", userId],
    enabled: !!userId,
    queryFn: async () => {
      const token = await getToken();
      const { data } = await api.get<ReviewWithListing[]>(
        "/api/listings/reviews/all",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return data;
    },
  });
}