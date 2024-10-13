import os
import sys
import json
sys.path.append("/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server")

from core.entities.AuditLog import AuditLog
from core.entities.ConceptMap import ConceptMapMetadata

schemas = {
    AuditLog.__name__: json.dumps(AuditLog.model_json_schema(mode='serialization'), indent=2),
    ConceptMapMetadata.__name__: json.dumps(ConceptMapMetadata.model_json_schema(mode='serialization'), indent=2)
}

output_dir = "/home/bsaranga/repos/learntree-ai/lt_app/lt_llm_server/scripts/type_gen/schema"

for schema in schemas.items():
    os.makedirs(output_dir, exist_ok=True)
    output_file = os.path.join(output_dir, f"{schema[0]}.json")

    with open(output_file, "w") as f:
        f.write(schema[1])