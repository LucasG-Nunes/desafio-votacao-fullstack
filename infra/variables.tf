variable "aws_region" {
  description = "Região da AWS onde os recursos são criados"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Prefixo usado no nome dos recursos (minúsculas, números e hífens, por causa do bucket S3)"
  type        = string
  default     = "desafio-votacao"
}

variable "db_name" {
  description = "Nome do banco criado no RDS"
  type        = string
  default     = "votacao_db"
}

variable "db_username" {
  description = "Usuário administrador do banco"
  type        = string
  default     = "votacao_user"
}

variable "db_password" {
  description = "Senha do banco. Defina em terraform.tfvars ou em TF_VAR_db_password, nunca no código"
  type        = string
  sensitive   = true

  # Regras do próprio RDS: falhar aqui é mais rápido que falhar no meio do apply
  validation {
    condition     = can(regex("^[!-~]{8,128}$", var.db_password)) && !can(regex("[/@\"]", var.db_password))
    error_message = "A senha deve ter de 8 a 128 caracteres ASCII, sem espaços e sem os caracteres / @ \"."
  }
}

variable "ec2_instance_type" {
  description = "Tipo da instância do backend (x86_64, família T)"
  type        = string
  default     = "t3.micro"
}

variable "db_instance_class" {
  description = "Classe da instância do RDS"
  type        = string
  default     = "db.t4g.micro"
}

variable "docker_image" {
  description = "Imagem Docker do backend. O pacote precisa ser público para a EC2 baixar sem login"
  type        = string
  default     = "ghcr.io/lucasg-nunes/desafio-votacao-backend:latest"
}
