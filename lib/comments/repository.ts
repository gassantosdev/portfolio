import type { Comment, CommentStatus, PublicComment } from "@/lib/comments/types";
import { getDatabase } from "@/lib/db/client";

export type NewComment = Pick<
  Comment,
  "post_id" | "post_slug" | "post_title" | "author_name" | "body" | "ip_hash"
>;

/** O driver devolve as datas como `Date`; o site usa texto ISO. */
function withIsoDates<T>(row: Record<string, unknown>): T {
  return Object.fromEntries(
    Object.entries(row).map(([name, value]) => [name, value instanceof Date ? value.toISOString() : value]),
  ) as T;
}

export async function countCommentsSince(ipHash: string, since: string): Promise<number> {
  const sql = getDatabase();
  const [row] = await sql`
    select count(*)::int as total from comments where ip_hash = ${ipHash} and created_at >= ${since}`;
  return row.total;
}

export async function insertPendingComment(comment: NewComment): Promise<Comment> {
  const sql = getDatabase();
  const [row] = await sql`
    insert into comments (post_id, post_slug, post_title, author_name, body, ip_hash, status)
    values (${comment.post_id}, ${comment.post_slug}, ${comment.post_title}, ${comment.author_name},
      ${comment.body}, ${comment.ip_hash}, 'pending')
    returning *`;
  return withIsoDates(row);
}

export async function clearIpHashesBefore(date: string): Promise<void> {
  const sql = getDatabase();
  await sql`update comments set ip_hash = null where ip_hash is not null and created_at < ${date}`;
}

/** `error` nulo quer dizer que o aviso foi enviado. */
export async function saveNotificationResult(id: string, error: string | null): Promise<void> {
  const sql = getDatabase();
  const sentAt = error === null ? new Date().toISOString() : null;
  await sql`
    update comments set notification_sent_at = ${sentAt}, notification_error = ${error} where id = ${id}`;
}

export async function findComment(id: string): Promise<Comment | null> {
  const sql = getDatabase();
  const [row] = await sql`select * from comments where id = ${id}`;
  return row ? withIsoDates(row) : null;
}

/** Nulo quando o comentário deixou de estar pendente ou rejeitado. */
export async function markCommentApproved(id: string, moderatedBy: string): Promise<Comment | null> {
  const sql = getDatabase();
  const [row] = await sql`
    update comments
    set status = 'approved', approved_at = now(), rejected_at = null, rejection_reason = null,
      moderated_by = ${moderatedBy}
    where id = ${id} and status in ('pending', 'rejected')
    returning *`;
  return row ? withIsoDates(row) : null;
}

/** Nulo quando o comentário deixou de estar pendente ou aprovado. */
export async function markCommentRejected(
  id: string,
  reason: string,
  moderatedBy: string,
): Promise<Comment | null> {
  const sql = getDatabase();
  const [row] = await sql`
    update comments
    set status = 'rejected', rejected_at = now(), rejection_reason = ${reason}, approved_at = null,
      moderated_by = ${moderatedBy}
    where id = ${id} and status in ('pending', 'approved')
    returning *`;
  return row ? withIsoDates(row) : null;
}

export async function findCommentsByStatus(status: CommentStatus): Promise<Comment[]> {
  const sql = getDatabase();
  const rows = await sql`select * from comments where status = ${status} order by created_at desc`;
  return rows.map((row) => withIsoDates(row));
}

/** Só o que aparece no site: sem IP nem dados da moderação. */
export async function findApprovedComments(postId: string): Promise<PublicComment[]> {
  const sql = getDatabase();
  const rows = await sql`
    select id, author_name, body, created_at from comments
    where post_id = ${postId} and status = 'approved'
    order by created_at desc`;
  return rows.map((row) => withIsoDates(row));
}

/** Sem título, mantém o que já estava gravado. */
export async function updatePostMeta(postId: string, slug: string, title: string | null): Promise<void> {
  const sql = getDatabase();
  await sql`
    update comments set post_slug = ${slug}, post_title = coalesce(${title}, post_title)
    where post_id = ${postId}`;
}
