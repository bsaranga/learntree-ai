terraform {
  required_providers {
    azurerm = {
      source = "hashicorp/azurerm"
      version = "4.14.0"
    }
  }
}

provider "azurerm" {
    features {}
}

resource "azurerm_resource_group" "rg" {
  name = "${var.project}-${var.environment}-rg"
  location = var.location
}

resource "azurerm_storage_account" "sa" {
  name = "${var.project}${var.environment}sa"
  resource_group_name = azurerm_resource_group.rg.name
  location = var.location
  account_tier = "Standard"
  account_replication_type = "LRS"
}

resource "azurerm_application_insights" "insights" {
  name = "${var.project}-${var.environment}-insights"
  location = var.location
  resource_group_name = azurerm_resource_group.rg.name
  application_type = "other"
}

resource "azurerm_service_plan" "asp" {
  name = "${var.project}-${var.environment}-asp"
  location = var.location
  resource_group_name = azurerm_resource_group.rg.name
  os_type = "Linux"
  sku_name = "Y1"
}

resource "azurerm_linux_function_app" "function_app" {
  name = "${var.project}-${var.environment}-func"
  resource_group_name = azurerm_resource_group.rg.name
  location = var.location
  service_plan_id = azurerm_service_plan.asp.id
  app_settings = {
    "FUNCTIONS_WORKER_RUNTIME" = "python"
  }
  site_config {
    application_stack {
        python_version = "3.11"
    }
    use_32_bit_worker = false
    application_insights_key = azurerm_application_insights.insights.instrumentation_key
  }
  storage_account_name = azurerm_storage_account.sa.name
  storage_account_access_key = azurerm_storage_account.sa.primary_access_key
}