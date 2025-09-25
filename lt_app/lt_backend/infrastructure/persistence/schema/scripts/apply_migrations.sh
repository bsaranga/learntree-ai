#!/bin/bash

# Variables
DB_NAME="learntree_db0"
DB_USER="bsaranga"
DB_HOST="localhost"
DB_PORT="5432"

export PGPASSWORD="complexnumbers"

MIGRATIONS_BASE_PATH="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/infrastructure/database/scripts/migrations/"

# Apply migrations
for migration in $(ls $MIGRATIONS_BASE_PATH | sort); do
    echo "Applying migration: $migration"
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "${MIGRATIONS_BASE_PATH}${migration}"
done