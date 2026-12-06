-- A chat owner could turn their chat into a broadcast, and a sender could move
-- a message into a chat they are not in. Updates now follow the insert rules.
alter policy chats_update_owner on public.chats
  with check (is_super_admin() or (created_by = auth.uid() and type <> 'broadcast'::chat_type));
alter policy messages_update_own on public.messages
  with check (is_super_admin() or (sender_id = auth.uid() and is_chat_member(chat_id)
    and not exists (select 1 from public.chats c where c.id = messages.chat_id and c.type = 'broadcast'::chat_type)));
