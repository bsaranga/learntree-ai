#!/bin/bash

# Variables
DB_NAME="learntree_db0"
DB_USER="bsaranga"
DB_HOST="localhost"
DB_PORT="5432"

export PGPASSWORD="complexnumbers"

TYPES=(
    "document_type.sql"
    "chat_type.sql"
)

TABLE_BASE_PATH="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/infrastructure/database/scripts/types/"

# Loop over each file and execute it
for FILE in "${TYPES[@]}"; do
    FILE_PATH="${TABLE_BASE_PATH}${FILE}"
    echo "Executing ${FILE_PATH}..."
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$FILE_PATH"
    if [ $? -ne 0 ]; then
        echo "Error executing ${FILE_PATH}"
        exit 1
    fi
done

echo "All specified SQL files executed successfully."
