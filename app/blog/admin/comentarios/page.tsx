import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSubpageHeader } from "@/components/admin/AdminSubpageHeader";
import { CommentModerationPanel } from "@/components/admin/CommentModerationPanel";
import { adminContent } from "@/lib/admin-content";
import { auth } from "@/lib/auth";
import { listCommentsByStatus } from "@/lib/comments/moderate";
import type { Comment } from "@/lib/comments/types";
import { getPostPathsByIds } from "@/lib/sanity/fetch";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Curadoria de comentários",
  robots: { index: false, follow: false },
};

export default async function AdminCommentsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/blog/admin");
  }

  const [pending, approved, rejected] = isSupabaseConfigured
    ? await Promise.all([
        listCommentsByStatus("pending"),
        listCommentsByStatus("approved"),
        listCommentsByStatus("rejected"),
      ])
    : [[], [], []];

  const allComments = [...pending, ...approved, ...rejected] as Comment[];
  const postIds = allComments.map((comment) => comment.post_id).filter(Boolean) as string[];
  const postPaths = await getPostPathsByIds(postIds);
  const { title, description, unavailable } = adminContent.moderation;

  return (
    <AdminShell signedIn>
      <AdminSubpageHeader title={title} description={description} />

      {!isSupabaseConfigured ? (
        <p className="text-text-secondary">{unavailable}</p>
      ) : (
        <CommentModerationPanel
          pending={pending}
          approved={approved}
          rejected={rejected}
          postPaths={postPaths}
        />
      )}
    </AdminShell>
  );
}
