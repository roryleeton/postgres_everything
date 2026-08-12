import { z } from "zod";

/**
 * Shape of the API's `/health` endpoint response: overall status, whether
 * the database connection succeeded (and its reported version), and an
 * error message when `status` is `"error"`.
 */
export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "error"]),
  database: z.object({
    connected: z.boolean(),
    version: z.string().nullable(),
  }),
  error: z.string().nullable(),
});

/** Inferred type of {@link HealthResponseSchema}. */
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
