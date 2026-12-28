"use client";

export function LocationFields({
  city,
  address,
  latitude,
  longitude,
  onCityChange,
  onAddressChange,
  onLatitudeChange,
  onLongitudeChange,
  errors,
}: {
  city: string;
  address: string;
  latitude: string;
  longitude: string;
  onCityChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-city" className="text-sm font-bold text-[#1f1f1f]">
            City <span className="font-normal text-[#6b6b6b]">(optional)</span>
          </label>
          <input
            id="profile-city"
            autoComplete="address-level2"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            className="tg-input mt-2 w-full px-4 text-sm"
          />
          {errors.city && (
            <p className="mt-2 text-xs font-semibold text-red-700">
              {errors.city}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="profile-address"
            className="text-sm font-bold text-[#1f1f1f]"
          >
            Delivery address <span className="font-normal text-[#6b6b6b]">(optional)</span>
          </label>
          <input
            id="profile-address"
            autoComplete="street-address"
            value={address}
            onChange={(event) => onAddressChange(event.target.value)}
            className="tg-input mt-2 w-full px-4 text-sm"
          />
          {errors.address && (
            <p className="mt-2 text-xs font-semibold text-red-700">
              {errors.address}
            </p>
          )}
        </div>
      </div>
      <div>
        <p className="text-sm font-bold text-[#1f1f1f]">
          Delivery coordinates <span className="font-normal text-[#6b6b6b]">(optional)</span>
        </p>
        <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">
          Enter both values together. Leave both blank to remove saved coordinates.
        </p>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-latitude"
              className="text-xs font-bold text-[#6b6b6b]"
            >
              Latitude
            </label>
            <input
              id="profile-latitude"
              inputMode="decimal"
              value={latitude}
              onChange={(event) => onLatitudeChange(event.target.value)}
              placeholder="-90 to 90"
              className="tg-input mt-2 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.latitude)}
            />
            {errors.latitude && (
              <p className="mt-2 text-xs font-semibold text-red-700">
                {errors.latitude}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="profile-longitude"
              className="text-xs font-bold text-[#6b6b6b]"
            >
              Longitude
            </label>
            <input
              id="profile-longitude"
              inputMode="decimal"
              value={longitude}
              onChange={(event) => onLongitudeChange(event.target.value)}
              placeholder="-180 to 180"
              className="tg-input mt-2 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.longitude)}
            />
            {errors.longitude && (
              <p className="mt-2 text-xs font-semibold text-red-700">
                {errors.longitude}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
