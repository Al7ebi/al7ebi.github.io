-- مقاضي البيت: قاعدة المزامنة والإشعارات. يحتاج الإضافة pg_net.
-- لا حسابات: كل منزل له ثلاثة رموز سرية، والرمز هو الذي يحدد الصلاحية.
-- الجداول مغلقة بالكامل أمام المفتاح العام، والوصول عبر الدوال أدناه فقط.

create table if not exists public.homes (
  id uuid primary key default gen_random_uuid(),
  seq bigint not null default 0,
  admin_key text not null unique, member_key text not null unique, adder_key text not null unique,
  created timestamptz not null default now()
);
create table if not exists public.docs (
  home uuid not null references public.homes on delete cascade,
  k text not null, id text not null,
  v jsonb not null, t jsonb not null,          -- القيم، ووقت تعديل كل حقل
  seq bigint not null,
  primary key (home, k, id)
);
create index if not exists docs_seq on public.docs (home, seq);
alter table public.homes enable row level security;
alter table public.docs enable row level security;
revoke all on public.homes, public.docs from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.homes, public.docs from anon, authenticated;
  end if;
end $$;

-- الإشعارات: جوال كل فرد، ومفاتيح الإرسال (تولّدها دالة push عند أول تشغيل).
create table if not exists public.push_subs (
  endpoint text primary key, home uuid not null references public.homes on delete cascade,
  member text not null, role text not null, p256dh text not null, auth text not null, at timestamptz not null default now()
);
create index if not exists push_subs_home on public.push_subs (home);
create table if not exists public.push_conf (
  id int primary key default 1 check (id = 1), url text, hook text not null default gen_random_uuid()::text || gen_random_uuid()::text,
  pub text, priv text
);
insert into public.push_conf (id) values (1) on conflict do nothing;
alter table public.push_subs enable row level security;
alter table public.push_conf enable row level security;
revoke all on public.push_subs, public.push_conf from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.push_subs, public.push_conf from anon, authenticated;
  end if;
end $$;

create or replace function public.maqadi_code() returns text language sql volatile set search_path = '' as
$$ select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)) $$;

create or replace function public.maqadi_create() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h public.homes;
begin
  if (select count(*) from public.homes where created > now() - interval '1 day') >= 100 then
    raise exception 'too_many_homes';
  end if;
  insert into public.homes (admin_key, member_key, adder_key)
  values (public.maqadi_code(), public.maqadi_code(), public.maqadi_code()) returning * into h;
  return jsonb_build_object('key', h.admin_key);
end $$;

-- يرفع تعديلات الجهاز ويعيد كل ما تغيّر بعد p_since. الدمج حقلاً حقلاً: الأحدث يفوز.
create or replace function public.maqadi_sync(p_key text, p_since bigint, p_docs jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  h public.homes; r text; d jsonb; ex public.docs; f text; ts bigint;
  nowms bigint := floor(extract(epoch from clock_timestamp()) * 1000);
  nv jsonb; nt jsonb; ch boolean; res jsonb; last bigint; n int;
begin
  select * into h from public.homes where p_key in (admin_key, member_key, adder_key) for update;
  if not found then raise exception 'bad_code'; end if;
  r := case p_key when h.admin_key then 'admin' when h.member_key then 'member' else 'adder' end;
  if jsonb_typeof(p_docs) <> 'array' or jsonb_array_length(p_docs) > 200 then raise exception 'bad_docs'; end if;
  select count(*) into n from public.docs where home = h.id;

  for d in select * from jsonb_array_elements(p_docs) loop
    continue when d->>'k' is null or d->>'id' is null or jsonb_typeof(d->'v') is distinct from 'object'
      or jsonb_typeof(d->'t') is distinct from 'object' or length(d::text) > 500000;
    continue when r <> 'admin' and d->>'k' = 'budget';
    continue when r = 'adder' and d->>'k' not in ('item', 'photo', 'act', 'member', 'prod');
    select * into ex from public.docs where home = h.id and k = d->>'k' and id = d->>'id';
    if found then
      continue when r = 'adder' and d->>'k' <> 'member';   -- «يضيف فقط» لا يعدّل الموجود
      nv := ex.v; nt := ex.t; ch := false;
    else
      continue when n >= 30000;
      n := n + 1; nv := '{}'; nt := '{}'; ch := true;
    end if;
    for f in select jsonb_object_keys(d->'t') loop
      ts := least((d->'t'->>f)::bigint, nowms + 60000);
      if nt->>f is null or ts > (nt->>f)::bigint then
        nv := case when d->'v' ? f then jsonb_set(nv, array[f], d->'v'->f) else nv - f end;
        nt := jsonb_set(nt, array[f], to_jsonb(ts)); ch := true;
      end if;
    end loop;
    if ch then
      h.seq := h.seq + 1;
      insert into public.docs values (h.id, d->>'k', d->>'id', nv, nt, h.seq)
      on conflict (home, k, id) do update set v = excluded.v, t = excluded.t, seq = excluded.seq;
    end if;
  end loop;
  update public.homes set seq = h.seq where id = h.id;

  select coalesce(jsonb_agg(jsonb_build_object('k', k, 'id', id, 'v', v, 't', t) order by seq), '[]'), max(seq)
    into res, last from (select * from public.docs where home = h.id and seq > p_since order by seq limit 300) x;
  return jsonb_build_object('docs', res, 'since', coalesce(last, p_since), 'more', coalesce(last, h.seq) < h.seq,
    'now', nowms, 'role', r, 'topic', h.id,
    'keys', case r when 'admin' then jsonb_build_object('admin', h.admin_key, 'member', h.member_key, 'adder', h.adder_key) end);
end $$;

-- تغيير رمز (عند إخراج شخص): كل من دخل بالرمز القديم يحتاج الرمز الجديد.
create or replace function public.maqadi_rotate(p_key text, p_role text) returns text
language plpgsql security definer set search_path = '' as $$
declare c text := public.maqadi_code();
begin
  if p_role not in ('admin', 'member', 'adder') then raise exception 'bad_role'; end if;
  update public.homes set
    admin_key = case p_role when 'admin' then c else admin_key end,
    member_key = case p_role when 'member' then c else member_key end,
    adder_key = case p_role when 'adder' then c else adder_key end
  where admin_key = p_key;
  if not found then raise exception 'bad_code'; end if;
  -- من خرج من المنزل يجب ألا تصله إشعاراته
  delete from public.push_subs using public.homes h where push_subs.home = h.id and push_subs.role = p_role
    and h.admin_key = case p_role when 'admin' then c else p_key end;
  return c;
end $$;

-- تسجيل جوال للإشعارات، أو إزالته إن كان p_on = false. يعيد المفتاح العام للإرسال.
create or replace function public.maqadi_push(p_key text, p_member text, p_endpoint text, p_p256dh text, p_auth text, p_on boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare h public.homes;
begin
  select * into h from public.homes where p_key in (admin_key, member_key, adder_key);
  if not found then raise exception 'bad_code'; end if;
  if p_endpoint is null then null;
  elsif not p_on then delete from public.push_subs where endpoint = p_endpoint and home = h.id;
  else
    if p_endpoint !~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
      or length(p_endpoint) > 1000 or length(p_p256dh) > 200 or length(p_auth) > 100 then raise exception 'bad_endpoint'; end if;
    if (select count(*) from public.push_subs where home = h.id) >= 40 then
      delete from public.push_subs where endpoint = (select endpoint from public.push_subs where home = h.id order by at limit 1);
    end if;
    insert into public.push_subs (endpoint, home, member, role, p256dh, auth) values (p_endpoint, h.id, p_member,
      case p_key when h.admin_key then 'admin' when h.member_key then 'member' else 'adder' end, p_p256dh, p_auth)
    on conflict (endpoint) do update set home = excluded.home, member = excluded.member, role = excluded.role, p256dh = excluded.p256dh, auth = excluded.auth, at = now();
  end if;
  return (select pub from public.push_conf where id = 1);
end $$;

create or replace function public.maqadi_send(p_home uuid, p_by text, p_text text, p_tag text) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.push_conf;
begin
  select * into c from public.push_conf where id = 1;
  if c.url is null or not exists (select 1 from public.push_subs where home = p_home and member <> p_by) then return; end if;
  perform net.http_post(url := c.url, body := jsonb_build_object('home', p_home, 'by', p_by, 'text', left(p_text, 300), 'tag', p_tag),
    headers := jsonb_build_object('content-type', 'application/json', 'x-hook', c.hook));
exception when others then raise warning 'push: %', sqlerrm;   -- تعطّل الإشعار لا يوقف حفظ المقاضي
end $$;

-- كل حدث جديد (أضاف فلان كذا) يرسل إشعاراً لبقية العائلة فوراً.
create or replace function public.maqadi_on_act() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((new.v->>'at')::bigint, 0) > extract(epoch from now()) * 1000 - 43200000 then
    perform public.maqadi_send(new.home, coalesce(new.v->>'by', ''), new.v->>'text', 'act-' || coalesce(new.v->>'by', ''));
  end if;
  return new;
end $$;
drop trigger if exists maqadi_act on public.docs;
create trigger maqadi_act after insert on public.docs for each row when (new.k = 'act') execute function public.maqadi_on_act();

-- موعد التسوق الأسبوعي لكل قائمة، بتوقيت الرياض. تُستدعى كل دقيقة.
create or replace function public.maqadi_remind(p_now timestamptz default now()) returns void
language sql security definer set search_path = '' as $$
  select public.maqadi_send(l.home, '', 'حان موعد تسوق ' || (l.v->>'name') || ': ' || n || case when n between 3 and 10 then ' أصناف' else ' صنف' end || ' بانتظارك', 'remind-' || l.id)
  from public.docs l cross join lateral (
    select count(*) n from public.docs i where i.home = l.home and i.k = 'item' and i.v->>'list' = l.id
      and coalesce(i.v->>'trip', '') = '' and not coalesce((i.v->>'done')::boolean, false) and not coalesce((i.v->>'del')::boolean, false) and not coalesce((i.v->>'later')::boolean, false)) c
  where l.k = 'list' and not coalesce((l.v->>'del')::boolean, false) and n > 0
    and l.v->>'day' = extract(dow from p_now at time zone 'Asia/Riyadh')::text and l.v->>'time' = to_char(p_now at time zone 'Asia/Riyadh', 'HH24:MI')
$$;

-- المفتاح العام يصل إلى ثلاث دوال فقط، وكلها تطلب رمز المنزل. إنشاء منزل جديد من لوحة Supabase وحدها.
revoke all on function public.maqadi_code(), public.maqadi_create(), public.maqadi_send(uuid, text, text, text), public.maqadi_on_act(), public.maqadi_remind(timestamptz) from public;
revoke all on function public.maqadi_sync(text, bigint, jsonb), public.maqadi_rotate(text, text), public.maqadi_push(text, text, text, text, text, boolean) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function public.maqadi_code(), public.maqadi_create(), public.maqadi_send(uuid, text, text, text), public.maqadi_on_act(), public.maqadi_remind(timestamptz) from anon, authenticated;
    revoke all on function public.maqadi_sync(text, bigint, jsonb), public.maqadi_rotate(text, text), public.maqadi_push(text, text, text, text, text, boolean) from authenticated;
    grant execute on function public.maqadi_sync(text, bigint, jsonb), public.maqadi_rotate(text, text), public.maqadi_push(text, text, text, text, text, boolean) to anon;
  end if;
end $$;
