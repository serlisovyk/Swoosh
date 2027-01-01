locals {
  web_domain   = "swoosh.serlisovyk.dev"
  admin_domain = "admin.swoosh.serlisovyk.dev"
  api_domain   = "api.swoosh.serlisovyk.dev"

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

resource "cloudflare_turnstile_widget" "shop" {
  account_id = var.cloudflare_account_id
  name       = "swoosh"
  domains    = ["localhost", local.web_domain]
  mode       = "managed"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.cloudflare_zone_id
  name    = local.web_domain
  type    = "CNAME"
  content = "86198e806e334faf.vercel-dns-017.com"
  ttl     = 1
  proxied = false
}

resource "cloudflare_dns_record" "admin" {
  zone_id = var.cloudflare_zone_id
  name    = local.admin_domain
  type    = "CNAME"
  content = "b0908a6fb48534f9.vercel-dns-017.com"
  ttl     = 1
  proxied = false
}

resource "cloudflare_dns_record" "api" {
  zone_id = var.cloudflare_zone_id
  name    = local.api_domain
  type    = "A"
  content = "176.117.78.173"
  ttl     = 1
  proxied = false
}

resource "cloudflare_dns_record" "resend_dkim" {
  zone_id = var.cloudflare_zone_id
  name    = "resend._domainkey.${local.web_domain}"
  type    = "TXT"
  content = "\"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDUcD2ehQB4c8dQ6PJFmVF4VlCCrL13qvCe62LxGtK3AQ+m29yIY5dNEStwwfiX7yg0jIUhqHTWmrXSqZmRHnBS777CmqNPKxLHtuBqxsAi+q7RIvF2GXxvwzMYlfVzNExNvrLuO6Jcfn/SstWm0Pg4uOon6Zsiy70hJQW57HUGpwIDAQAB\""
  ttl     = 3600
}

resource "cloudflare_dns_record" "resend_return_path" {
  zone_id = var.cloudflare_zone_id
  name    = "send.${local.web_domain}"
  type    = "CNAME"
  content = "send.forge.rmta.net"
  ttl     = 3600
  proxied = false
}

resource "cloudflare_dns_record" "resend_return_path_eu" {
  zone_id = var.cloudflare_zone_id
  name    = "rsend.${local.web_domain}"
  type    = "CNAME"
  content = "rsend-euw1.forge.rmta.net"
  ttl     = 3600
  proxied = false
}

resource "cloudflare_dns_record" "dmarc" {
  zone_id = var.cloudflare_zone_id
  name    = "_dmarc.serlisovyk.dev"
  type    = "TXT"
  content = "\"v=DMARC1; p=none;\""
  ttl     = 1
}
