import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../config/api";
import { getErrorMessage } from "../lib/errors";
import type { ReviewsResponse, SaveReviewInput } from "../types/review";

export function useReviews(listingId: string) {
  return useQuery({
    queryKey: ["listings", "reviews", listingId],
    queryFn: async () => {
      const { data } = await api.get<ReviewsResponse>(
        `/api/listings/${listingId}/reviews`
      );
      return data;
    },
  });
}

export function useSaveReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ listingId, rating, comment }: SaveReviewInput) => {
      const { data } = await api.put(`/api/listings/${listingId}/reviews`, {
        rating,
        comment,
      });
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Saving review...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Review saved", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not save review"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      queryClient.invalidateQueries({ queryKey: ["all-reviews"] });
    },
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      const { data } = await api.delete(`/api/listings/${listingId}/reviews`);
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Deleting review...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Review deleted", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not delete review"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      queryClient.invalidateQueries({ queryKey: ["all-reviews"] });
    },
  });
}