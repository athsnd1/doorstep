import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import api from "../config/api";
import type { MyProfile, UpdatePhoneResponse } from "../types/profile";

export function useMyProfile() {
  return useQuery({
    queryKey: ["profile", "me"],
    queryFn: async () => {
      const { data } = await api.get<MyProfile>("/api/users/me");
      return data;
    },
    // The Clerk webhook can lag just after sign-up, so retry a few times on 404
    // before giving up. Other errors are not retried.
    retry: (failureCount, error) =>
      isAxiosError(error) && error.response?.status === 404 && failureCount < 3,
    retryDelay: 1500,
  });
}

export function useUpdatePhone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (phone: string) => {
      const { data } = await api.patch<UpdatePhoneResponse>("/api/users/me", {
        phone,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    },
  });
}