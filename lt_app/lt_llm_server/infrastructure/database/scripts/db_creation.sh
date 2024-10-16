#!/bin/bash

# Variables
DB_NAME="your_database_name"
DB_USER="your_database_user"
DB_HOST="your_database_host"
DB_PORT="your_database_port"
TABLE_PATH="/path/to/your/sql/files"

# Check if TABLE_PATH exists
if [ ! -d "$TABLE_PATH" ]; then
    echo "Directory $TABLE_PATH does not exist."
    exit 1
fi

# Execute each SQL file in the directory
for sql_file in "$TABLE_PATH"/*.sql; do
    if [ -f "$sql_file" ]; then
        echo "Executing $sql_file..."
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$sql_file"
        if [ $? -ne 0 ]; then
            echo "Error executing $sql_file"
            exit 1
        fi
    else
        echo "No SQL files found in $TABLE_PATH."
    fi
done

echo "All SQL files executed successfully."