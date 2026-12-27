import { useAuth } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import api from "@/config/api";

type Input =
  | { id: string; action: "suspension"; suspended: boolean }
  | { id: string; action: "admin" };

export function useManageUser() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Input) => {
      const token = await getToken();
      await api.patch(
        `/api/admin/users/${input.id}/${input.action}`,
        input.action === "suspension" ? { suspended: input.suspended } : {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
    },
    onMutate: () => ({ toastId: toast.loading("Updating user...") }),
    onSuccess: (_d, _i, context) => {
      toast.success("User updated", { id: context?.toastId });
    },
    onError: (error, _i, context) => {
      const message = isAxiosError(error)
        ? (error.response?.data?.message ?? error.message)
        : error.message;
      toast.error(message, { id: context?.toastId });
    },
    onSettled: () => queryClient.invalidateQueries(),
  });
}