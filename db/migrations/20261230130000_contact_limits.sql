-- Limite do formulário de contato: 1 mensagem por IP a cada hora.
-- Guarda só o hash do IP; as linhas vencidas são apagadas na tentativa de envio seguinte.

create table if not exists contact_limits (
  ip_hash text primary key,
  expires_at timestamptz not null
);

alter table contact_limits enable row level security;
