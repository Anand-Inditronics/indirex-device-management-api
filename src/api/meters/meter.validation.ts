import { z } from "zod";

export const getMetersSchema = z.object({
  device_id: z.string().optional(),
  ts: z.string().datetime().optional(),
  type: z.coerce.number().optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

export const getMeterByIdSchema = z.object({
  id: z.string().uuid("Invalid meter ID format"),
});
