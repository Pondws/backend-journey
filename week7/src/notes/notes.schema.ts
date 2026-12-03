import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const createNoteSchema = z.object({
  text: z.string().trim().min(1).max(200),
});

export const updateNoteSchema = z
  .object({
    text: z.string().trim().min(1).max(200).optional(),
    done: z.boolean().optional(),
  })
  .refine((d) => d.text !== undefined || d.done !== undefined, {
    message: "At least one of text or done is required",
  });

export const listQuerySchema = z.object({
  done: z.enum(["true", "false"]).optional(),
});

export type UpdateNoteType = z.infer<typeof updateNoteSchema>