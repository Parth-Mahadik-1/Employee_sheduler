"""Public portfolio-demo entry endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Query

from .supabase_repository import _fetch_table

router = APIRouter(prefix="/api/v1/demo", tags=["Portfolio demo"])


@router.get("/employees")
def list_demo_employees(
    search: str = Query(default="", max_length=100),
    limit: int = Query(default=10, ge=1, le=25),
) -> dict:
    """Return a small searchable picker without exposing employee emails."""
    rows = _fetch_table(
        "Employee",
        "Emp_id,emp_name,designation,emp_status",
        "Emp_id.asc",
    )
    active = [row for row in rows if str(row.get("emp_status", "")).strip().lower() == "active"]
    term = " ".join(search.split()).casefold()
    if term:
        active = [
            row
            for row in active
            if term in str(row.get("Emp_id", "")).casefold()
            or term in " ".join(str(row.get("emp_name", "")).split()).casefold()
            or term in " ".join(str(row.get("designation", "")).split()).casefold()
        ]
    return {
        "employees": [
            {
                "employee_id": int(row["Emp_id"]),
                "name": row.get("emp_name") or f"Employee {row['Emp_id']}",
                "designation": row.get("designation") or "Employee",
            }
            for row in active[:limit]
        ],
        "total_matches": len(active),
        "limit": limit,
    }
