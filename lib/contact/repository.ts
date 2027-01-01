import { getDatabase } from "@/lib/db/client";

/** Falso quando o IP ainda tem uma reserva válida. */
export async function reserveContactSlot(ipHash: string): Promise<boolean> {
  const sql = getDatabase();
  await sql`delete from contact_limits where expires_at <= now()`;
  // Uma instrução só: de dois envios simultâneos, apenas um recebe a linha de volta.
  const rows = await sql`
    insert into contact_limits (ip_hash, expires_at) values (${ipHash}, now() + interval '1 hour')
    on conflict (ip_hash) do update set expires_at = excluded.expires_at
    where contact_limits.expires_at <= now()
    returning ip_hash`;
  return rows.length > 0;
}

export async function releaseContactSlot(ipHash: string): Promise<void> {
  const sql = getDatabase();
  await sql`delete from contact_limits where ip_hash = ${ipHash}`;
}
