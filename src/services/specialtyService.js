// src/services/specialtyService.js
import httpClient from './httpClient'

// Ahora las rutas incluyen /api/v1

export function getAllSpecialties() {
  return httpClient.get('/api/v1/specialties')
}

export function getSpecialtyById(id) {
  return httpClient.get(`/api/v1/specialties/${id}`)
}

// Si más adelante ADMIN necesita crear/editar/eliminar:
export function createSpecialty(name) {
  return httpClient.post('/api/v1/specialties', {name})
}
export function updateSpecialty(id, payload) {
  return httpClient.put(`/api/v1/specialties/${id}`, payload)
}
export function deleteSpecialty(id) {
  return httpClient.delete(`/api/v1/specialties/${id}`)
}
