"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { adminContent } from "@/lib/admin-content";
import { approveCommentAction, rejectCommentAction } from "@/lib/comments/admin-actions";

type Feedback = { ok: boolean; text: string };

export function useModeration() {
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Sem a resposta anterior, um aviso repetido volta a ser anunciado.
  const moderate = (
    action: () => ReturnType<typeof approveCommentAction>,
    success: string,
    onSuccess?: () => void,
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setFeedback({ ok: false, text: result.error });
        return;
      }
      onSuccess?.();
      setFeedback({ ok: true, text: success });
      router.refresh();
    });
  };

  const approve = (commentId: string) =>
    moderate(() => approveCommentAction(commentId), adminContent.moderation.approved);

  const reject = (commentId: string) =>
    moderate(
      () => rejectCommentAction(commentId, reason),
      adminContent.moderation.rejected,
      () => {
        setRejectingId(null);
        setReason("");
      },
    );

  const startRejecting = (commentId: string) => {
    setRejectingId(commentId);
    setReason("");
  };

  const cancelRejecting = () => setRejectingId(null);

  return {
    rejectingId,
    reason,
    feedback,
    isPending,
    setReason,
    approve,
    reject,
    startRejecting,
    cancelRejecting,
  };
}
