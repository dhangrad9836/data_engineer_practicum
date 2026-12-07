-- Runs once, when the Postgres data directory is empty.
create schema if not exists raw;
create schema if not exists staging;
create schema if not exists marts;

comment on schema raw is 'Immutable landings written by the loader. Never edited, never queried by BI.';
comment on schema staging is 'Cleaned 1:1 models over raw sources. Casting, renaming, dedupe only.';
comment on schema marts is 'Facts, dimensions and aggregates consumed by dashboards.';
