# Getting Started with FastAPI

FastAPI is a modern, fast (high-performance) web framework for building APIs with Python 3.7+ based on standard Python type hints. It is one of the fastest Python frameworks available, on par with NodeJS and Go.

## Installation

You can install FastAPI with pip:

```bash
pip install fastapi
pip install uvicorn[standard]
```

FastAPI requires Python 3.7 or higher. It is recommended to use a virtual environment to manage your dependencies.

## Quick Start

Create a file called `main.py` with the following content:

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.get("/items/{item_id}")
async def read_item(item_id: int, q: str = None):
    return {"item_id": item_id, "q": q}
```

Run the server with:

```bash
uvicorn main:app --reload
```

## Path Parameters

You can declare path parameters with the same syntax used by Python format strings:

```python
@app.get("/users/{user_id}")
async def read_user(user_id: int):
    return {"user_id": user_id}
```

The value of the path parameter `user_id` will be passed to your function as the argument `user_id`. FastAPI automatically validates that `user_id` is an integer. If you pass a non-integer value, you will get a clear error message.

## Query Parameters

When you declare other function parameters that are not part of the path parameters, they are automatically interpreted as query parameters:

```python
@app.get("/items/")
async def read_items(skip: int = 0, limit: int = 10):
    return fake_items_db[skip : skip + limit]
```

The query parameters are `skip` and `limit`. They are optional and have default values of 0 and 10 respectively.

## Request Body

To declare a request body, you use Pydantic models. Pydantic is a data validation library that uses Python type annotations:

```python
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str = None
    price: float
    tax: float = None

@app.post("/items/")
async def create_item(item: Item):
    return item
```

FastAPI will automatically validate the request body against the Pydantic model, generate JSON Schema for the model, and provide interactive API documentation.

## Response Models

You can declare the model used for the response with the parameter `response_model` in any of the path operations:

```python
@app.post("/items/", response_model=Item)
async def create_item(item: Item):
    return item
```

This ensures that the response data is validated and serialized according to the model, and that the API documentation shows the correct response schema.

## Dependency Injection

FastAPI has a very powerful but intuitive dependency injection system. It is designed to be very simple to use, and to make it very easy for any developer to integrate other components with FastAPI:

```python
from fastapi import Depends

async def common_parameters(q: str = None, skip: int = 0, limit: int = 100):
    return {"q": q, "skip": skip, "limit": limit}

@app.get("/items/")
async def read_items(commons: dict = Depends(common_parameters)):
    return commons
```

## Middleware

You can add middleware to FastAPI applications. A middleware is a function that works with every request before it is processed by any specific path operation, and also with every response before returning it:

```python
import time
from fastapi import Request

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

## Error Handling

FastAPI provides a way to handle errors and exceptions gracefully. You can use HTTPException to return HTTP error responses:

```python
from fastapi import HTTPException

@app.get("/items/{item_id}")
async def read_item(item_id: int):
    if item_id not in items:
        raise HTTPException(status_code=404, detail="Item not found")
    return items[item_id]
```

## Testing

FastAPI provides a TestClient that allows you to test your application without starting a real server:

```python
from fastapi.testclient import TestClient

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Hello World"}
```

## Deployment

For production deployment, you should use a process manager like Gunicorn with Uvicorn workers. This allows you to take advantage of multi-core processors and handle more concurrent requests.

```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```
