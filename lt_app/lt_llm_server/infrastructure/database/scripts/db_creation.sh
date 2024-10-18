#!/bin/bash

# Variables
DB_NAME="testdb"
DB_USER="bsaranga"
DB_HOST="localhost"
DB_PORT="5432"

# Set the PGPASSWORD environment variable
export PGPASSWORD="complexnumbers"

# List of SQL files to execute
SQL_FILES=(
    "user.sql"
    "audit_log.sql"
    "concept_map_metadata.sql"
    "model_pricing.sql"
)

# Base path to the SQL files
BASE_PATH="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/infrastructure/database/scripts/tables/"

# Loop over each file and execute it
for FILE in "${SQL_FILES[@]}"; do
    FILE_PATH="${BASE_PATH}${FILE}"
    echo "Executing ${FILE_PATH}..."
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$FILE_PATH"
    if [ $? -ne 0 ]; then
        echo "Error executing ${FILE_PATH}"
        exit 1
    fi
done

echo "All specified SQL files executed successfully."
