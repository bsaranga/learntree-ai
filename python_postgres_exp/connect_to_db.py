from psycopg2.extensions import connection
from psycopg2 import connect, DatabaseError
from config import load_config

def connect_to_db(**config) -> connection:
    """ Connect to the PostgreSQL database server """
    try:
        with connect(**config) as conn:
            print('Connected to the PostgreSQL server.')
            return conn
    except (DatabaseError, Exception) as error:
        print(error)

if __name__ == '__main__':
    config = load_config()
    conn = connect_to_db(**config)