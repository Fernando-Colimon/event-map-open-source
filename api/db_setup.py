from sqlalchemy import inspect, text

import models
from database import engine

# create_all() only creates missing tables, so columns added to an existing
# table are listed here too: (table, column, SQL type and constraints).
# New columns must be nullable or have a DEFAULT.
ADDED_COLUMNS = [
    ("events", "category", "VARCHAR NOT NULL DEFAULT 'Other'"),
    ("events", "banner_id", "VARCHAR"),
    ("events", "icon", "VARCHAR"),
    ("users", "display_name", "VARCHAR"),
]


def init_db():
    """Create missing tables and columns. Safe to run on every start; never drops anything."""
    models.Base.metadata.create_all(bind=engine)

    guard = "IF NOT EXISTS " if engine.dialect.name == "postgresql" else ""
    inspector = inspect(engine)
    for table, column, definition in ADDED_COLUMNS:
        if column in {existing["name"] for existing in inspector.get_columns(table)}:
            continue
        with engine.begin() as connection:
            connection.execute(text(f"ALTER TABLE {table} ADD COLUMN {guard}{column} {definition}"))
