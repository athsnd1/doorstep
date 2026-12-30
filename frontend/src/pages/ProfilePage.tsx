import { UserProfile, useUser } from "@clerk/react";
import { UserRound } from "lucide-react";
import PersonalInfoPage from "./PersonalInfoPage";
import LoadingPage from "./LoadingPage";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <LoadingPage />;

  return (
    <div className="flex justify-center p-4 md:p-6">
      <UserProfile path={`/dashboard/${user?.publicMetadata?.role}/profile`}>
        <UserProfile.Page
          label="Personal Information"
          url="personal-information"
          labelIcon={<UserRound size={16} />}
        >
          <PersonalInfoPage />
        </UserProfile.Page>
      </UserProfile>
    </div>
  );
}