"use client";

import Link from "next/link";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { FormField } from "@/components/ui/FormField";
import { COMMENT_BODY_MAX, COMMENT_NAME_MAX } from "@/lib/comments/validation";
import { commentsContent } from "@/lib/content";
import { useCommentForm } from "@/lib/hooks/useCommentForm";

type CommentFormProps = {
  postId: string;
  postSlug: string;
  postTitle: string;
  disabled?: boolean;
};

export function CommentForm({ postId, postSlug, postTitle, disabled = false }: CommentFormProps) {
  const form = useCommentForm({ postId, postSlug, postTitle });
  const { state, pending } = form;
  // Sem a resposta anterior durante o envio, um aviso repetido volta a ser anunciado.
  const message = pending ? "" : state.message;
  const bodyError = state.field === "body" ? message : "";

  if (disabled) {
    return <p className="text-text-secondary">{commentsContent.unavailable}</p>;
  }

  return (
    <form action={form.formAction} className="flex flex-col gap-5">
      <input type="hidden" name="postId" value={postId} />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <FormField
        name="authorName"
        label={commentsContent.nameLabel}
        placeholder={commentsContent.namePlaceholder}
        value={form.authorName}
        max={COMMENT_NAME_MAX}
        onChange={form.changeAuthorName}
        onFocus={form.markStarted}
      />

      <FormField
        name="body"
        label={commentsContent.bodyLabel}
        placeholder={commentsContent.bodyPlaceholder}
        value={form.body}
        max={COMMENT_BODY_MAX}
        onChange={form.changeBody}
        onFocus={form.markStarted}
        error={bodyError}
        multiline
        required
        minLength={3}
      />

      <button
        type="submit"
        disabled={pending}
        onClick={form.markStarted}
        className="button-feedback min-h-12 self-start rounded-full bg-action px-6 font-semibold text-on-action disabled:opacity-50"
      >
        {pending ? commentsContent.submitting : commentsContent.submit}
      </button>

      <Link
        href={commentsContent.privacyLink.href}
        className="-mt-3 inline-flex min-h-11 items-center self-start text-base text-accent"
      >
        <UnderlinedText>{commentsContent.privacyLink.label}</UnderlinedText>
      </Link>

      {message && !state.ok && !bodyError && (
        <p className="text-base text-danger" role="alert">
          {message}
        </p>
      )}

      {/* A região existe desde o início para o leitor de tela anunciar o sucesso. */}
      <p className="text-base font-semibold text-accent empty:sr-only" role="status">
        {state.ok ? message : ""}
      </p>
    </form>
  );
}
