import { bytesToMB } from "@/lib/utils";
import * as yup from "yup";
import { nearbyFeatureOptions } from "@/config/nearbyFeatures";
const VALID_NEARBY_FEATURES = nearbyFeatureOptions.map(
  (feature) => feature.value
) as string[];

// Define valid image types as a tuple
const VALID_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/heic",
  "image/webp",
] as const;

// Define valid categories as a tuple
const VALID_CATEGORIES = [
  "Buy",
  "Rent",
  "Apartments",
  "Lands",
  "Commercial",
  "Under-Construction",
  "PGs and Hostels",
  "Trending",
] as const;

// Create proper types from the tuples
export type ImageType = typeof VALID_IMAGE_TYPES[number];
export type CategoryType = typeof VALID_CATEGORIES[number];

// File type guard for TypeScript
const isFile = (value: unknown): value is File => {
  return value instanceof File || (typeof value === 'object' && value !== null && 'size' in value && 'type' in value);
};

export const homeSchema = yup.object({
  title: yup.string()
    .min(5, "Title must be at least 5 characters")
    .max(40, "Title cannot exceed 40 characters")
    .required("Title is required"),

  country: yup.string().required("Country is required"),
  state: yup.string().required("State is required"),
  city: yup.string().required("City is required"),

  price: yup.string()
    .required("Price is required")
    .test(
      "is-valid-price",
      "Please enter a valid price (e.g. ₹1000 or 1000)",
      (value) => value ? /^₹?\d+(\.\d{1,2})?$/.test(value) : false
    ),

  sqft: yup.string()
    .required("Area is required")
    .test(
      "is-valid-sqft",
      "Please enter a valid area in square feet",
      (value) => value ? /^\d+$/.test(value) : false
    ),

  categories: yup.array()
    .of(
      yup.string()
        .oneOf([...VALID_CATEGORIES] as const)
        .required("Category is required")
    )
    .min(1, "Please select at least one category")
    .required("Categories are required"),

  images: yup.array()
    .of(
      yup.mixed<File>()
        .test(
          "is-file",
          "Please upload a valid file",
          (value) => isFile(value)
        )
        .test(
          "is-valid-type",
          "Only JPEG, PNG, JPG, HEIC or WEBP images are allowed",
          (file) => isFile(file) && VALID_IMAGE_TYPES.includes(file.type as ImageType)
        )
        .test(
          "is-valid-size",
          "Image must be less than 2MB",
          (file) => isFile(file) && bytesToMB(file.size) <= 2
        )
    )
    .min(1, "You must upload at least one image")
    .max(6, "You can upload maximum 6 images")
    .required("Images are required"),
  nearbyFeatures: yup.array()
    .of(
      yup.string()
        .oneOf(VALID_NEARBY_FEATURES)
    )
    .default([]),
});

export type HomeSchemaType = yup.InferType<typeof homeSchema>;