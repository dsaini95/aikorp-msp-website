<# Run once in Azure Cloud Shell (PowerShell). Creates storage for enquiries and connects the contact form to it.
   It does not change your site's domain, plan or deployment key. Safe to run again. #>
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/find-site.ps1"
function Assert-Ok($what) { if ($LASTEXITCODE) { throw "$what failed. Read the message above." } }

$site = Get-AikorpSite
if ((Read-Host "Add enquiry storage to '$($site.name)' in resource group '$($site.group)'? (y/n)") -ne 'y') { return }

$storage = az deployment group create -g $site.group -n aikorp-enquiries -f "$PSScriptRoot/main.bicep" --query properties.outputs.storageName.value -o tsv
Assert-Ok 'Creating the storage account'
$conn = az storage account show-connection-string -g $site.group -n $storage --query connectionString -o tsv
Assert-Ok 'Reading the storage key'
az staticwebapp appsettings set -n $site.name -g $site.group --setting-names "LEADS_STORAGE=$conn" -o none
Assert-Ok 'Saving the setting'
Write-Host "Done. Enquiries are saved in the table 'enquiries' in storage account '$storage'."
