from config import load_config
from connect_to_db import connect_to_db
from psycopg2 import DatabaseError
from psycopg2.extensions import connection, cursor

def create_table():
    command = """CREATE TABLE vendors (vendor_id SERIAL PRIMARY KEY, vendor_name VARCHAR(255) NOT NULL)"""

    try:
        config = load_config()
        with connect_to_db(**config) as conn:
            with conn.cursor() as cur:
                cur.execute(command)
    except (DatabaseError, Exception) as error:
        print(error)

print(__name__)

if __name__ == '__main__':
    create_table()