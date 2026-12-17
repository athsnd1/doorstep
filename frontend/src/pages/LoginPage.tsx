import { SignIn } from '@clerk/react';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-4">
      <SignIn routing="path" path="/login" signUpUrl="/sign-up" forceRedirectUrl="/dashboard"
      appearance={{
        options: {
          unsafe_disableDevelopmentModeWarnings: true,
        },
      }}/>
    </div>
  );
}