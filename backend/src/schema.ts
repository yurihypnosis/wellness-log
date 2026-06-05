import { z } from "zod";

export const createLogSchema = z.object({
  logged_at: z.string().date().optional(),
  health: z.number().int().min(0).max(10),
  emotion: z.number().int().min(0).max(10),
  memo: z.string().max(2000).nullable().optional(),
});

export const updateLogSchema = createLogSchema.partial();

export type CreateLogInput = z.infer<typeof createLogSchema>;
export type UpdateLogInput = z.infer<typeof updateLogSchema>;
