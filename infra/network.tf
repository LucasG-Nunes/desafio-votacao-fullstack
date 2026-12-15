# VPC padrão: as subnets já são públicas, o que dispensa NAT Gateway
data "aws_vpc" "default" {
  default = true
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

# Faixas de IP que o CloudFront usa para chegar às origens, mantidas pela AWS
data "aws_ec2_managed_prefix_list" "cloudfront" {
  name = "com.amazonaws.global.cloudfront.origin-facing"
}

# As descrições ficam sem acento porque a AWS só aceita ASCII nesse campo
resource "aws_security_group" "ec2" {
  name        = "${var.project_name}-ec2"
  description = "Backend: entrada na 8080 apenas via CloudFront"
  vpc_id      = data.aws_vpc.default.id

  # Sem SSH: o acesso administrativo é feito pelo SSM
  ingress {
    description     = "API via CloudFront"
    from_port       = 8080
    to_port         = 8080
    protocol        = "tcp"
    prefix_list_ids = [data.aws_ec2_managed_prefix_list.cloudfront.id]
  }

  egress {
    description = "Saida irrestrita"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "rds" {
  name        = "${var.project_name}-rds"
  description = "PostgreSQL: entrada na 5432 apenas a partir da EC2"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description     = "PostgreSQL a partir do backend"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.ec2.id]
  }
}
