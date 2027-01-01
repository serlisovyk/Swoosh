resource "cloudflare_turnstile_widget" "shop" {
  account_id = var.cloudflare_account_id
  name       = "swoosh"
  domains    = ["localhost", local.web_domain]
  mode       = "managed"

  lifecycle {
    prevent_destroy = true
  }
}
