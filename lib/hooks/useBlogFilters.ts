import { useEffect, useRef, useState } from "react";
import { captureBlogFilterApplied } from "@/lib/analytics/track";
import { normalizeForSearch } from "@/lib/blog/search";
import { POST_TOPICS, type PostTopic } from "@/lib/blog/topics";

const TRACK_DELAY_MS = 300;

type Filterable = { title: string; topic?: PostTopic };

function trackFilter(query: string, topic: PostTopic | null) {
  if (query) captureBlogFilterApplied({ filterType: "search", query });
  else if (topic) captureBlogFilterApplied({ filterType: "tag", tag: topic });
  else captureBlogFilterApplied({ filterType: "clear" });
}

/** Busca por título e filtro por tema, combinados e sem requisição. */
export function useBlogFilters<T extends Filterable>(posts: T[]) {
  const [query, setQuery] = useState("");
  const [trackedQuery, setTrackedQuery] = useState("");
  const [topic, setTopic] = useState<PostTopic | null>(null);
  const lastTrackedRef = useRef(JSON.stringify(["", null]));

  // A tela filtra a cada tecla; só o evento espera a pessoa parar de digitar.
  useEffect(() => {
    const timer = window.setTimeout(() => setTrackedQuery(query), TRACK_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const key = JSON.stringify([trackedQuery, topic]);
    if (key === lastTrackedRef.current) return;
    lastTrackedRef.current = key;
    trackFilter(trackedQuery, topic);
  }, [trackedQuery, topic]);

  const term = normalizeForSearch(query.trim());
  const visiblePosts = posts.filter(
    (post) => (!topic || post.topic === topic) && normalizeForSearch(post.title).includes(term),
  );
  const topics = POST_TOPICS.filter((option) => posts.some((post) => post.topic === option));

  return { query, setQuery, topic, setTopic, topics, visiblePosts };
}
