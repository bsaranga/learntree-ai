from typing import Annotated
from pydantic import BaseModel
from fastapi import FastAPI, Depends, Header, HTTPException, Response, Request

from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI()
app.mount('/static', StaticFiles(directory='static'), name='static')

templates = Jinja2Templates(directory='templates')

class Item(BaseModel):
    name: str
    description: str = None
    price: float
    tax: float | None = None

@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    return templates.TemplateResponse(request=request, name='index.html')

@app.get("/voila", response_class=HTMLResponse)
async def voila(request: Request):
    return templates.TemplateResponse(request=request, name='voila.html')

@app.get("/items/{item_id}")
async def read_item(item_id: int):
    return {"item_id": item_id}

@app.get("/tab/{tab_id}")
async def read_tab(request: Request, tab_id: int):
    return templates.TemplateResponse(request=request, name=f"tabbed_content/tab{tab_id}.html")

@app.get("/query")
async def read_query_params(name: str = '', foo: str = ''):
    return {"name": name, "foo": foo}

@app.post("/items/{item_id}")
async def create_item(request: Request, item_id: int, item: Item, response: Response):
    print(request.base_url)
    response.set_cookie(key="fakesession", value="fake-cookie-value")
    return {"item_id": item_id, **item.model_dump()}