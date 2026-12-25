// Storage for website enquiries, kept in India. The website itself is the Static Web App you already have.
param location string = 'centralindia'

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'staikorp${uniqueString(resourceGroup().id)}'
  location: location
  tags: { app: 'aikorp-website' }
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

output storageName string = storage.name
