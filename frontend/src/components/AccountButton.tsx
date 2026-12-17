import { UserButton } from "@clerk/react";
import { UserRound } from "lucide-react";
import PersonalInfoPage from "../pages/PersonalInfoPage.tsx";

export function AccountButton() {
  return (
    <UserButton>
      <UserButton.UserProfilePage
        label="Personal Information"
        url="personal-information"
        labelIcon={<UserRound size={16} />}
      >
        <PersonalInfoPage />
      </UserButton.UserProfilePage>
    </UserButton>
  );
}