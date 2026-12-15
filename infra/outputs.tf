output "cloudfront_url" {
  description = "URL pública da aplicação. Use também como VITE_API_URL no build do frontend"
  value       = "https://${aws_cloudfront_distribution.main.domain_name}"
}

output "cloudfront_distribution_id" {
  description = "ID da distribuição, usado para invalidar o cache no deploy"
  value       = aws_cloudfront_distribution.main.id
}

output "s3_bucket_name" {
  description = "Bucket que recebe o build do frontend"
  value       = aws_s3_bucket.frontend.bucket
}

output "ec2_instance_id" {
  description = "ID da instância do backend, usado no deploy via SSM"
  value       = aws_instance.backend.id
}

output "ec2_public_ip" {
  description = "IP público do backend (a porta 8080 só aceita tráfego do CloudFront)"
  value       = aws_instance.backend.public_ip
}

output "rds_endpoint" {
  description = "Endereço do banco no formato host:porta"
  value       = aws_db_instance.postgres.endpoint
}
