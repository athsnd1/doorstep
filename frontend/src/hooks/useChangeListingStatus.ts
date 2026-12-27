import { useAuth } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import api from "@/config/api";

export function useChangeListingStatus() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      listingId: string;
      decision: "approved" | "rejected";
      rejectionReason?: string;
    }) => {
      const { listingId, ...body } = input;
      const token = await getToken();
      await api.patch(`/api/listings/admin/${listingId}/status`, body, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onMutate: () => ({ toastId: toast.loading("Updating listing...") }),
    onSuccess: (_d, _i, context) => {
      toast.success("Listing updated", { id: context?.toastId });
    },
    onError: (error, _i, context) => {
      const message = isAxiosError(error)
        ? (error.response?.data?.message ?? error.message)
        : error.message;
      toast.error(message, { id: context?.toastId });
    },
    onSettled: () => {
      queryClient.invalidateQueries();
    },
  });
}