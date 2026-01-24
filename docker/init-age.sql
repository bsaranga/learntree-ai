-- Apache AGE Extension Initialization Script
-- This script runs automatically when the PostgreSQL container starts for the first time

-- Create the learntree database
CREATE DATABASE learntree;

-- Connect to learntree database and enable AGE
\c learntree

CREATE EXTENSION IF NOT EXISTS age;
LOAD 'age';
SET search_path = ag_catalog, "$user", public;
