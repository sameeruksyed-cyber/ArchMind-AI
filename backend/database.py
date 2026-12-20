import os
import ssl

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker


# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing from .env")


# Configure a secure SSL connection
ssl_context = ssl.create_default_context()


# Create database engine
engine = create_engine(
    DATABASE_URL,
    connect_args={"ssl_context": ssl_context},
    pool_pre_ping=True
)


# Create database session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


def test_database_connection():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT version();")
            )

            print("Database connected successfully!")
            print(result.scalar())

    except Exception as error:
        print("Database connection failed!")
        print(type(error).__name__)
        raise