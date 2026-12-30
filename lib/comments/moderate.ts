import { revalidatePath } from "next/cache";
import {
  findApprovedComments,
  findComment,
  findCommentsByStatus,
  markCommentApproved,
  markCommentRejected,
} from "@/lib/comments/repository";
import type { Comment, CommentStatus, PublicComment } from "@/lib/comments/types";
import { isDatabaseConfigured } from "@/lib/db/client";
import { tryQuery } from "@/lib/db/try-query";

export type ModerationResult =
  | { ok: true; comment: Comment; alreadyProcessed?: boolean }
  | { ok: false; error: string };

export async function approveComment(
  commentId: string,
  moderatedBy: string
): Promise<ModerationResult> {
  if (!isDatabaseConfigured) {
    return { ok: false, error: "Banco de dados não configurado." };
  }

  const existing = await tryQuery("comment read", () => findComment(commentId));
  if (!existing) {
    return { ok: false, error: "Comentário não encontrado." };
  }

  if (existing.status === "approved") {
    return { ok: true, comment: existing, alreadyProcessed: true };
  }

  if (existing.status !== "pending" && existing.status !== "rejected") {
    return { ok: false, error: "Status do comentário não permite aprovação." };
  }

  const comment = await tryQuery("comment approval", () => markCommentApproved(commentId, moderatedBy));

  if (!comment) {
    return { ok: false, error: "Não foi possível aprovar o comentário." };
  }

  revalidatePath(`/blog/${comment.post_slug}`);

  return { ok: true, comment };
}

export async function rejectComment(
  commentId: string,
  reason: string,
  moderatedBy: string
): Promise<ModerationResult> {
  if (!isDatabaseConfigured) {
    return { ok: false, error: "Banco de dados não configurado." };
  }

  const trimmedReason = reason.trim();
  if (trimmedReason.length < 3) {
    return { ok: false, error: "Motivo da rejeição é obrigatório." };
  }

  const existing = await tryQuery("comment read", () => findComment(commentId));
  if (!existing) {
    return { ok: false, error: "Comentário não encontrado." };
  }

  if (existing.status === "rejected") {
    return { ok: true, comment: existing, alreadyProcessed: true };
  }

  if (existing.status !== "pending" && existing.status !== "approved") {
    return { ok: false, error: "Status do comentário não permite rejeição." };
  }

  const wasApproved = existing.status === "approved";
  const comment = await tryQuery("comment rejection", () =>
    markCommentRejected(commentId, trimmedReason, moderatedBy),
  );

  if (!comment) {
    return { ok: false, error: "Não foi possível rejeitar o comentário." };
  }

  if (wasApproved) {
    revalidatePath(`/blog/${existing.post_slug}`);
  }

  return { ok: true, comment };
}

export async function listCommentsByStatus(status: CommentStatus): Promise<Comment[]> {
  if (!isDatabaseConfigured) return [];

  return (await tryQuery("comments list", () => findCommentsByStatus(status))) ?? [];
}

export async function getApprovedComments(postId: string): Promise<PublicComment[]> {
  if (!isDatabaseConfigured) return [];

  return (await tryQuery("approved comments", () => findApprovedComments(postId))) ?? [];
}
