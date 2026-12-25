# Finds the existing Static Web App by its default address. Used by the other scripts.
function Get-AikorpSite {
  $found = @(az staticwebapp list --query "[?contains(defaultHostname, 'gray-bay-01de26610')].{name:name, group:resourceGroup}" -o json | ConvertFrom-Json)
  if ($LASTEXITCODE) { throw 'Could not list your sites. Run az login first.' }
  if ($found.Count -ne 1) { throw "The AIKorp site is not in this subscription. Switch with: az account set --subscription '<name>'" }
  $found[0]
}
