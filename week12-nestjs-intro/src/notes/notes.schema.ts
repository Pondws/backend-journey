import { z } from "zod";

export const createNoteSchema = z.object({
  text: z.string().trim().min(1),
});

export const updateNoteSchema = z
  .object({
    text: z.string().trim().min(1).optional(),
    done: z.boolean().optional(),
  })
  .refine((b) => Object.keys(b).length > 0, { message: "At least one field is required" });

export const idSchema = z.coerce.number().int().positive();

export const doneQuerySchema = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === "true"));

export type CreateNoteDto = z.infer<typeof createNoteSchema>;
export type UpdateNoteDto = z.infer<typeof updateNoteSchema>;