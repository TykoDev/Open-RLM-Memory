# Docker Reference

## Compose Services

| Service | Image/Build | Ports | Purpose |
| --- | --- | --- | --- |
| `postgres` | `pgvector/pgvector:pg19` | `5433:5432` | Primary database + pgvector |
| `app` | Local `Dockerfile` | `8000` | Unified FastAPI + React app |

## Common Commands

```bash
docker-compose up -d
docker-compose down
docker-compose up -d --build app
docker-compose logs -f app
docker-compose logs -f postgres
```

## Runtime Variables (app service)

- `DATABASE_URL`
- `POSTGRES_*`
- `DEFAULT_MEMORY_NAMESPACE`
- `SEARCH_CACHE_TTL_SECONDS`
- `OPENAI_BASE_URL`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `EMBED_OPENAI_BASE_URL` (optional)
- `EMBED_OPENAI_API_KEY` (optional)
- `EMBEDDING_MODEL`
- `EMBEDDING_DIMENSIONS`

## Notes

- `pg_cache` is an application table in PostgreSQL.

## Upgrading from PostgreSQL 15

PostgreSQL 19 uses a new volume (`open_rlm_memory_postgres19_data`) mounted at
`/var/lib/postgresql`. The old PostgreSQL 15 volume stays intact. A fresh
installation can skip these steps.

1. With the **old Compose file** and PostgreSQL 15 running, stop all writers
   and back up the application database. Keep the dump private and outside
   the repository. Check that each command succeeds before continuing.

   ```bash
   docker compose stop app
   umask 077
   docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > ../rlm15.dump
   docker compose exec -T postgres pg_restore --list < ../rlm15.dump
   docker compose down
   ```

2. Update the checkout, keeping the same `.env`. Start only PostgreSQL 19
   and restore into the empty database before the app creates tables.

   ```bash
   docker compose up -d --wait postgres
   docker compose exec -T postgres sh -c 'pg_restore --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < ../rlm15.dump
   docker compose up -d --build app
   ```

3. Check `http://localhost:8000/health/db` for connected PostgreSQL and cache
   services, then verify existing memories before resuming writes.

For rollback before resuming writes, run `docker compose down`, restore the
previous checkout and start it with `docker compose up -d --build`. Avoid
`down -v`, which deletes volumes. Writes made on 19 will not appear on 15.
