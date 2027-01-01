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
