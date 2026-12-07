# IODP — starter skeleton

Copy this folder to begin the capstone. It gives you a working local stack and the directory shape; the pipeline itself is yours to write.

```bash
cp -r starter ../iodp
cd ../iodp
cp .env.example .env
make up          # Postgres + Metabase
make psql        # psql prompt inside the warehouse
```

## What is here

| Path | Purpose |
| --- | --- |
| `docker-compose.yml` | Postgres 16 warehouse, Metabase, Metabase's own database |
| `Makefile` | `up`, `down`, `reset`, `psql`, `logs`, `seed`, `pipeline` |
| `.env.example` | Connection settings for the loader |
| `sql/01_init.sql` | Creates the `raw`, `staging` and `marts` schemas |
| `dbt/dbt_project.yml` | Project config; add `models/staging` and `models/marts` |
| `dbt/profiles.yml.example` | Connection profile using `env_var` |

## What you add (the actual course work)

```
ingestion/src/iodp_ingest/generate.py   # Module 4 lab
ingestion/src/iodp_ingest/load.py       # Module 6 lab
ingestion/tests/                        # Module 4 and 6 labs
dbt/models/staging/                     # Module 7 lab
dbt/models/marts/                       # Module 8 lab
dbt/snapshots/                          # Module 8 lab
dbt/tests/                              # Module 10 lab
airflow/dags/iodp_daily.py              # Module 9 lab
docs/                                   # Modules 5, 10, 13
```

Airflow is not in this compose file: Module 9 gives you the full stack, because it needs a metadata database and the dbt/ingestion mounts. Add those services when you reach that module.

## Ports

| Service | URL |
| --- | --- |
| Postgres | `localhost:5432` |
| Metabase | <http://localhost:3000> |

If 5432 is already in use, change the mapping to `"5433:5432"` and set `PGPORT=5433` in `.env`.
