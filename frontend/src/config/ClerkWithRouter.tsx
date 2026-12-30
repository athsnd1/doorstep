import { ClerkProvider } from "@clerk/react";
import { useNavigate } from "react-router";
import { clerkAppearance } from "./clerkAppearance";

export default function ClerkWithRouter({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  return (
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      afterSignOutUrl="/login"
      appearance={
        clerkAppearance
      }
    >
      {children}
    </ClerkProvider>
  );
}