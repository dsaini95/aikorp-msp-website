<# Run once in Azure Cloud Shell (PowerShell). Registers the Microsoft sign-in for the
   deletion check page and prints its ID. Free. No password or secret is created.
   Safe to run again. To try it on a preview address first, add -Preview https://...azurestaticapps.net
   and run it again without -Preview when you are done, which removes that address. #>
param([string]$Preview, [string]$Name = 'AIKorp Deletion Check')
$ErrorActionPreference = 'Stop'
function Assert-Ok($what) { if ($LASTEXITCODE) { throw "$what failed. Read the message above." } }

$pages = @('https://www.aikorp.in/deletion-check')
if ($Preview) {
  $u = [uri]$Preview
  if ($u.Scheme -ne 'https' -or $u.Host -notlike '*.azurestaticapps.net') { throw 'The preview address must start with https:// and end with .azurestaticapps.net' }
  $pages += "https://$($u.Host)/deletion-check"
}

$tenant = az account show --query tenantDisplayName -o tsv; Assert-Ok 'Reading your account (run az login first)'
if ((Read-Host "Register '$Name' in the directory '$tenant'? (y/n)") -ne 'y') { return }

# Look the permission IDs up instead of trusting numbers typed into a script.
$graph = '00000003-0000-0000-c000-000000000000'
$scopes = az ad sp show --id $graph --query "oauth2PermissionScopes[?value=='User.Read.All' || value=='Group.Read.All'].{id:id, type:'Scope'}" -o json | ConvertFrom-Json
Assert-Ok 'Reading Microsoft Graph permissions'
if (@($scopes).Count -ne 2) { throw 'Microsoft Graph did not return both permissions.' }

$found = @(az ad app list --filter "displayName eq '$Name'" --query '[].{id:id, appId:appId}' -o json | ConvertFrom-Json); Assert-Ok 'Looking for the app'
if ($found.Count -gt 1) { throw "There are $($found.Count) apps called '$Name'. Delete the spare ones in the Entra admin center first." }
if ($found.Count -eq 0) {
  $app = az ad app create --display-name $Name --sign-in-audience AzureADMultipleOrgs --query '{id:id, appId:appId}' -o json | ConvertFrom-Json
  Assert-Ok 'Creating the app'
} else { $app = $found[0] }

$body = @{
  spa = @{ redirectUris = $pages }
  info = @{ marketingUrl = 'https://www.aikorp.in/deletion-check'; privacyStatementUrl = 'https://www.aikorp.in/privacy' }
  requiredResourceAccess = @(@{ resourceAppId = $graph; resourceAccess = @($scopes) })
}
$file = New-TemporaryFile
try {
  $body | ConvertTo-Json -Depth 6 | Set-Content $file
  az rest --method PATCH --uri "https://graph.microsoft.com/v1.0/applications/$($app.id)" --headers 'Content-Type=application/json' --body "@$file"
  Assert-Ok 'Saving the settings'
} finally { Remove-Item $file }

Write-Host "Application ID: $($app.appId)"
Write-Host 'It is not a secret. Put it in src/config.mjs as deletionAppId.'
