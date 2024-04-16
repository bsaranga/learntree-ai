# Use the official Python image as a base
FROM python:3.11-slim-bullseye

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Set the working directory in the container
WORKDIR /app

# Copy the project's Python dependencies file
COPY poetry.lock pyproject.toml /app/

# Install Poetry
RUN pip install poetry

# Install project dependencies
RUN poetry config virtualenvs.create false && poetry install --no-interaction --no-ansi

# Copy the project source code into the container
COPY . /app/

EXPOSE 8000

# Command to run the application
CMD exec uvicorn app.server:app --host 0.0.0.0 --port 8000
