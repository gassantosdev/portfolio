"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitComment, type SubmitCommentState } from "@/lib/comments/actions";
import { COMMENT_BODY_MAX, COMMENT_NAME_MAX } from "@/lib/comments/validation";
import {
  captureCommentFormAbandoned,
  captureCommentFormStarted,
  captureCommentFormSubmitted,
} from "@/lib/analytics/track";
import type { CommentFormProps } from "@/lib/analytics/events";

const initialState: SubmitCommentState = { ok: false, message: "" };

export function useCommentForm({ postId, postSlug, postTitle }: CommentFormProps) {
  const [state, formAction, pending] = useActionState(submitComment, initialState);
  const [authorName, setAuthorName] = useState("");
  const [body, setBody] = useState("");
  const startedRef = useRef(false);
  const submittedRef = useRef(false);
  const authorNameRef = useRef("");
  const bodyRef = useRef("");
  const [handledState, setHandledState] = useState(state);

  // Limpa os campos durante a renderização em que chega uma resposta de sucesso.
  if (handledState !== state) {
    setHandledState(state);
    if (state.ok) {
      setAuthorName("");
      setBody("");
    }
  }

  useEffect(() => {
    authorNameRef.current = authorName;
    bodyRef.current = body;
  }, [authorName, body]);

  const markStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    captureCommentFormStarted({ postId, postSlug, postTitle });
  };

  useEffect(() => {
    if (!state.ok) return;
    submittedRef.current = true;
    captureCommentFormSubmitted({ postId, postSlug, postTitle });
  }, [state.ok, postId, postSlug, postTitle]);

  useEffect(() => {
    return () => {
      if (!startedRef.current || submittedRef.current) return;

      captureCommentFormAbandoned({
        postId,
        postSlug,
        postTitle,
        hadBody: bodyRef.current.trim().length > 0,
        hadName: authorNameRef.current.trim().length > 0,
        bodyLength: bodyRef.current.trim().length,
      });
    };
  }, [postId, postSlug, postTitle]);

  const changeAuthorName = (value: string) => {
    markStarted();
    setAuthorName(value.slice(0, COMMENT_NAME_MAX));
  };

  const changeBody = (value: string) => {
    markStarted();
    setBody(value.slice(0, COMMENT_BODY_MAX));
  };

  return {
    state,
    formAction,
    pending,
    authorName,
    body,
    changeAuthorName,
    changeBody,
    markStarted,
  };
}
