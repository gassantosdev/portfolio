import { z } from "zod";
import { POST_TOPICS, type PostTopic } from "@/lib/blog/topics";

const topicSchema = z.enum(POST_TOPICS).optional().catch(undefined);

/** Tema fora da lista vindo do Sanity vale como post sem tema. */
export function withKnownTopic<T extends { topic?: unknown }>(
  post: T,
): T & { topic?: PostTopic } {
  return { ...post, topic: topicSchema.parse(post.topic) };
}
