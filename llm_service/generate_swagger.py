"""
Generate swagger.json file from FastAPI app
This script exports the OpenAPI schema to swagger.json
"""
import json
from pathlib import Path
from main import app

def generate_swagger():
    """Generate swagger.json from FastAPI OpenAPI schema"""

    # Get OpenAPI schema from FastAPI app
    openapi_schema = app.openapi()

    # Write to swagger.json
    output_path = Path(__file__).parent / "swagger.json"

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(openapi_schema, f, indent=2, ensure_ascii=False)

    print(f"✅ swagger.json generated successfully at {output_path}")
    print(f"   - Title: {openapi_schema.get('info', {}).get('title', 'N/A')}")
    print(f"   - Version: {openapi_schema.get('info', {}).get('version', 'N/A')}")
    print(f"   - Endpoints: {len(openapi_schema.get('paths', {}))}")

if __name__ == "__main__":
    generate_swagger()
