# Record Atlas

A small FastAPI app for browsing a curated set of remarkable Guinness World Records. Search by record, record holder, or location; filter by category; or reveal a random record. The descriptions are original summaries, and this independent demo is not affiliated with Guinness World Records.

## Run locally

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open [http://localhost:8000](http://localhost:8000). The interactive API docs are available at [http://localhost:8000/docs](http://localhost:8000/docs).

## Run with Docker

```powershell
docker build -t record-atlas .
docker run --rm -p 8000:8000 record-atlas
```

Then open [http://localhost:8000](http://localhost:8000).

## API

- `GET /api/records?search=bolt&category=Sport&limit=10` — search and filter the collection
- `GET /api/records/random` — get a random record
- `GET /api/records/random?category=Animals&exclude_id=tallest-dog-ever` — get a random record in a category, optionally excluding the last result
- `GET /api/categories` — list available categories
