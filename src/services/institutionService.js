// src/services/institutionService.js
import httpClient from './httpClient'

// Ahora rutas: /api/v1/institutions

export function getAllInstitutions() {
  return httpClient.get('/api/v1/institutions')
}

export function getInstitutionById(id) {
  return httpClient.get(`/api/v1/institutions/${id}`)
}

// Si más adelante necesitas crear/editar/eliminar (solo ADMIN):
export function createInstitution(name) {
  return httpClient.post('/api/v1/institutions', {
    name,
  })
}
export function updateInstitution(id, payload) {
  return httpClient.put(`/api/v1/institutions/${id}`, payload)
}
export function deleteInstitution(id) {
  return httpClient.delete(`/api/v1/institutions/${id}`)
}
