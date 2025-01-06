terraform {
  required_providers {
    linode = {
      source = "linode/linode"
      version = "2.31.1"
    }
  }
}

provider "linode" {}

resource "linode_instance" "terraform-web" {
        image = "linode/ubuntu18.04"
        label = "Terraform-Web-Example"
        tags = ["Terraform"]
        region = "us-east"
        type = "g6-standard-1"
        authorized_keys = [ "${var.publickey}" ]
        root_pass = "${var.rootpass}"
}