"use client";

import type { Diet } from "../../lib/client/profile";

export function DietAllergenFields({
  diet,
  allergens,
  allergenText,
  onDietChange,
  onAllergenTextChange,
  allergenError,
}: {
  diet: Diet;
  allergens: string[];
  allergenText: string;
  onDietChange: (diet: Diet) => void;
  onAllergenTextChange: (text: string) => void;
  allergenError?: string;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label
          htmlFor="profile-diet"
          className="text-sm font-bold text-[#1f1f1f]"
        >
          Dietary preference
        </label>
        <select
          id="profile-diet"
          value={diet}
          onChange={(event) => onDietChange(event.target.value as Diet)}
          className="tg-input mt-2 w-full px-4 text-sm"
        >
          <option value="veg">Vegetarian</option>
          <option value="jain">Jain</option>
          <option value="eggetarian">Eggetarian</option>
          <option value="nonveg">Non-vegetarian</option>
        </select>
      </div>
      <div>
        <label
          htmlFor="profile-allergens"
          className="text-sm font-bold text-[#1f1f1f]"
        >
          Allergens <span className="font-normal text-[#6b6b6b]">(optional)</span>
        </label>
        <input
          id="profile-allergens"
          value={allergenText}
          onChange={(event) => onAllergenTextChange(event.target.value)}
          placeholder="peanut, dairy"
          className="tg-input mt-2 w-full px-4 text-sm"
          aria-invalid={Boolean(allergenError)}
          aria-describedby={allergenError ? "profile-allergens-error" : undefined}
        />
        {allergenError && (
          <p
            id="profile-allergens-error"
            className="mt-2 text-xs font-semibold text-red-700"
          >
            {allergenError}
          </p>
        )}
        {allergens.length > 0 && (
          <p className="mt-2 text-xs text-[#6b6b6b]">
            Saved: {allergens.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
