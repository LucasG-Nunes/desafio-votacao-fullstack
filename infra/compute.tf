data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023*-x86_64"]
  }
}

data "aws_iam_policy_document" "ec2_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "ec2" {
  name               = "${var.project_name}-ec2"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume_role.json
}

# Permite o deploy remoto via SSM, sem chave SSH
resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.ec2.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

resource "aws_iam_instance_profile" "ec2" {
  name = "${var.project_name}-ec2"
  role = aws_iam_role.ec2.name
}

resource "aws_instance" "backend" {
  ami                         = data.aws_ami.al2023.id
  instance_type               = var.ec2_instance_type
  vpc_security_group_ids      = [aws_security_group.ec2.id]
  iam_instance_profile        = aws_iam_instance_profile.ec2.name
  associate_public_ip_address = true

  # O user_data só roda no primeiro boot: sem recriar, mudanças nele não teriam efeito
  user_data_replace_on_change = true

  # As variáveis ficam em um arquivo lido pelo Docker, e não na linha de comando:
  # a senha não passa pelo shell e o CD reaproveita o mesmo arquivo no deploy.
  user_data = <<-EOT
    #!/bin/bash
    set -uo pipefail

    dnf install -y docker
    systemctl enable --now docker

    install -d -m 700 /etc/votacao
    install -m 600 /dev/null /etc/votacao/backend.env
    cat > /etc/votacao/backend.env <<'ENV_FILE'
    SPRING_DATASOURCE_URL=jdbc:postgresql://${aws_db_instance.postgres.endpoint}/${var.db_name}
    SPRING_DATASOURCE_USERNAME=${var.db_username}
    SPRING_DATASOURCE_PASSWORD=${var.db_password}
    APP_CORS_ALLOWED_ORIGINS=*
    EXTERNAL_CPF_VALIDATOR_URL=http://localhost:8080/external/cpf
    ENV_FILE

    # A imagem pode ainda não existir no primeiro apply; nesse caso o CD faz o deploy
    docker pull ${var.docker_image} || true
    docker run -d \
      --name votacao-backend \
      --restart unless-stopped \
      -p 8080:8080 \
      --env-file /etc/votacao/backend.env \
      ${var.docker_image} || true
  EOT

  # IMDSv2 com 1 salto: o container não alcança as credenciais da instância
  # nem o user_data, que contém a senha do banco
  metadata_options {
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  # O padrão da família T3 é "unlimited", que pode gerar cobrança por uso de CPU
  credit_specification {
    cpu_credits = "standard"
  }

  root_block_device {
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    Name = "${var.project_name}-backend"
  }

  # Uma AMI nova não deve recriar o servidor a cada apply
  lifecycle {
    ignore_changes = [ami]
  }
}
