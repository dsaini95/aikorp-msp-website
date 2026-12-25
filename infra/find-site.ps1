# Finds the Static Web App that 1-create.ps1 made. Used by the mail script.
function Get-AikorpSite {
  $found = @(az staticwebapp list --query "[?name=='swa-aikorp-web'].{name:name, group:resourceGroup}" -o json | ConvertFrom-Json)
  if ($LASTEXITCODE) { throw 'Could not list your sites. Run az login first.' }
  if ($found.Count -ne 1) { throw "swa-aikorp-web is not in this subscription. Run 1-create.ps1, or switch with: az account set --subscription '<name>'" }
  $found[0]
}
