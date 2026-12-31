"use server";

import { getIpHash } from "@/lib/comments/ip";
import { notifyModeration } from "@/lib/email/notify-moderation";
import { checkRateLimit } from "@/lib/comments/rate-limit";
import { submitCommentSchema } from "@/lib/comments/validation";
import {
  clearIpHashesBefore,
  insertPendingComment,
  saveNotificationResult,
} from "@/lib/comments/repository";
import { isDatabaseConfigured } from "@/lib/db/client";
import { tryQuery } from "@/lib/db/try-query";
import { getPostPathsByIds } from "@/lib/sanity/fetch";

const IP_HASH_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export type SubmitCommentState = {
  ok: boolean;
  message: string;
  /** Campo ao qual a mensagem de erro se refere, quando há um. */
  field?: "body";
};

export async function submitComment(
  _prevState: SubmitCommentState,
  formData: FormData
): Promise<SubmitCommentState> {
  if (!isDatabaseConfigured) {
    return { ok: false, message: "Comentários indisponíveis no momento." };
  }

  const parsed = submitCommentSchema.safeParse({
    postId: formData.get("postId"),
    authorName: formData.get("authorName") || undefined,
    body: formData.get("body"),
    website: formData.get("website") || "",
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return {
      ok: false,
      message: firstError?.message ?? "Dados inválidos.",
      field: firstError?.path[0] === "body" ? "body" : undefined,
    };
  }

  if (parsed.data.website?.trim()) {
    return { ok: true, message: "Recebido! Seu comentário será exibido após curadoria." };
  }

  const ipHash = await getIpHash();
  const rateLimit = await checkRateLimit(ipHash);
  if (rateLimit === "limited") {
    return { ok: false, message: "Limite de comentários atingido. Tente novamente mais tarde." };
  }
  if (rateLimit === "unavailable") {
    return {
      ok: false,
      message: "Não foi possível enviar o comentário. Tente de novo em alguns instantes.",
    };
  }

  // Endereço e título vão para o e-mail de moderação: só valem os do Sanity.
  const { postId, body } = parsed.data;
  const post = (await getPostPathsByIds([postId]))[postId];
  if (!post) {
    return { ok: false, message: "Não foi possível enviar o comentário." };
  }

  const comment = await tryQuery("comment insert", () =>
    insertPendingComment({
      post_id: postId,
      post_slug: post.slug,
      post_title: post.title,
      author_name: parsed.data.authorName,
      body,
      ip_hash: ipHash,
    }),
  );

  if (!comment) {
    return { ok: false, message: "Não foi possível enviar o comentário." };
  }

  // Sem serviço agendado: cada comentário gravado apaga os hashes vencidos.
  const expiredBefore = new Date(Date.now() - IP_HASH_RETENTION_MS).toISOString();
  await tryQuery("ip hash cleanup", () => clearIpHashesBefore(expiredBefore));

  const notification = await notifyModeration(comment);
  const notificationError = notification.sent ? null : notification.error ?? "Erro desconhecido";
  // O comentário já está gravado: uma falha aqui não muda a resposta.
  await tryQuery("notification update", () => saveNotificationResult(comment.id, notificationError));

  return {
    ok: true,
    message: "Recebido! Seu comentário será exibido após curadoria.",
  };
}
