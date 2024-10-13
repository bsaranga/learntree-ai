#!/bin/bash

# Directory containing JSON files (you can modify this if needed)
DIRECTORY="./schema/"

echo "Generating TypeScript files from JSON files in $DIRECTORY"

# Loop through each JSON file in the directory
for file in "$DIRECTORY"*.json; do
    if [[ -f "$file" ]]; then
        # Extract the filename without the extension
        filename=$(basename "$file" .json)
        name="${filename%.*}"
        
        # Execute the quicktype command
        npx quicktype -s schema "./$DIRECTORY/$filename.json" -o "$name.ts" --just-types

        echo "Generated $name.ts from $filename.json"
    fi
done