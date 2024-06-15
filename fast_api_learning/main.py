from typing import Annotated, Union
from pydantic import BaseModel
from fastapi import Depends, FastAPI, Response, Request

from fastapi.responses import HTMLResponse, RedirectResponse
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
    return RedirectResponse(url="/tab/1")

@app.get("/tab/{tab_id}")
async def read_tab(request: Request, tab_id: int):
    return templates.TemplateResponse(request=request, name=f"tabbed_content/tab{tab_id}.html")

@app.get("/query")
async def read_query_params(name: str = '', foo: str = ''):
    return {"name": name, "foo": foo}

@app.post("/items/{item_id}")
async def create_item(request: Request, item_id: int, item: Item, response: Response):
    print(request.base_url)
    response.headers["X-Cat-Dog"] = "alone in the world"
    response.set_cookie(key="fakesession", value="fake-cookie-value")
    return {"item_id": item_id, **item.model_dump()}


# dependency injection example

class CommonQueryParams:
    def __init__(self, q: Union[str, None] = None, skip: int = 1, limit: int = 100):
        self.q = q
        self.skip = skip
        self.limit = limit

@app.get("/dep")
async def dep_example(commons: Annotated[CommonQueryParams, Depends()]):
    if (commons.q == 'capitalize'):
        commons.q = commons.q.upper()
    return commons