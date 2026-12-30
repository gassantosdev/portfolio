import { z } from "zod";

export const COMMENT_NAME_MAX = 40;
export const COMMENT_BODY_MAX = 2000;

export const submitCommentSchema = z.object({
  postId: z.string().trim().min(1).max(128),
  authorName: z
    .string()
    .optional()
    .transform((value) => {
      const trimmed = value?.trim().slice(0, COMMENT_NAME_MAX);
      return trimmed ? trimmed : null;
    }),
  // Gravado como foi escrito: quem exibe é que escapa.
  body: z
    .string()
    // Antes do corte: o formulário envia a quebra de linha como `\r\n`.
    .transform((value) => value.replace(/\r\n?/g, "\n").trim().slice(0, COMMENT_BODY_MAX).trimEnd())
    .pipe(z.string().min(3, "Comentário muito curto.")),
  website: z.string().optional(),
});

export const rejectCommentSchema = z.object({
  commentId: z.string().uuid(),
  reason: z
    .string()
    .min(3, "Motivo muito curto.")
    .max(500, "Motivo muito longo.")
    .transform((value) => value.trim()),
});
