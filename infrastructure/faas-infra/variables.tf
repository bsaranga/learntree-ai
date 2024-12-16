variable "project" {
  description = "The project name"
  type        = string
}

variable "environment" {
  description = "The environment name (dev, staging, prod)"
  type        = string
  
}

variable "location" {
  description = "Azure region to deploy resources"
  type        = string
  
}