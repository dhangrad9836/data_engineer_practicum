.PHONY: up down reset psql logs seed pipeline

up:
	docker compose up -d
	@echo "waiting for postgres..."
	@until docker compose exec -T postgres pg_isready -U iodp -d warehouse >/dev/null 2>&1; do sleep 1; done
	@echo "postgres ready -> postgresql://iodp:iodp@localhost:5432/warehouse"
	@echo "metabase      -> http://localhost:3000"

down:
	docker compose down

reset:
	docker compose down -v
	docker compose up -d

psql:
	docker compose exec postgres psql -U iodp -d warehouse

logs:
	docker compose logs -f

# Module 4: implement the generator, then this works.
seed:
	cd ingestion && uv run iodp-generate --out ../data/raw
	docker compose exec -T postgres psql -U iodp -d warehouse < sql/02_raw_tables.sql
	cd ingestion && uv run iodp-load --raw-dir ../data/raw

# Module 8: once the dbt project exists.
pipeline:
	cd dbt && uv run dbt build --profiles-dir . && uv run dbt snapshot --profiles-dir .
