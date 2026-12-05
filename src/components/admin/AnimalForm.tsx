"use client";

/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 4, 2026
 *
 * This form lets admins add a new animal or edit an existing one.
 * It receives the zones through props, and the animal too when editing.
 * It checks the inputs with Zod and uploads the photo to Supabase Storage.
 * It saves the animal through our API with POST when adding or PUT when editing.
 * After saving it goes back to the dashboard, or shows an error under the input that is wrong.
 */

import { useEffect, useState } from "react";
import { z } from "zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { animalCategories, animalSchema } from "@/lib/validation/animal";
import { CONSERVATION_STATUSES } from "@/lib/animal-options";
import { MAX_PHOTO_SIZE, PHOTO_BUCKET, PHOTO_TYPES, getPhotoPath } from "@/lib/photos";

// props
export type AnimalFormAnimal = {
  id: number;
  name: string;
  species: string;
  category: string;
  description: string | null;
  diet: string | null;
  habitat: string | null;
  conservation_status: string | null;
  fun_fact: string | null;
  image_url: string | null;
  on_view_today: boolean;
  zone_id: number | null;
};

interface AnimalFormProps {
  zones: { id: number; name: string }[];
  animal?: AnimalFormAnimal;
}

// turns an empty box into null so the database stores nothing instead of ""
const emptyToNull = (value: string) => (value.trim() === "" ? null : value.trim());

const inputClass = "w-full rounded border border-border bg-surface p-2 text-foreground";

const AnimalForm = ({ zones, animal }: AnimalFormProps) => {
  const router = useRouter();
  const supabase = createClient();

  // input states
  const [name, setName] = useState(animal ? animal.name : "");
  const [species, setSpecies] = useState(animal ? animal.species : "");
  const [category, setCategory] = useState(animal ? animal.category : "");
  const [zoneId, setZoneId] = useState(animal?.zone_id ? String(animal.zone_id) : "");
  const [status, setStatus] = useState(animal?.conservation_status ?? "");
  const [diet, setDiet] = useState(animal?.diet ?? "");
  const [habitat, setHabitat] = useState(animal?.habitat ?? "");
  const [description, setDescription] = useState(animal?.description ?? "");
  const [funFact, setFunFact] = useState(animal?.fun_fact ?? "");
  const [onViewToday, setOnViewToday] = useState(animal ? animal.on_view_today : true);

  // photo states
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState(animal?.image_url ?? "");
  const [removePhoto, setRemovePhoto] = useState(false);

  // error and saving states
  const [nameError, setNameError] = useState("");
  const [speciesError, setSpeciesError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  // frees the preview of a picked photo when it changes or the form closes
  useEffect(() => {
    return () => {
      if (photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  // photo functions
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError("");

    if (!file) {
      return;
    }

    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError("Photo must be a JPG, PNG or WebP image.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError("Photo must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setRemovePhoto(false);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview("");
    setRemovePhoto(true);
  };

  // saving the animal
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNameError("");
    setSpeciesError("");
    setCategoryError("");
    setSaveError("");

    const values = {
      name: name.trim(),
      species: species.trim(),
      category: category,
      zone_id: zoneId === "" ? null : Number(zoneId),
      conservation_status: emptyToNull(status),
      diet: emptyToNull(diet),
      habitat: emptyToNull(habitat),
      description: emptyToNull(description),
      fun_fact: emptyToNull(funFact),
      on_view_today: onViewToday,
      image_url: removePhoto ? null : (animal?.image_url ?? null),
    };

    // checks the inputs with the zod schema
    const result = animalSchema.safeParse(values);

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      setNameError(errors.name ? errors.name[0] : "");
      setSpeciesError(errors.species ? errors.species[0] : "");
      setCategoryError(errors.category ? errors.category[0] : "");
      return;
    }

    setSaving(true);

    // uploads the new photo first so its link can be saved with the animal
    let uploadedPath: string | null = null;

    if (photoFile) {
      const extension = photoFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `animals/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, photoFile, { contentType: photoFile.type });

      if (uploadError) {
        setPhotoError("Could not upload the photo. Please try again.");
        setSaving(false);
        return;
      }

      uploadedPath = path;
      result.data.image_url = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
    }

    // sends the animal to our api, POST when adding and PUT when editing
    const response = await fetch(animal ? `/api/animals/${animal.id}` : "/api/animals", {
      method: animal ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    }).catch(() => null);

    if (!response || !response.ok) {
      // the animal wasn't saved, so the photo that was just uploaded is removed again
      if (uploadedPath) {
        await supabase.storage.from(PHOTO_BUCKET).remove([uploadedPath]);
      }

      const body = response ? await response.json().catch(() => null) : null;

      if (response?.status === 409) {
        setNameError(body?.error ?? "An animal with this name already exists.");
      } else {
        setSaveError(body?.error ?? "Could not save the animal. Please try again.");
      }

      setSaving(false);
      return;
    }

    // deletes the old photo if it was replaced or removed
    const oldPath = getPhotoPath(animal?.image_url);
    if (oldPath && (uploadedPath || removePhoto)) {
      await supabase.storage.from(PHOTO_BUCKET).remove([oldPath]);
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-lg border border-border bg-surface p-6 text-foreground"
    >
      {saveError && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {saveError}
        </p>
      )}

      {/* name and species inputs */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="font-medium">
            Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Snow Leopard"
            className={inputClass}
          />
          {nameError && <p className="text-sm text-red-600">{nameError}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="species" className="font-medium">
            Species
          </label>
          <input
            id="species"
            type="text"
            value={species}
            onChange={(e) => setSpecies(e.target.value)}
            placeholder="Panthera uncia"
            className={inputClass}
          />
          {speciesError && <p className="text-sm text-red-600">{speciesError}</p>}
        </div>
      </div>

      {/* category, zone and conservation status dropdowns */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="category" className="font-medium">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="">Pick a category</option>
            {animalCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {categoryError && <p className="text-sm text-red-600">{categoryError}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="zone" className="font-medium">
            Zone
          </label>
          <select
            id="zone"
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className={inputClass}
          >
            <option value="">No zone</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="font-medium">
            Conservation status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputClass}
          >
            <option value="">Not listed</option>
            {CONSERVATION_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* diet and habitat inputs */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="diet" className="font-medium">
            Diet
          </label>
          <input
            id="diet"
            type="text"
            value={diet}
            onChange={(e) => setDiet(e.target.value)}
            placeholder="Wild sheep and goats"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="habitat" className="font-medium">
            Habitat
          </label>
          <input
            id="habitat"
            type="text"
            value={habitat}
            onChange={(e) => setHabitat(e.target.value)}
            placeholder="High mountains"
            className={inputClass}
          />
        </div>
      </div>

      {/* description and fun fact inputs */}
      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="font-medium">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="funFact" className="font-medium">
          Fun fact
        </label>
        <textarea
          id="funFact"
          rows={2}
          value={funFact}
          onChange={(e) => setFunFact(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* photo input and preview */}
      <div className="flex flex-col gap-2">
        <label htmlFor="photo" className="font-medium">
          Photo
        </label>

        {photoPreview && (
          <div className="relative aspect-4/3 w-full max-w-xs overflow-hidden rounded border border-border">
            <Image
              src={photoPreview}
              alt={`Photo of ${name || "the animal"}`}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <input
            id="photo"
            type="file"
            accept={PHOTO_TYPES.join(",")}
            onChange={handlePhotoChange}
            className="text-sm file:mr-3 file:cursor-pointer file:rounded file:border file:border-border file:bg-background file:px-3 file:py-1"
          />
          {photoPreview && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="cursor-pointer rounded border border-red-600 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
            >
              Remove photo
            </button>
          )}
        </div>

        <p className="text-sm text-muted">JPG, PNG or WebP, up to 5 MB.</p>
        {photoError && <p className="text-sm text-red-600">{photoError}</p>}
      </div>

      {/* on view checkbox */}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={onViewToday}
          onChange={(e) => setOnViewToday(e.target.checked)}
          className="h-4 w-4"
        />
        <span className="font-medium">On view today</span>
      </label>

      {/* buttons */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : animal ? "Save changes" : "Add animal"}
        </button>
        <Link
          href="/admin"
          className="rounded-lg border border-border px-4 py-2 hover:bg-background"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
};

export default AnimalForm;