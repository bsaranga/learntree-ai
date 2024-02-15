echo "starting langserve"
source venv/bin/activate
cd lt_services/lt_llm_server
langchain serve

deactivate
echo "deactivated"
