locals {
  api_buckets = toset([
    cloudflare_r2_bucket.files.name,
    cloudflare_r2_bucket.review_photos.name,
  ])
}

resource "cloudflare_r2_bucket" "files" {
  account_id = var.cloudflare_account_id
  name       = "swoosh"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket" "review_photos" {
  account_id = var.cloudflare_account_id
  name       = "swoosh-private"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket" "database_copies" {
  account_id = var.cloudflare_account_id
  name       = "swoosh-backups"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_custom_domain" "files" {
  account_id  = var.cloudflare_account_id
  bucket_name = cloudflare_r2_bucket.files.name
  zone_id     = var.cloudflare_zone_id
  domain      = "swoosh-files.serlisovyk.dev"
  enabled     = true
  min_tls     = "1.2"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket_cors" "api" {
  for_each = local.api_buckets

  account_id  = var.cloudflare_account_id
  bucket_name = each.value

  rules = [{
    allowed = {
      methods = ["GET", "PUT"]
      headers = ["Content-Type"]
      origins = [
        "https://${local.web_domain}",
        "https://${local.admin_domain}",
        "http://localhost:3100",
        "http://localhost:5200",
      ]
    }
  }]
}

resource "cloudflare_r2_bucket_lifecycle" "api" {
  for_each = local.api_buckets

  account_id  = var.cloudflare_account_id
  bucket_name = each.value

  rules = [
    {
      id         = "Default Multipart Abort Rule"
      enabled    = true
      conditions = { prefix = "" }

      abort_multipart_uploads_transition = {
        condition = { type = "Age", max_age = 7 * 24 * 60 * 60 }
      }
    },
    {
      id         = "Uploads deleting"
      enabled    = true
      conditions = { prefix = "uploads/" }

      delete_objects_transition = {
        condition = { type = "Age", max_age = 24 * 60 * 60 }
      }
    },
  ]
}

resource "cloudflare_r2_bucket_lifecycle" "database_copies" {
  account_id  = var.cloudflare_account_id
  bucket_name = cloudflare_r2_bucket.database_copies.name

  rules = [
    {
      id         = "Default Multipart Abort Rule"
      enabled    = true
      conditions = { prefix = "" }

      abort_multipart_uploads_transition = {
        condition = { type = "Age", max_age = 7 * 24 * 60 * 60 }
      }
    },
    {
      id         = "Old copies deleting"
      enabled    = true
      conditions = { prefix = "" }

      delete_objects_transition = {
        condition = { type = "Age", max_age = 30 * 24 * 60 * 60 }
      }
    },
  ]
}
