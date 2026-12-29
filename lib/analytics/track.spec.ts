import { afterEach, describe, expect, it, vi } from "vitest";
import { AnalyticsEvents } from "@/lib/analytics/events";
import { captureSafe } from "@/lib/analytics/posthog-client";
import * as track from "@/lib/analytics/track";

vi.mock("@/lib/analytics/posthog-client", () => ({ captureSafe: vi.fn() }));

const post = { postId: "p1", postSlug: "um-post", postTitle: "Um post" };
const postProps = { post_id: "p1", post_slug: "um-post", post_title: "Um post" };

describe("eventos do PostHog", () => {
  afterEach(() => {
    vi.mocked(captureSafe).mockReset();
    vi.unstubAllGlobals();
  });

  it("mantém os nomes dos eventos", () => {
    expect(AnalyticsEvents).toEqual({
      pageViewed: "page_viewed",
      blogListViewed: "blog_list_viewed",
      blogPostViewed: "blog_post_viewed",
      blogPostClicked: "blog_post_clicked",
      sectionViewed: "section_viewed",
      buttonClicked: "button_clicked",
      articleSpeechControl: "article_speech_control",
      commentFormStarted: "comment_form_started",
      commentFormSubmitted: "comment_form_submitted",
      commentFormAbandoned: "comment_form_abandoned",
      blogFilterApplied: "blog_filter_applied",
    });
  });

  it.each([
    ["/", "home"],
    ["/blog", "blog_list"],
    ["/blog/um-post", "blog_post"],
    ["/blog/admin", "other"],
    ["/outra", "other"],
  ])("classifica a página %s como %s", (path, pageType) => {
    track.capturePageView(path);

    expect(captureSafe).toHaveBeenCalledWith("page_viewed", {
      path,
      search: undefined,
      page_type: pageType,
      url: undefined,
    });
  });

  it("envia a busca e o endereço completo no navegador", () => {
    vi.stubGlobal("window", { location: { href: "https://exemplo.test/blog?q=nest" } });

    track.capturePageView("/blog", "q=nest");

    expect(captureSafe).toHaveBeenCalledWith("page_viewed", {
      path: "/blog",
      search: "q=nest",
      page_type: "blog_list",
      url: "https://exemplo.test/blog?q=nest",
    });
  });

  it.each<[string, () => void, string, Record<string, unknown>]>([
    ["lista do blog", () => track.captureBlogListViewed(7), "blog_list_viewed", { total_posts: 7 }],
    [
      "artigo visto",
      () => track.captureBlogPostViewed({ ...post, tags: ["nest"] }),
      "blog_post_viewed",
      { ...postProps, tags: ["nest"] },
    ],
    [
      "artigo clicado",
      () => track.captureBlogPostClicked({ ...post, source: "lista" }),
      "blog_post_clicked",
      { ...postProps, source: "lista" },
    ],
    [
      "seção vista",
      () => track.captureSectionViewed({ sectionId: "inicio", sectionLabel: "Início" }),
      "section_viewed",
      { section_id: "inicio", section_label: "Início" },
    ],
    [
      "botão clicado",
      () =>
        track.captureButtonClick({
          buttonId: "b1",
          buttonLabel: "Blog",
          location: "menu",
          href: "/blog",
        }),
      "button_clicked",
      { button_id: "b1", button_label: "Blog", location: "menu", href: "/blog" },
    ],
    [
      "leitura em voz alta",
      () => track.captureArticleSpeechControl("play", post),
      "article_speech_control",
      { action: "play", post_slug: "um-post", post_title: "Um post" },
    ],
    [
      "formulário iniciado",
      () => track.captureCommentFormStarted(post),
      "comment_form_started",
      postProps,
    ],
    [
      "formulário enviado",
      () => track.captureCommentFormSubmitted(post),
      "comment_form_submitted",
      postProps,
    ],
    [
      "formulário abandonado",
      () =>
        track.captureCommentFormAbandoned({
          ...post,
          hadBody: true,
          hadName: false,
          bodyLength: 12,
        }),
      "comment_form_abandoned",
      { ...postProps, had_body: true, had_name: false, body_length: 12 },
    ],
    [
      "filtro do blog",
      () => track.captureBlogFilterApplied({ filterType: "tag", tag: "nest" }),
      "blog_filter_applied",
      { filter_type: "tag", query: undefined, tag: "nest" },
    ],
  ])("envia as propriedades de %s", (_name, capture, event, properties) => {
    capture();

    expect(captureSafe).toHaveBeenCalledTimes(1);
    expect(vi.mocked(captureSafe).mock.calls[0]).toStrictEqual([event, properties]);
  });
});
