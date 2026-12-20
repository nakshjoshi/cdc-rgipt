alter table changes add column dependencies jsonb;
create table assets (
 id uuid primary key, section text not null, key text not null,
 owner text not null references users, created timestamptz default now(), mime text not null,
 bytes integer not null check(bytes>0), original_hash text not null, thumb_hash text,
 reference text, checked_by text references users, checked_at timestamptz, valid_until timestamptz,
 retired boolean not null default false
);
create index assets_target on assets(section,key);
create table clearances (
 change_id integer,version integer,reference text not null,checked_by text references users,
 checked_at timestamptz default now(),valid_until timestamptz,
 primary key(change_id,version),foreign key(change_id,version) references revisions
);
create table service_history(
 change_id integer primary key references changes,name text not null,role text not null,
 department text,branch text,campus text,starts date,ends date,retired timestamptz default now()
);
create table emergency_history(
 event uuid primary key, target text not null,actor text not null,occurred timestamptz not null
);
create table purge_queue(
 person text, appointment text, files text[] not null,created timestamptz default now(), primary key(person,appointment)
);
create index revisions_person on revisions((data->>'person'));

create table branches(branch text primary key,department text not null);
insert into branches values
 ('Computer Science and Engineering','Computer Science and Engineering'),
 ('Computer Science and Design Engineering','Computer Science and Engineering'),
 ('Integrated Dual Degree in Computer Science and Engineering','Computer Science and Engineering'),
 ('Information Technology','Computer Science and Engineering'),
 ('Electrical Engineering (Electric Vehicles)','Electrical and Electronics Engineering'),
 ('Electronics and Communication Engineering','Electrical and Electronics Engineering'),
 ('Mathematics and Computing','Mathematical Sciences'),
 ('Chemical Engineering','Chemical Engineering'),
 ('Petroleum Engineering','Petroleum Engineering');
create unique index branch_names on branches(lower(branch));
