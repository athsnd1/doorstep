import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../config/api";
import { getErrorMessage } from "../lib/errors";
import type {
  CreateListingInput,
  CreateListingResponse,
} from "../types/listings";

export function useCreateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateListingInput) => {
      const form = new FormData();

      const fields = [
        "title",
        "type",
        "price",
        "bedrooms",
        "bathrooms",
        "address",
        "city",
        "neighbourhood",
        "description",
        "contactPhone",
      ] as const;

      for (const key of fields) {
        const value = input[key].trim();
        if (value) form.append(key, value);
      }

      for (const amenity of input.amenities) {
        form.append("amenities", amenity);
      }

      // The first image is the cover photo, so order matters
      for (const image of input.images) {
        form.append("images", image.file);
      }

      // No Content-Type header: the browser adds it with the multipart boundary
      const { data } = await api.post<CreateListingResponse>(
        "/api/listings",
        form
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Submitting listing...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Listing submitted for approval", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not submit listing"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}