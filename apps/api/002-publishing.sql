alter table changes add column base_id integer references changes,
 add column earliest timestamptz,add column reviewer text references users,add column comment text,
 add column schedule integer not null default 0;
create table reviews (
 id serial primary key, change_id integer,version integer,actor text references users, role text not null,
 decision text not null,comment text,earliest timestamptz,created timestamptz default now(),
 foreign key(change_id,version) references revisions
);
create table jobs (
 id uuid primary key,change_id integer not null,version integer not null,schedule integer not null,
 due timestamptz not null, publisher text not null references users,
 mode text not null, state text not null default 'queued',created timestamptz default now(),
 unique(change_id,schedule), foreign key(change_id,version) references revisions
);
create unique index one_schedule on jobs(change_id) where state='queued';
create index due_jobs on jobs(due) where state='queued';
create table published (
 section text,key text,change_id integer not null,version integer not null,
 primary key(section,key),foreign key(change_id,version) references revisions
);
create table releases (
 id uuid primary key references jobs,parent text not null,activated timestamptz not null default now(),
 verified timestamptz,unique(id,parent)
);
create table receipts (
 actor text,operation uuid,fingerprint text not null, response jsonb not null,primary key(actor,operation)
);
