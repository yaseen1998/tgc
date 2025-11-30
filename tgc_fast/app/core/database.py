from typing import Annotated
from sqlmodel import create_engine, SQLModel, Session
from fastapi import Depends
from app.models.tables import Order, Product, Variant, Option  # noqa: F401 - needed for metadata

# SQLite database URL
sqlite_file_name = "tgc.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

# Create engine with SQLite specific configuration
connect_args = {"check_same_thread": False}
engine = create_engine(sqlite_url, connect_args=connect_args, echo=True)


def create_db_and_tables():
    """Create all database tables"""
    SQLModel.metadata.create_all(engine)


def get_session():
    """
    Dependency to get database session.
    Uses yield to ensure session is closed after request.
    """
    with Session(engine) as session:
        yield session


# Type annotation for session dependency
SessionDep = Annotated[Session, Depends(get_session)]

