import json
import random
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel


BASE_DIR = Path(__file__).resolve().parent
RECORDS = json.loads((BASE_DIR / "data" / "records.json").read_text(encoding="utf-8"))


class Record(BaseModel):
    id: str
    title: str
    category: str
    holder: str
    achievement: str
    year: str
    location: str
    description: str
    source: str


class RecordsResponse(BaseModel):
    total: int
    records: list[Record]


app = FastAPI(title="Record Atlas", description="Explore remarkable world records.")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")


def filter_records(search: str = "", category: str = "") -> list[dict]:
    search_term = search.casefold().strip()
    category_term = category.casefold().strip()
    matches = []

    for record in RECORDS:
        if category_term and record["category"].casefold() != category_term:
            continue
        searchable = " ".join(
            str(record[field])
            for field in ("title", "category", "holder", "achievement", "year", "location", "description")
        ).casefold()
        if search_term and search_term not in searchable:
            continue
        matches.append(record)

    return matches


@app.get("/", include_in_schema=False)
def home() -> FileResponse:
    return FileResponse(BASE_DIR / "static" / "index.html")


@app.get("/api/records", response_model=RecordsResponse)
def get_records(
    search: str = Query(default="", max_length=100),
    category: str = Query(default="", max_length=50),
    limit: int = Query(default=50, ge=1, le=100),
) -> RecordsResponse:
    matches = filter_records(search, category)
    return RecordsResponse(total=len(matches), records=matches[:limit])


@app.get("/api/records/random", response_model=Record)
def get_random_record(
    category: str = Query(default="", max_length=50),
    exclude_id: Optional[str] = Query(default=None, max_length=100),
) -> Record:
    matches = filter_records(category=category)
    if exclude_id and len(matches) > 1:
        alternatives = [record for record in matches if record["id"] != exclude_id]
        if alternatives:
            matches = alternatives
    if not matches:
        raise HTTPException(status_code=404, detail="No records found for this category.")
    return random.choice(matches)


@app.get("/api/categories", response_model=list[str])
def get_categories() -> list[str]:
    return sorted({record["category"] for record in RECORDS})
