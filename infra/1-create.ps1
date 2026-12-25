<# Run once in Azure Cloud Shell (PowerShell), after gh auth login. Creates the website and its enquiry
   storage, connects the contact form, and gives GitHub the deployment key. Safe to run again. #>
param(
  [string]$Repo = 'dsaini95/aikorp-msp-website',
  [string]$ResourceGroup = 'rg-aikorp-web',
  [ValidateSet('Free', 'Standard')][string]$Sku = 'Free'
)
$ErrorActionPreference = 'Stop'
function Assert-Ok($what) { if ($LASTEXITCODE) { throw "$what failed. Read the message above." } }

$sub = az account show --query name -o tsv; Assert-Ok 'Reading your subscription (run az login first)'
if ((Read-Host "Create the website in subscription '$sub'? (y/n)") -ne 'y') { return }

az group create -n $ResourceGroup -l centralindia -o none; Assert-Ok 'Creating the resource group'
$out = az deployment group create -g $ResourceGroup -n aikorp-website -f "$PSScriptRoot/main.bicep" -p sku=$Sku --query properties.outputs -o json | ConvertFrom-Json
Assert-Ok 'Creating the website'
$site = $out.siteName.value

$conn = az storage account show-connection-string -g $ResourceGroup -n $out.storageName.value --query connectionString -o tsv
Assert-Ok 'Reading the storage key'
az staticwebapp appsettings set -n $site -g $ResourceGroup --setting-names "LEADS_STORAGE=$conn" -o none
Assert-Ok 'Connecting the contact form'

$token = az staticwebapp secrets list -n $site -g $ResourceGroup --query properties.apiKey -o tsv
Assert-Ok 'Reading the deployment key'
$sent = $false
if (Get-Command gh -ErrorAction SilentlyContinue) {
  $token | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN -R $Repo
  $sent = $LASTEXITCODE -eq 0
}
if ($sent) { Write-Host 'The deployment key is saved in GitHub.' }
else {
  Write-Host "Save this key as a secret named AZURE_STATIC_WEB_APPS_API_TOKEN. Do not share it with anyone."
  Write-Host "https://github.com/$Repo/settings/secrets/actions/new"
  Write-Host $token
}
Write-Host "Azure address of the site: $($out.siteHost.value)"
