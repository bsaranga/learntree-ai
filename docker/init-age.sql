-- PostgreSQL Extensions Initialization Script
-- This script runs automatically when the PostgreSQL container starts for the first time

-- Create the learntree database
CREATE DATABASE learntree;

-- Connect to learntree database and enable extensions
\c learntree

-- Enable pgvector (vector similarity search) in public schema
-- Must be created BEFORE setting search_path for AGE
CREATE EXTENSION IF NOT EXISTS vector SCHEMA public;

-- Enable Apache AGE (graph database)
CREATE EXTENSION IF NOT EXISTS age;
LOAD 'age';
SET search_path = ag_catalog, "$user", public;
