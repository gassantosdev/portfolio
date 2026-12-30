import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminShortcut } from "@/components/admin/AdminShortcut";
import { PAGE_TITLE } from "@/components/admin/classes";
import { adminContent } from "@/lib/admin-content";
import { auth } from "@/lib/auth";
import { listCommentsByStatus } from "@/lib/comments/moderate";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isSanityConfigured } from "@/sanity/env";

export const metadata: Metadata = {
  title: "Admin do blog",
  robots: { index: false, follow: false },
};

export default async function BlogAdminPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <AdminShell>
        <AdminLogin />
      </AdminShell>
    );
  }

  const pendingCount = isSupabaseConfigured
    ? (await listCommentsByStatus("pending")).length
    : 0;
  const { comments, posts, description } = adminContent.home;

  return (
    <AdminShell signedIn>
      <h1 className={PAGE_TITLE}>{adminContent.title}</h1>
      <p className="mt-5 mb-10 text-text-secondary">{description}</p>

      <div className="grid gap-6 md:grid-cols-2">
        <AdminShortcut
          href="/blog/admin/comentarios"
          label={comments.label}
          title={comments.title}
          description={comments.description}
          highlight={pendingCount > 0 ? comments.pending(pendingCount) : undefined}
        />
        <AdminShortcut
          href={isSanityConfigured ? "/blog/admin/studio" : undefined}
          label={posts.label}
          title={posts.title}
          description={isSanityConfigured ? posts.description : posts.unavailable}
        />
      </div>
    </AdminShell>
  );
}
