import { z } from "zod";

export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "error"]),
  database: z.object({
    connected: z.boolean(),
    version: z.string().nullable(),
  }),
  error: z.string().nullable(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
