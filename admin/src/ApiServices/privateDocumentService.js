import api from './axiosConfig'

export async function downloadVendorDocument(vendorId, documentId) {
  const response = await api.get(`/vendors/documents/${encodeURIComponent(vendorId)}/${encodeURIComponent(documentId)}`, { responseType: 'blob' })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = 'kyc-document'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
