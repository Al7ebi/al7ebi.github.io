create role anon; create role authenticated; create schema net; create table net.log (body jsonb, headers jsonb);
create function net.http_post(url text, body jsonb, headers jsonb) returns bigint language sql as $$ insert into net.log values (body, headers); select 1::bigint $$;
