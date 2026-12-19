lock table course.webinar_registrations in share row exclusive mode;
-- Abort the deploy transaction before altering any existing records.
do $$
begin
 if to_regclass('course.webinar_seats') is null and
   (select count(*) from course.webinar_registrations where webinar='claude-global-2026-12-26') > 95 then
   raise exception 'Review confirmed webinar seats before releasing';
 end if;
end $$;
-- Private, immutable-at-replay event snapshot before adding any new workflow tables.
-- The production migration runner wraps this file in a transaction.
create table if not exists course.webinar_backup_20261226 as
 select * from course.webinar_registrations where webinar='claude-global-2026-12-26';
revoke all on course.webinar_backup_20261226 from public;
do $$
begin
 if exists(select 1 from pg_roles where rolname='klymb_course') then
   revoke all on course.webinar_backup_20261226 from klymb_course;
 end if;
 if to_regclass('course.webinar_seats') is null and exists(
    select * from course.webinar_registrations where webinar='claude-global-2026-12-26'
    except select * from course.webinar_backup_20261226
 ) then raise exception 'Webinar snapshot mismatch'; end if;
end $$;
-- Existing confirmations keep their seats. Old phone numbers confer no permission.
create table if not exists course.webinar_seats (
 registration_id bigint primary key references course.webinar_registrations(id) on delete cascade,
 state text not null check (state in ('confirmed','waiting','cancelled')),
 source text not null default 'unknown',
 campaign text not null default '',
 whatsapp_at timestamptz, offer_at timestamptz, checked_at timestamptz,
 offer_clicked_at timestamptz, stopped_at timestamptz,
 token uuid not null default gen_random_uuid() unique
);
create table if not exists course.webinar_dispatch (
 registration_id bigint references course.webinar_seats(registration_id) on delete cascade,
 step text not null,
 claim_id uuid not null default gen_random_uuid(),
 phone_wave text unique,
 status text not null check(status in ('pending','running','accepted','suppressed','failed','review')),
 attempts integer not null default 0,
 touched_at timestamptz not null default now(),
 primary key (registration_id,step)
);
insert into course.webinar_seats(registration_id,state)
select id,'confirmed' from course.webinar_registrations where webinar='claude-global-2026-12-26'
on conflict do nothing;

create or replace function course.reserve_webinar(
 event_key text, addr text, person text, mobile text, occupation text, company text, ask text,
 channel text, campaign_name text, wa boolean, offers boolean, capacity integer, roster_limit integer
) returns text language plpgsql as $$
declare rid bigint; seat text;
begin
 perform pg_advisory_xact_lock(hashtext(event_key));
 -- Backfill stragglers from the previous application version before counting.
 insert into course.webinar_seats(registration_id,state)
 select id,'confirmed' from course.webinar_registrations where webinar=event_key
 on conflict do nothing;
 -- Reserve mail capacity under the same event lock as the seat.
 if (select count(*) from course.webinar_registrations where webinar=event_key) >= roster_limit then
   select s.state into seat from course.webinar_registrations r join course.webinar_seats s on s.registration_id=r.id
     where r.webinar=event_key and r.email=lower(addr);
   return coalesce(seat,'closed');
 end if;
 insert into course.webinar_registrations(webinar,email,name,phone,role,org,question)
 values(event_key,lower(addr),person,mobile,occupation,company,ask)
 on conflict do nothing returning id into rid;
 if rid is null then
   select s.state into seat from course.webinar_registrations r
   join course.webinar_seats s on s.registration_id=r.id
   where r.webinar=event_key and r.email=lower(addr);
   return seat;
 end if;
 select case when count(*) < capacity then 'confirmed' else 'waiting' end into seat
 from course.webinar_seats s join course.webinar_registrations r on r.id=s.registration_id
 where r.webinar=event_key and s.state='confirmed';
 insert into course.webinar_seats(registration_id,state,source,campaign,whatsapp_at,offer_at)
 values(rid,seat,channel,campaign_name,case when wa then now() end,case when offers then now() end);
 return seat;
end $$;

create or replace function course.cancel_webinar(event_key text, ticket uuid, capacity integer)
returns boolean language plpgsql as $$
declare freed bigint;
begin
 perform pg_advisory_xact_lock(hashtext(event_key));
 update course.webinar_seats s set state='cancelled', stopped_at=now()
 from course.webinar_registrations r where r.id=s.registration_id and r.webinar=event_key
 and token=ticket and state <> 'cancelled' returning registration_id into freed;
 if freed is null then return false; end if;
 if (select count(*) from course.webinar_seats s join course.webinar_registrations r
 on r.id=s.registration_id where r.webinar=event_key and s.state='confirmed') < capacity then
   update course.webinar_seats set state='confirmed' where registration_id=(
     select r.id from course.webinar_registrations r join course.webinar_seats s on r.id=s.registration_id
     where r.webinar=event_key and s.state='waiting' order by r.created_at,r.id limit 1);
 end if;
 return true;
end $$;

create table if not exists course.webinar_wa_stops (
 phone text primary key, stopped_at timestamptz not null default now()
);
