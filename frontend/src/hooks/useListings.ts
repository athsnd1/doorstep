import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../config/api";
import { getErrorMessage } from "../lib/errors";
import type {
  CreateListingInput,
  CreateListingResponse,
  PendingListing,
  ReviewListingInput,
  MyListing, ApprovalStatus, UpdateListingInput,
  ListingDetail, BrowseFilters, BrowseResponse, BrowseListing
} from "../types/listings";
import { isAxiosError } from "axios";
import { BROWSE_PAGE_SIZE } from "../config/listing";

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

export function usePendingListings() {
  return useQuery({
    queryKey: ["listings", "pending"],
    queryFn: async () => {
      const { data } = await api.get<PendingListing[]>(
        "/api/listings/admin/pending"
      );
      return data;
    },
  });
}

export function useReviewListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      listingId,
      decision,
      rejectionReason,
    }: ReviewListingInput) => {
      const { data } = await api.patch(
        `/api/listings/admin/${listingId}/review`,
        { decision, rejectionReason }
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Saving decision...") }),
    onSuccess: (_data, vars, ctx) => {
      toast.success(
        vars.decision === "approved" ? "Listing approved" : "Listing rejected",
        { id: ctx?.toastId }
      );
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not save decision"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useMyListings() {
  return useQuery({
    queryKey: ["listings", "mine"],
    queryFn: async () => {
      const { data } = await api.get<MyListing[]>("/api/listings/mine");
      return data;
    },
  });
}

export function useUpdateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ listingId, changes }: UpdateListingInput) => {
      const { data } = await api.patch<{
        id: string;
        verificationStatus: ApprovalStatus;
      }>(`/api/listings/${listingId}`, changes);
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Saving...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Changes saved", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not save changes"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      const { data } = await api.delete<{ id: string }>(
        `/api/listings/${listingId}`
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Deleting listing...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Listing deleted", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not delete listing"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useListing(listingId: string | undefined) {
  return useQuery({
    queryKey: ["listings", "detail", listingId],
    queryFn: async () => {
      const { data } = await api.get<ListingDetail>(
        `/api/listings/${listingId}`
      );
      return data;
    },
    enabled: Boolean(listingId),
    // A missing listing will not appear on a retry, so do not wait for one
    retry: (count, error) =>
      !(isAxiosError(error) && error.response?.status === 404) && count < 2,
  });
}

export function useBrowseListings(filters: BrowseFilters) {
  return useQuery({
    queryKey: ["listings", "browse", filters],
    queryFn: async () => {
      const { data } = await api.get<BrowseResponse>("/api/listings", {
        params: {
          q: filters.q.trim() || undefined,
          type: filters.type || undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          amenities: filters.amenities.length
            ? filters.amenities.join(",")
            : undefined,
          page: filters.page,
          pageSize: BROWSE_PAGE_SIZE,
          campus: filters.campus || undefined,
        },
      });
      return data;
    },
    // Keep showing the current results while the next page or filter loads
    placeholderData: keepPreviousData,
  });
}

export function useSavedListings() {
  return useQuery({
    queryKey: ["listings", "saved"],
    queryFn: async () => {
      const { data } = await api.get<BrowseListing[]>("/api/listings/saved");
      return data;
    },
  });
}

export function useToggleSave() {
  const queryClient = useQueryClient();

  return useMutation({
    // `saved` is the state the student wants, not the current one
    mutationFn: async ({
      listingId,
      saved,
    }: {
      listingId: string;
      saved: boolean;
    }) => {
      if (saved) {
        await api.post(`/api/listings/${listingId}/save`);
      } else {
        await api.delete(`/api/listings/${listingId}/save`);
      }
      return { listingId, saved };
    },
    // Flip the heart straight away. A refetch after the request corrects it
    // if the request failed.
    onMutate: async ({ listingId, saved }) => {
      await queryClient.cancelQueries({ queryKey: ["listings"] });

      queryClient.setQueriesData<BrowseResponse>(
        { queryKey: ["listings", "browse"] },
        (old) =>
          old && {
            ...old,
            items: old.items.map((item) =>
              item.id === listingId ? { ...item, isSaved: saved } : item
            ),
          }
      );

      queryClient.setQueriesData<ListingDetail>(
        { queryKey: ["listings", "detail", listingId] },
        (old) => old && { ...old, isSaved: saved }
      );

      if (!saved) {
        queryClient.setQueriesData<BrowseListing[]>(
          { queryKey: ["listings", "saved"] },
          (old) => old?.filter((item) => item.id !== listingId)
        );
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not update saved listings"));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useAddListingImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      listingId,
      files,
    }: {
      listingId: string;
      files: File[];
    }) => {
      const form = new FormData();
      for (const file of files) form.append("images", file);

      const { data } = await api.post<{
        id: string;
        verificationStatus: ApprovalStatus;
      }>(`/api/listings/${listingId}/images`, form);
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Uploading photos...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Photos added", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not upload photos"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useRemoveListingImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      listingId,
      imageId,
    }: {
      listingId: string;
      imageId: string;
    }) => {
      const { data } = await api.delete(
        `/api/listings/${listingId}/images/${imageId}`
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Removing photo...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Photo removed", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not remove photo"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useSetCoverImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      listingId,
      imageId,
    }: {
      listingId: string;
      imageId: string;
    }) => {
      const { data } = await api.patch(
        `/api/listings/${listingId}/images/${imageId}/cover`
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Updating cover...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Cover photo updated", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      toast.error(getErrorMessage(err, "Could not update the cover"), {
        id: ctx?.toastId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}