#!/bin/zsh

# Clean .NET project build artifacts
echo "Cleaning .NET projects..."

# Find and remove all bin and obj directories
find . -type d \( -name "bin" -o -name "obj" \) -exec rm -rf {} +

echo "Clean complete!"
