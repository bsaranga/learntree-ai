#!/bin/bash

# Variables
DB_NAME="learntree_db0"
DB_USER="bsaranga"
DB_HOST="localhost"
DB_PORT="5432"

export PGPASSWORD="complexnumbers"

VIEWS=(
    "get_user_costs.sql"
)

VIEW_BASE_PATH="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/infrastructure/database/scripts/views/"

# Loop over each file and execute it
for FILE in "${VIEWS[@]}"; do
    FILE_PATH="${VIEW_BASE_PATH}${FILE}"
    echo "Executing ${FILE_PATH}..."
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$FILE_PATH"
    if [ $? -ne 0 ]; then
        echo "Error executing ${FILE_PATH}"
        exit 1
    fi
done

echo "All specified SQL files executed successfully."
