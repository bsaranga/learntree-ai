#!/bin/bash

# Directory containing the JSON files
MODELS_DIR="/home/bsaranga/repos/learntree-ai/lt_app/typings/types/models"
EVENTS_DIR="/home/bsaranga/repos/learntree-ai/lt_app/typings/types/events"
REQUEST_DTO_DIR="/home/bsaranga/repos/learntree-ai/lt_app/typings/types/requestDTOs"
RESPONSE_DTO_DIR="/home/bsaranga/repos/learntree-ai/lt_app/typings/types/responseDTOs"

# Output directories for generated files
MODELS_OUTDIR_TS="/home/bsaranga/repos/learntree-ai/lt_app/web/src/models"
MODELS_OUTDIR_PY="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/application/models"

EVENTS_OUTDIR_TS="/home/bsaranga/repos/learntree-ai/lt_app/web/src/dtos/events"
EVENTS_OUTDIR_PY="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/application/dtos/events"

REQUEST_DTO_OUTDIR_TS="/home/bsaranga/repos/learntree-ai/lt_app/web/src/dtos/request"
RESPONSE_DTO_OUTDIR_TS="/home/bsaranga/repos/learntree-ai/lt_app/web/src/dtos/response"
REQUEST_DTO_OUTDIR_PY="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/application/dtos/request"
RESPONSE_DTO_OUTDIR_PY="/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/application/dtos/response"

# Define a blacklist (skiplist) of filenames to skip
BLACKLIST=("event_baseclass")

# Create the output directory if it doesn't exist
# Create the output directories if they don't exist
for dir in "$REQUEST_DTO_OUTDIR_TS" "$REQUEST_DTO_OUTDIR_PY" "$RESPONSE_DTO_OUTDIR_TS" "$RESPONSE_DTO_OUTDIR_PY" "$EVENTS_OUTDIR_TS" "$EVENTS_OUTDIR_PY" "$MODELS_OUTDIR_TS" "$MODELS_OUTDIR_PY"; do
    if [ ! -d "$dir" ]; then
        mkdir -p "$dir"
    fi
done

# Check for duplicated filenames
declare -A filenames
for file in "$REQUEST_DTO_DIR"/*.json "$RESPONSE_DTO_DIR"/*.json "$EVENTS_DIR"/*.json "$MODELS_DIR"/*.json; do
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ -n "${filenames[$filename]}" ]]; then
        echo "Error: Duplicate filename '$filename' found."
        exit 1
    fi
    filenames["$filename"]=1
done

# check for title property in JSON files
declare -A titles
for file in "$REQUEST_DTO_DIR"/*.json "$RESPONSE_DTO_DIR"/*.json "$EVENTS_DIR"/*.json "$MODELS_DIR"/*.json; do
    title=$(jq -r '.title' "$file")
    if [[ -z "$title" ]]; then
        echo "Error: File '$file' does not have a title property."
        exit 1
    fi
    if [[ -n "${titles[$title]}" ]]; then
        echo "Error: Duplicate title '$title' found in file '$file'."
        exit 1
    fi
    titles["$title"]=1
done

# -------- RESPONSE DTOs --------

# Pydantic v2
# Loop through each JSON file in the RESPONSE_DTO_DIR
for file in "$REQUEST_DTO_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    datamodel-codegen --input "$file" --input-file-type jsonschema --output-model-type pydantic_v2.BaseModel --use-schema-description --disable-timestamp --output "$REQUEST_DTO_OUTDIR_PY/$filename.py"
done

# Pydantic v2
# Loop through each JSON file in the RESPONSE_DTO_DIR
for file in "$RESPONSE_DTO_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    datamodel-codegen --input "$file" --input-file-type jsonschema --output-model-type pydantic_v2.BaseModel --use-schema-description --disable-timestamp --output "$RESPONSE_DTO_OUTDIR_PY/$filename.py"
done

# -------- REQUEST DTOs --------

# TypeScript
# Loop through each JSON file in the REQUEST_DTO_DIR
for file in "$REQUEST_DTO_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    npx json2ts --input "$file" --output "$REQUEST_DTO_OUTDIR_TS/$filename.ts"
done

# TypeScript
# Loop through each JSON file in the RESPONSE_DTO_DIR
for file in "$RESPONSE_DTO_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    npx json2ts --input "$file" --output "$RESPONSE_DTO_OUTDIR_TS/$filename.ts"
done

# -------- EVENTS --------

# Pydantic v2
# Loop through each JSON file in the EVENTS_DIR
for file in "$EVENTS_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    datamodel-codegen --input "$file" --input-file-type jsonschema --output-model-type pydantic_v2.BaseModel --use-schema-description --disable-timestamp --output "$EVENTS_OUTDIR_PY/$filename.py"
done

# TypeScript
# Loop through each JSON file in the EVENTS_DIR
for file in "$EVENTS_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    npx json2ts --input "$file" --output "$EVENTS_OUTDIR_TS/$filename.ts"
done

# -------- MODELS --------

# Pydantic v2
# Loop through each JSON file in the MODELS_DIR
for file in "$MODELS_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    datamodel-codegen --input "$file" --input-file-type jsonschema --output-model-type pydantic_v2.BaseModel --use-schema-description --disable-timestamp --output "$MODELS_OUTDIR_PY/$filename.py"
done

# TypeScript
# Loop through each JSON file in the MODELS_DIR
for file in "$MODELS_DIR"/*.json; do
    # Extract the filename without the extension
    filename=$(basename -- "$file")
    filename="${filename%.*}"
    if [[ " ${BLACKLIST[@]} " =~ " ${filename} " ]]; then
        echo "Skipping blacklisted file: $filename"
        continue
    fi
    # Run the datamodel-codegen command
    npx json2ts --input "$file" --output "$MODELS_OUTDIR_TS/$filename.ts"
done