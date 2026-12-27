import { useState } from "react";
import { useNavigate } from "react-router";
import { useUser } from "@clerk/react";
import { useMyVerification } from "../hooks/useVerification";
import { useMyProfile } from "../hooks/useProfile";
import { useCreateListing } from "../hooks/useListings";
import ImagePicker from "../components/listings/ImagePicker";
import { AMENITY_LABELS, PROPERTY_TYPE_LABELS } from "../config/listing";
import type { Amenity, ImageDraft, PropertyType } from "../types/listings";
import LoadingPage from "./LoadingPage";

const inputClass =
  "w-full rounded-xl border border-ink/20 bg-white p-3 text-sm text-ink outline-none focus:border-red";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1 block text-sm font-medium text-ink">{children}</label>
  );
}

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { user, isLoaded } = useUser();
  const { data: verification, isLoading: verificationLoading } =
    useMyVerification();
  const { data: profile } = useMyProfile();
  const { mutate, isPending } = useCreateListing();

  const [form, setForm] = useState({
    title: "",
    type: "" as PropertyType | "",
    price: "",
    bedrooms: "",
    bathrooms: "",
    neighbourhood: "",
    address: "",
    city: "",
    description: "",
  });
  const [phone, setPhone] = useState<string | null>(null);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [images, setImages] = useState<ImageDraft[]>([]);
  const [error, setError] = useState("");

  const phoneValue = phone ?? profile?.phone ?? "";

  const update =
    (key: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleAmenity = (amenity: Amenity) =>
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );

  if (!isLoaded || verificationLoading) {
    return <LoadingPage />;
  }

  const role = user?.publicMetadata?.role;

  if (role !== "agent" && role !== "landlord") {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="rounded-2xl bg-blush p-8 text-center text-ink">
          Only agents and landlords can create listings.
        </div>
      </div>
    );
  }

  const verificationStatus = verification?.application?.status;

  if (verificationStatus !== "approved") {
    const isPendingReview = verificationStatus === "pending";

    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="rounded-2xl border border-ink/15 bg-white p-8 text-center">
          <h1 className="font-grotesk text-xl font-bold text-ink">
            {isPendingReview ? "Verification under review" : "Get verified first"}
          </h1>
          <p className="mt-2 text-sm text-ink/70">
            {isPendingReview
              ? "You can create listings as soon as your verification is approved."
              : "Only verified agents and landlords can create listings."}
          </p>
          {!isPendingReview && (
            <button
              type="button"
              onClick={() => navigate(`/dashboard/${role}/verify-identity`)}
              className="mt-5 rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop"
            >
              Get verified
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const price = form.price.replace(/[,\s]/g, "");

    if (!form.title.trim()) return setError("Title is required");
    if (!form.type) return setError("Choose a property type");
    if (!price || !(Number(price) > 0)) return setError("Enter a valid rent amount");
    if (!form.neighbourhood.trim()) return setError("Area is required");
    if (!form.address.trim()) return setError("Address is required");
    if (!form.city.trim()) return setError("City is required");
    if (!phoneValue.trim()) return setError("A contact phone number is required");
    if (images.length === 0) return setError("Add at least one photo");

    mutate(
      {
        ...form,
        type: form.type,
        price,
        contactPhone: phoneValue,
        amenities,
        images,
      },
      { onSuccess: () => navigate(`/dashboard/${role}/applications`) }
    );
  };

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6">
      <header className="mb-6">
        <h1 className="font-grotesk text-2xl font-bold text-ink">
          Create a listing
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          Our team reviews every listing before it gets the Verified badge.
          Students can already see it while it is pending.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-ink/15 bg-white p-5"
      >
        <div>
          <Label>Title</Label>
          <input
            value={form.title}
            onChange={update("title")}
            maxLength={100}
            placeholder="e.g. Students Hostel Block A"
            className={inputClass}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Property type</Label>
            <select
              value={form.type}
              onChange={update("type")}
              className={inputClass}
            >
              <option value="">Choose a type</option>
              {Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Rent per year (₦)</Label>
            <input
              inputMode="numeric"
              value={form.price}
              onChange={update("price")}
              placeholder="350000"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Bedrooms (optional)</Label>
            <input
              type="number"
              min={0}
              max={20}
              value={form.bedrooms}
              onChange={update("bedrooms")}
              className={inputClass}
            />
          </div>
          <div>
            <Label>Bathrooms (optional)</Label>
            <input
              type="number"
              min={0}
              max={20}
              value={form.bathrooms}
              onChange={update("bathrooms")}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Area</Label>
            <input
              value={form.neighbourhood}
              onChange={update("neighbourhood")}
              maxLength={80}
              placeholder="e.g. Mbak Town"
              className={inputClass}
            />
          </div>
          <div>
            <Label>City</Label>
            <input
              value={form.city}
              onChange={update("city")}
              maxLength={80}
              placeholder="e.g. Uyo"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <Label>Address</Label>
          <input
            value={form.address}
            onChange={update("address")}
            maxLength={200}
            className={inputClass}
          />
        </div>

        <div>
          <Label>Description (optional)</Label>
          <textarea
            value={form.description}
            onChange={update("description")}
            maxLength={2000}
            rows={4}
            placeholder="Tell students what makes this place a good home"
            className={inputClass}
          />
        </div>

        <div>
          <Label>Amenities</Label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(AMENITY_LABELS) as Amenity[]).map((amenity) => (
              <label
                key={amenity}
                className="flex items-center gap-2 text-sm text-ink"
              >
                <input
                  type="checkbox"
                  checked={amenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                  className="h-4 w-4 accent-red"
                />
                {AMENITY_LABELS[amenity]}
              </label>
            ))}
          </div>
        </div>

        <div>
          <Label>Contact phone number</Label>
          <input
            type="tel"
            inputMode="tel"
            value={phoneValue}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0803 123 4567"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-ink/50">
            Students will call this number about the listing. It starts as your
            own number, and you can use a different one for this listing.
          </p>
        </div>

        <div>
          <Label>Photos</Label>
          <ImagePicker images={images} onChange={setImages} />
        </div>

        {error && <p className="text-sm text-red">{error}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl border-2 border-ink bg-red px-4 py-3 font-medium text-white shadow-pop disabled:opacity-50 cursor-pointer hover:scale-95 hover:shadow-none transition-all"
        >
          {isPending ? "Submitting..." : "Submit for approval"}
        </button>
      </form>
    </div>
  );
}