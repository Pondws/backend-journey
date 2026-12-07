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

export const remindSchema = z.object({
  delaySeconds: z.number().int().min(5).max(86_400),
});

export type UpdateNoteType = z.infer<typeof updateNoteSchema>