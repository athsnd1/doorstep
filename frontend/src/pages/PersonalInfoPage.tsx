
// This page should display personal information specific to each user and relative to his/her role
// These details should of course should be fetched from the backend
// A user needs to have a phone number to be contacted, if none can be found in the backend 
// he/she should be asked to provide one here 

export default function PersonalInfoPage() {

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold">
        Personal Information
      </h2>

      <p className="text-sm text-gray-500">
        Manage your Doorstep profile details.
      </p>

      {/* Fetch and display user details from your API */}
    </div>
  )
}