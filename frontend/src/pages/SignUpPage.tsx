import { SignUp as ClerkSignUp } from '@clerk/react';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-4">
      <ClerkSignUp routing="path" path="/sign-up" signInUrl="/login" forceRedirectUrl="/dashboard" appearance={{
        options: {
          unsafe_disableDevelopmentModeWarnings: true,
        },
      }}/>
    </div>
  );
}