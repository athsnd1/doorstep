import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../config/api.ts";
import type {
  PendingApplication,
  DocumentLink,
  ReviewApplicationInput,
  MyVerificationStatus,
} from "../types/verification.ts";
import { isAxiosError } from "axios";
import type { SubmitApplicationInput } from "../types/verification.ts";


export function usePendingApplications() {
  return useQuery({
    queryKey: ["verification", "pending"],
    queryFn: async () => {
      const { data } = await api.get<PendingApplication[]>(
        "/api/verification/admin/pending"
      );
      return data;
    },
  });
}

// Called on click, never cached: the link expires after 60 seconds
export function useOpenDocument() {
  return useMutation({
    mutationFn: async (documentId: string) => {
      const { data } = await api.get<DocumentLink>(
        `/api/verification/admin/documents/${documentId}/url`
      );
      return data;
    },
    onError: () => toast.error("Could not open document"),
  });
}

export function useReviewApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      applicationId,
      decision,
      rejectionReason,
    }: ReviewApplicationInput) => {
      const { data } = await api.patch(
        `/api/verification/admin/${applicationId}/review`,
        { decision, rejectionReason }
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Saving decision...") }),
    onSuccess: (_data, vars, ctx) => {
      toast.success(
        vars.decision === "approved"
          ? "Application approved"
          : "Application rejected",
        { id: ctx?.toastId }
      );
    },
    onError: (err, _vars, ctx) => {
      toast.error("Could not save decision", { id: ctx?.toastId });
      console.error(err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["verification", "pending"] });
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    },
  });
}

export function useSubmitApplication() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (input: SubmitApplicationInput) => {
      const form = new FormData();

      const fields = [
        "phone",
        "agencyName",
        "agencyAddress",
        "agencyPhone",
        "propertyAddress",
        "authorizationDetails",
      ] as const;

      for (const key of fields) {
        const value = input[key]?.trim();
        if (value) form.append(key, value);
      }

      // Files and types are appended in the same order, as the backend expects
      for (const doc of input.documents) {
        form.append("documents", doc.file);
        form.append("documentTypes", doc.documentType);
      }

      // No Content-Type header: the browser sets it with the multipart boundary
      const { data } = await api.post<{ id: string; status: string }>(
        "/api/verification",
        form
      );
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Submitting application...") }),
    onSuccess: (_data, _vars, ctx) => {
      toast.success("Application submitted", { id: ctx?.toastId });
    },
    onError: (err, _vars, ctx) => {
      const message =
        isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : "Could not submit application";
      toast.error(message, { id: ctx?.toastId });
      console.error(err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["verification", "me"] });
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    }
  });
}

export function useMyVerification(enabled = true) {
  return useQuery({
    queryKey: ["verification", "me"],
    queryFn: async () => {
      const { data } = await api.get<MyVerificationStatus>(
        "/api/verification/me"
      );
      return data;
    },
    enabled,
  });
}