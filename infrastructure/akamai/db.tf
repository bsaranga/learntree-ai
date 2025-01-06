resource "linode_instance" "terraform-db" {
  image = "linode/centos7"
  label = "Terraform-Db-Example"
  tags = ["db-server"]
  region = "us-south"
  type = "g6-standard-1"
  swap_size = 1024
  authorized_keys = [ "${var.publickey}" ]
  root_pass = "${var.rootpass}"
}