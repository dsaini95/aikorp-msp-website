// AIKorp website: a Static Web App, plus a storage account that keeps enquiries in India.
@description('Static Web Apps is offered in a few regions only. The site itself is served worldwide.')
@allowed(['eastasia', 'westeurope', 'centralus', 'eastus2', 'westus2'])
param siteLocation string = 'eastasia'
param dataLocation string = 'centralindia'
@description('Free has no uptime guarantee from Microsoft. Standard has one, for a monthly fee.')
@allowed(['Free', 'Standard'])
param sku string = 'Free'

var tags = { app: 'aikorp-website' }

resource site 'Microsoft.Web/staticSites@2024-04-01' = {
  name: 'swa-aikorp-web'
  location: siteLocation
  tags: tags
  sku: { name: sku, tier: sku }
  properties: { allowConfigFileUpdates: true, stagingEnvironmentPolicy: 'Enabled' }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'staikorp${uniqueString(resourceGroup().id)}'
  location: dataLocation
  tags: tags
  kind: 'StorageV2'
  sku: { name: 'Standard_LRS' }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
    allowBlobPublicAccess: false
  }
}

resource tables 'Microsoft.Storage/storageAccounts/tableServices@2023-05-01' = { parent: storage, name: 'default' }
resource enquiries 'Microsoft.Storage/storageAccounts/tableServices/tables@2023-05-01' = { parent: tables, name: 'enquiries' }

output siteName string = site.name
output siteHost string = site.properties.defaultHostname
output storageName string = storage.name
