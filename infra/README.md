# Infraestrutura

Runbook da infraestrutura na AWS: o que o Terraform cria, como provisionar com segurança, como ligar o deploy automático e como operar o ambiente.

O diagrama da arquitetura está no [README principal](../README.md#infraestrutura-na-aws).

- [O que é criado](#o-que-é-criado)
- [Pré-requisitos](#pré-requisitos)
- [1. Preparar o acesso à AWS](#1-preparar-o-acesso-à-aws)
- [2. Definir as variáveis](#2-definir-as-variáveis)
- [3. Provisionar](#3-provisionar)
- [4. Ligar o deploy automático](#4-ligar-o-deploy-automático)
- [Acesso ao banco em produção](#acesso-ao-banco-em-produção)
- [Operação](#operação)
- [Destruir o ambiente](#destruir-o-ambiente)
- [Limitações conhecidas](#limitações-conhecidas)

## O que é criado

| Arquivo | Responsabilidade |
| --- | --- |
| [`providers.tf`](providers.tf) | Versões do Terraform (`>= 1.6.0`) e do provider AWS (`~> 5.0`), região e tags padrão |
| [`network.tf`](network.tf) | Leitura da VPC padrão e da prefix list do CloudFront, e os Security Groups da EC2 e do RDS |
| [`compute.tf`](compute.tf) | EC2 com Amazon Linux 2023, role IAM para o SSM e `user_data` que instala o Docker e sobe o backend |
| [`database.tf`](database.tf) | RDS PostgreSQL 15: 20 GB gp3, criptografado, sem acesso público e sem Multi-AZ |
| [`frontend.tf`](frontend.tf) | Bucket S3 privado, Origin Access Control e distribuição CloudFront |
| [`variables.tf`](variables.tf) | Variáveis de entrada e validação da senha |
| [`outputs.tf`](outputs.tf) | Valores usados nos secrets do GitHub e na operação |
| [`terraform.tfvars.example`](terraform.tfvars.example) | Modelo para o seu `terraform.tfvars` |

### Regras de rede

| Security Group | Entrada | Origem permitida |
| --- | --- | --- |
| `desafio-votacao-ec2` | TCP 8080 | Managed Prefix List `com.amazonaws.global.cloudfront.origin-facing` |
| `desafio-votacao-rds` | TCP 5432 | Security Group da EC2 |

A porta 22 não é aberta. A EC2 tem IP público e saída liberada, o que dispensa NAT Gateway para baixar a imagem e falar com o SSM.

### Rotas do CloudFront

| Caminho | Origem | Cache |
| --- | --- | --- |
| `/api/*` | EC2 | Desativado |
| `/external/*` | EC2 | Desativado |
| `/swagger-ui*` | EC2 | Desativado |
| `/v3/api-docs*` | EC2 | Desativado |
| `/*` (demais) | S3 | Otimizado |

## Pré-requisitos

- [Terraform](https://developer.hashicorp.com/terraform/install) 1.6 ou mais novo
- [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
- [Session Manager Plugin](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html), só para acessar a EC2 e o banco

```bash
terraform version
aws --version
session-manager-plugin --version
```

## 1. Preparar o acesso à AWS

### Sair do usuário root

O root tem poder total sobre a conta, inclusive cobrança e encerramento. Use-o só para a configuração inicial:

1. Entre como root e ative o MFA em **Security credentials**.
2. Confirme que o root **não** tem chaves de acesso. Se tiver, apague-as.
3. Crie o usuário abaixo e deixe de usar o root no dia a dia.

### Criar o `terraform-deployer`

1. No Console, abra **IAM → Users → Create user** e use o nome `terraform-deployer`.
2. Não marque o acesso ao Console. O usuário só precisa de acesso programático.
3. Anexe as permissões dos serviços que este projeto cria:

   | Política gerenciada | Usada para |
   | --- | --- |
   | `AmazonEC2FullAccess` | Instância, Security Groups e leitura da VPC |
   | `AmazonRDSFullAccess` | Banco e grupo de subnets |
   | `AmazonS3FullAccess` | Bucket do frontend |
   | `CloudFrontFullAccess` | Distribuição e OAC |
   | `IAMFullAccess` | Role e instance profile da EC2 |
   | `AmazonSSMFullAccess` | Acesso à EC2 e ao banco pelo Session Manager |

4. Abra o usuário, vá em **Security credentials → Create access key** e escolha **Command Line Interface (CLI)**.
5. Guarde a chave em um gerenciador de senhas. O segredo só aparece uma vez.

> `IAMFullAccess` permite ao usuário ampliar as próprias permissões. Trate essa chave como a de um administrador: não a compartilhe e troque-a periodicamente.

### Configurar a máquina

```bash
aws configure
```

```text
AWS Access Key ID [None]: <SUA_ACCESS_KEY_ID>
AWS Secret Access Key [None]: <SUA_SECRET_ACCESS_KEY>
Default region name [None]: us-east-1
Default output format [None]: json
```

Confira se a resposta mostra `user/terraform-deployer`, e não `root`:

```bash
aws sts get-caller-identity
```

## 2. Definir as variáveis

```bash
cd infra
cp terraform.tfvars.example terraform.tfvars
```

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `aws_region` | `us-east-1` | Região dos recursos |
| `project_name` | `desafio-votacao` | Prefixo dos nomes. Use minúsculas, números e hífens |
| `db_name` | `votacao_db` | Nome do banco |
| `db_username` | `votacao_user` | Usuário administrador do banco |
| `db_password` | **obrigatória** | De 8 a 128 caracteres ASCII, sem espaços e sem `/`, `@` ou `"` |
| `ec2_instance_type` | `t3.micro` | Tipo da EC2 (x86_64, família T) |
| `db_instance_class` | `db.t4g.micro` | Classe do RDS |
| `docker_image` | `ghcr.io/lucasg-nunes/desafio-votacao-backend:latest` | Imagem pública do backend |

A senha também pode vir da variável de ambiente `TF_VAR_db_password`. Nesse caso, remova `db_password` do `terraform.tfvars`, que tem precedência sobre ela.

**Em um fork**, troque o dono da imagem em `docker_image` e também no [`cd.yml`](../.github/workflows/cd.yml), onde o nome aparece em `env.IMAGE` e no script de deploy.

## 3. Provisionar

```bash
terraform init                     # baixa o provider
terraform fmt -check               # confere a formatação
terraform validate                 # confere sintaxe e referências
terraform plan -out=deploy.tfplan  # mostra o que vai mudar
terraform apply deploy.tfplan      # aplica exatamente o plano revisado
```

O RDS e o CloudFront são os recursos mais demorados. Ao final, veja os valores criados:

```bash
terraform output
```

| Output | Uso |
| --- | --- |
| `cloudfront_url` | URL pública e secret `CLOUDFRONT_URL` |
| `cloudfront_distribution_id` | Secret `CLOUDFRONT_DISTRIBUTION_ID` |
| `s3_bucket_name` | Secret `S3_BUCKET_NAME` |
| `ec2_instance_id` | Secret `EC2_INSTANCE_ID` e acesso via SSM |
| `ec2_public_ip` | Consulta. A porta 8080 só responde ao CloudFront |
| `rds_endpoint` | Endereço do banco, no formato `host:porta` |

### Arquivos que o Terraform gera

| Arquivo | Versionado | Por quê |
| --- | --- | --- |
| `.terraform.lock.hcl` | **Sim** | Fixa a versão do provider e seus checksums, para todos usarem o mesmo binário |
| `terraform.tfvars` | Não | Contém a senha do banco |
| `terraform.tfstate` e `.backup` | Não | Guardam **a senha em texto puro** e o mapa dos recursos |
| `*.tfplan` | Não | O plano também contém a senha. Mantenha a extensão: é ela que o `.gitignore` reconhece |

**Lock multiplataforma.** O lock traz checksums de Windows e Linux. Ao atualizar o provider, gere os dois de novo:

```bash
terraform providers lock -platform=windows_amd64 -platform=linux_amd64
```

**Cuidado com o state.** Ele fica só na sua máquina. Se for perdido, o Terraform deixa de reconhecer o que criou. Mantenha uma cópia criptografada e nunca rode o `apply` em duas máquinas ao mesmo tempo. Para trabalho em equipe, migre para um backend remoto, como S3 com criptografia e bloqueio.

## 4. Ligar o deploy automático

### Secrets do GitHub Actions

Cadastre os sete em **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Valor |
| --- | --- |
| `AWS_ACCESS_KEY_ID` | Chave de acesso usada pelo deploy |
| `AWS_SECRET_ACCESS_KEY` | Segredo dessa chave |
| `AWS_REGION` | `us-east-1` |
| `EC2_INSTANCE_ID` | Output `ec2_instance_id` |
| `S3_BUCKET_NAME` | Output `s3_bucket_name` |
| `CLOUDFRONT_DISTRIBUTION_ID` | Output `cloudfront_distribution_id` |
| `CLOUDFRONT_URL` | Output `cloudfront_url`. Deve começar com `https://` |

O `GITHUB_TOKEN`, usado para publicar no GHCR, é fornecido pelo próprio GitHub.

<details>
<summary><strong>Recomendado:</strong> um usuário só para o deploy, com permissões mínimas</summary>

O deploy não precisa criar infraestrutura. Um usuário separado, como `github-deployer`, limita o estrago se a chave vazar. Substitua os valores entre `<>`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ssm:SendCommand",
      "Resource": [
        "arn:aws:ssm:us-east-1::document/AWS-RunShellScript",
        "arn:aws:ec2:us-east-1:<ID_DA_CONTA>:instance/<EC2_INSTANCE_ID>"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "ssm:GetCommandInvocation",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::<S3_BUCKET_NAME>"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<S3_BUCKET_NAME>/*"
    },
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::<ID_DA_CONTA>:distribution/<CLOUDFRONT_DISTRIBUTION_ID>"
    }
  ]
}
```

</details>

### O que o `cd.yml` faz

Roda em todo push na `main` ou manualmente, em **Actions → CD → Run workflow**. Os dois jobs rodam em paralelo:

- **Backend:** publica a imagem no GHCR com as tags `latest` e o SHA do commit. Depois, via SSM, a EC2 baixa a imagem, troca o container e espera até 3 minutos pela resposta de `/v3/api-docs`. Se o backend não responder, o job falha e mostra o log.
- **Frontend:** gera o build com `VITE_API_URL` igual a `CLOUDFRONT_URL`, sincroniza com o S3 e invalida o cache do CloudFront.

### Primeiro deploy

1. No primeiro `apply`, a imagem pode ainda não existir. O `user_data` ignora essa falha e o CD faz a primeira subida.
2. O pacote criado no GHCR pode nascer **privado**, e a EC2 baixa a imagem sem login. Se o `docker pull` falhar com `denied` ou `unauthorized`, abra o pacote `desafio-votacao-backend` no seu perfil do GitHub e use **Package settings → Change visibility → Public**.
3. Rode o CD de novo em **Run workflow**.

## Acesso ao banco em produção

O RDS não tem endereço público e só aceita conexões da EC2. Os dois caminhos abaixo passam pelo Session Manager, sem abrir SSH nem expor o banco. Comece pegando os valores:

```bash
terraform output -raw ec2_instance_id
terraform output -raw rds_endpoint   # use sem o ":5432" final
```

### Opção A: túnel e DBeaver

Melhor para explorar dados com uma ferramenta gráfica. Deixe este comando aberto enquanto usar o banco:

```bash
aws ssm start-session --region us-east-1 --target <EC2_INSTANCE_ID> --document-name AWS-StartPortForwardingSessionToRemoteHost --parameters "host=<HOST_DO_RDS>,portNumber=5432,localPortNumber=5433"
```

No DBeaver, crie uma conexão PostgreSQL:

| Campo | Valor |
| --- | --- |
| Host | `localhost` |
| Port | `5433` (a 5432 costuma estar em uso pelo banco local) |
| Database | `votacao_db` |
| Username | `votacao_user` |
| Password | A senha definida no `terraform.tfvars` |
| Aba SSL | Marque **Use SSL** e escolha o modo `require` |

Use `require`, e não `verify-full`: pelo túnel, o host é `localhost` e não bate com o nome no certificado do RDS.

### Opção B: consulta pontual pelo terminal

Melhor para uma verificação rápida, sem instalar nada. Abra uma sessão na EC2:

```bash
aws ssm start-session --region us-east-1 --target <EC2_INSTANCE_ID>
```

Dentro dela, use o `psql` de um container temporário. A senha é pedida na hora e não fica no histórico:

```bash
sudo docker run --rm -it postgres:15-alpine psql "host=<HOST_DO_RDS> port=5432 dbname=votacao_db user=votacao_user sslmode=require"
```

```sql
SELECT decisao, count(*) FROM voto GROUP BY decisao;
```

> É o banco de produção, com o usuário administrador. Prefira consultas de leitura e faça alterações de esquema só por migrations do Flyway.

## Operação

**Logs do backend**, dentro de uma sessão na EC2:

```bash
sudo docker logs --tail 100 -f votacao-backend
```

**Falha no primeiro boot:** o log do `user_data` fica em `/var/log/cloud-init-output.log`.

**Voltar a uma versão anterior:** reverta o commit na `main`. O CD publica e implanta o estado anterior.

**Situações que exigem atenção:**

| Situação | Efeito | O que fazer |
| --- | --- | --- |
| Parar e iniciar a EC2 | O DNS público muda e o CloudFront perde a origem | Rodar `terraform apply` |
| Mudar senha, usuário, nome do banco ou imagem | O `user_data` muda e a **EC2 é recriada** | Atualizar o secret `EC2_INSTANCE_ID` e rodar o CD |
| Trocar `db_name` ou `db_username` | O **RDS é recriado e os dados são perdidos** | Fazer um snapshot manual antes |

## Destruir o ambiente

O `destroy` apaga o banco **sem snapshot final** (`skip_final_snapshot = true`). Se precisar dos dados, crie um snapshot antes:

```bash
aws rds create-db-snapshot --region us-east-1 --db-instance-identifier desafio-votacao-db --db-snapshot-identifier desafio-votacao-backup
```

O S3 recusa a exclusão de um bucket com arquivos, então esvazie-o primeiro:

```bash
terraform output -raw s3_bucket_name
aws s3 rm s3://<S3_BUCKET_NAME> --recursive
terraform destroy
```

Depois, desative o workflow **CD** no GitHub ou remova os secrets. Sem isso, o próximo push na `main` falha.

## Limitações conhecidas

Escolhas conscientes para manter o ambiente simples e barato:

- **Erros 403 e 404 da API viram a página inicial.** O CloudFront devolve `index.html` com status 200 nesses casos, para as rotas do React funcionarem, e a regra vale para a distribuição inteira. A API de negócio responde 400, 409 e 422, mas um 404 de `/external/cpf/*` é afetado.
- **Sem alta disponibilidade.** Há uma EC2 e um RDS em uma única zona, e o deploy causa uma breve interrupção.
- **CORS aberto (`*`) em produção.** A API não tem autenticação, como permite o enunciado. Não a use com dados reais.
- **CloudFront → EC2 em HTTP.** O tráfego fica restrito à prefix list, que inclui todas as distribuições do CloudFront, e não só a deste projeto.
- **Senha do banco no `user_data` e no state.** O IMDSv2 com um salto impede que o container a leia pelos metadados. Um próximo passo seria o AWS Secrets Manager.
