import { z } from "zod";

export const uploadSchema = z.object({
  file_version: z
    .string()
    .min(1, "File version is required")
    .max(50, "File version must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "File version can only contain alphanumeric characters, dots, hyphens, and underscores"
    ),
});

export const getOtaSchema = z.object({
  file_version: z.string().optional(),
  uploaded_by: z.string().uuid("Invalid user ID format").optional(),
  page: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) return true;
        const num = parseInt(val);
        return !isNaN(num) && num > 0;
      },
      { message: "Page must be a positive integer" }
    ),
  limit: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) return true;
        const num = parseInt(val);
        return !isNaN(num) && num > 0 && num <= 100;
      },
      { message: "Limit must be a positive integer and not exceed 100" }
    ),
  uploaded_date: z
    .string()
    .optional()
    .refine(
      (date) => {
        if (!date) return true;
        return !isNaN(Date.parse(date));
      },
      { message: "Invalid date format" }
    ),
  file_name: z.string().optional(),
});

export const fileIdSchema = z.object({
  id: z.string().uuid("Invalid file ID format"),
});
