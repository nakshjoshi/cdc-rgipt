create table if not exists users (
  username text primary key, password_hash text not null,
  role text not null check(role in ('student','staff','admin','leadership')),
  active boolean not null default true, sections text[] not null default '{}', expires timestamptz
);
create table if not exists sessions (
  token text primary key, username text not null references users on delete cascade, expires timestamptz not null
);
create table if not exists changes (
  id serial primary key, author text not null references users, section text not null, key text not null,
  version integer not null default 1, state text not null default 'draft',
  updated timestamptz not null default now()
);
create table if not exists revisions (
 change_id integer references changes on delete cascade, version integer not null, data jsonb not null,
 created timestamptz not null default now(), primary key(change_id,version)
);
create table if not exists audit (
 id serial primary key, actor text not null, action text not null, target text not null, created timestamptz not null default now()
);
create index if not exists audit_created on audit(created);
create index if not exists changes_scope on changes(section,updated);
