#!/bin/bash

# Find and remove all __pycache__ directories recursively from the current directory
find . -type d -name "__pycache__" -exec rm -rf {} +

echo "All __pycache__ directories have been removed."