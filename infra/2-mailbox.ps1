<# Sends each enquiry to support@aikorp.in through its GoDaddy mailbox. Run in Azure Cloud Shell (PowerShell).
   Asks for the mailbox password, which is hidden as you type and saved only in the site's Azure settings.
   Run it again after you change the mailbox password. #>
param([string]$Mailbox = 'support@aikorp.in', [string]$SendTo = $Mailbox, [string]$Server = 'smtpout.secureserver.net')
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/find-site.ps1"
$site = Get-AikorpSite
$secret = Read-Host "Password for $Mailbox (hidden)" -MaskInput
if (-not $secret) { throw 'No password entered. Nothing was changed.' }

# Check the password with the mail server before saving it.
$smtp = [System.Net.Security.SslStream]::new([System.Net.Sockets.TcpClient]::new($Server, 465).GetStream())
$smtp.AuthenticateAsClient($Server)
$in = [System.IO.StreamReader]::new($smtp); $out = [System.IO.StreamWriter]::new($smtp); $out.NewLine = "`r`n"; $out.AutoFlush = $true
function Send($line) { if ($line) { $out.WriteLine($line) }; do { $r = $in.ReadLine() } while ($r -match '^\d{3}-'); $r }
$null = Send; $null = Send 'EHLO aikorp.in'
$login = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("`0$Mailbox`0$secret"))
$answer = Send "AUTH PLAIN $login"
$out.WriteLine('QUIT'); $smtp.Dispose()
if ($answer -notmatch '^235') { throw "The mail server refused the sign-in: $answer" }

az staticwebapp appsettings set -n $site.name -g $site.group -o none --setting-names "SMTP_HOST=$Server" "SMTP_USER=$Mailbox" "SMTP_PASSWORD=$secret" "MAIL_TO=$SendTo"
if ($LASTEXITCODE) { throw 'Saving the settings failed. Read the message above.' }
Write-Host "Done. New enquiries are emailed to $SendTo."
