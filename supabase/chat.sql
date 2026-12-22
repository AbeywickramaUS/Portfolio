create table if not exists public.portfolio_chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  sender text not null check (sender in ('visitor', 'umesha')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  delivery_state text not null default 'sent' check (delivery_state in ('pending', 'sent', 'failed')),
  email_id text unique
);

create index if not exists portfolio_chat_messages_conversation_time
  on public.portfolio_chat_messages (conversation_id, created_at);

alter table public.portfolio_chat_messages enable row level security;
revoke all on public.portfolio_chat_messages from anon, authenticated;
grant select, insert, update on public.portfolio_chat_messages to service_role;
