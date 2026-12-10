# Test lay token Maersk preprod - chi in ket qua, KHONG in token/secret
param([string]$CredFile = "$PSScriptRoot\maersk_cred.txt", [string]$Scope = "")
$lines = Get-Content $CredFile | Where-Object { $_.Trim() -ne "" }
$key = $lines[0].Trim(); $secret = $lines[1].Trim()
$body = @{ grant_type = "client_credentials"; client_id = $key; client_secret = $secret }
if ($Scope) { $body.scope = $Scope }
try {
  $r = Invoke-WebRequest -UseBasicParsing -Method Post `
    -Uri "https://api-stage.maersk.com/customer-identity/oauth/v2/access_token" `
    -ContentType "application/x-www-form-urlencoded" `
    -Headers @{ "Consumer-Key" = $key; "Cache-Control" = "no-cache" } -Body $body
  $j = $r.Content | ConvertFrom-Json
  "HTTP $($r.StatusCode) - LAY TOKEN OK"
  "token_type=$($j.token_type) expires_in=$($j.expires_in) scope=$($j.scope)"
} catch {
  $resp = $_.Exception.Response
  if ($resp) {
    $sr = New-Object System.IO.StreamReader($resp.GetResponseStream())
    "HTTP $([int]$resp.StatusCode) - LOI"; $sr.ReadToEnd()
  } else { "LOI KET NOI: $($_.Exception.Message)" }
}
