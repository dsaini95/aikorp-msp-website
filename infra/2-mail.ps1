<# Optional. Sends each enquiry to support@aikorp.in through your own Microsoft 365 tenant.
   The app gets no tenant-wide permission: Exchange limits it to one mailbox.
   Run in PowerShell 7 with the Az CLI signed in to the subscription, as Exchange Administrator + Application Administrator. #>
param(
  [string]$Mailbox = 'support@aikorp.in', [string]$SendTo = $Mailbox,
  [int]$SecretMonths = 12
)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/find-site.ps1"
$site = Get-AikorpSite
foreach ($m in 'Microsoft.Graph.Applications', 'ExchangeOnlineManagement') { if (-not (Get-Module -ListAvailable $m)) { Install-Module $m -Scope CurrentUser -Force } }
Connect-MgGraph -Scopes 'Application.ReadWrite.All' -NoWelcome
Connect-ExchangeOnline -ShowBanner:$false
$box = Get-Mailbox $Mailbox

$name = 'Aikorp website mail'
$app = Get-MgApplication -Filter "displayName eq '$name'" | Select-Object -First 1
if (-not $app) { $app = New-MgApplication -DisplayName $name -SignInAudience AzureADMyOrg }
$sp = Get-MgServicePrincipal -Filter "appId eq '$($app.AppId)'"
if (-not $sp) { $sp = New-MgServicePrincipal -AppId $app.AppId; Start-Sleep 20 }

if (-not (Get-ServicePrincipal | Where-Object AppId -eq $app.AppId)) { New-ServicePrincipal -AppId $app.AppId -ObjectId $sp.Id -DisplayName $name | Out-Null }
$scope = 'Aikorp website mailbox'
if (-not (Get-ManagementScope | Where-Object Name -eq $scope)) { New-ManagementScope -Name $scope -RecipientRestrictionFilter "PrimarySmtpAddress -eq '$($box.PrimarySmtpAddress)'" | Out-Null }
if (-not (Get-ManagementRoleAssignment | Where-Object Name -eq $scope)) { New-ManagementRoleAssignment -Name $scope -App $sp.Id -Role 'Application Mail.Send' -CustomResourceScope $scope | Out-Null }
Test-ServicePrincipalAuthorization -Identity $sp.Id -Resource $Mailbox | Format-Table RoleName, AllowedResourceScope, InScope

$end = (Get-Date).AddMonths($SecretMonths)
$secret = Add-MgApplicationPassword -ApplicationId $app.Id -PasswordCredential @{ displayName = 'website'; endDateTime = $end }
az staticwebapp appsettings set -n $site.name -g $site.group -o none --setting-names "MAIL_TENANT_ID=$((Get-MgContext).TenantId)" "MAIL_CLIENT_ID=$($app.AppId)" "MAIL_CLIENT_SECRET=$($secret.SecretText)" "MAIL_FROM=$Mailbox" "MAIL_TO=$SendTo"
if ($LASTEXITCODE) { throw 'Saving the settings failed. Read the message above.' }
Write-Host "Done. Exchange can take up to two hours to apply the permission. Renew the secret before $($end.ToString('d MMM yyyy')) by running this script again."
