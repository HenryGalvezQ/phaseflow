// src/services/clientService.js
import httpClient from './httpClient'

/**
 * Crea un nuevo cliente en el backend.
 * @param {Object} createClientDTO – { phone, address, userId, institutionId, specialtyId }
 * @returns {Promise<Object>} – ClientDTO recién creado
 */
export async function createClient(createClientDTO) {
  const resp = await httpClient.post('/api/v1/clients', createClientDTO)
  return resp.data
}

/**
 * Obtiene el cliente asociado a un userId determinado.
 * Se asume que el backend expone GET /api/v1/clients/{userId}, donde {userId} es el ID numérico
 * que viene dentro del JWT. Si existe, retorna 200 + ClientDTO; si no existe, retorna 404.
 * @param {number} userId
 * @returns {Promise<Object>} – ClientDTO si existe
 */
export async function getClientByUserId(userId) {
  const resp = await httpClient.get(`/api/v1/clients/user/${userId}`) // CORREGIDO: La documentación del backend indica /api/v1/clients/user/{userId}
  return resp.data
}

/**
 * Obtiene la lista completa de todos los clientes (Solo para ADMIN).
 * @returns {Promise<Array>} - Un array de todos los ClientDTO.
 */
export async function getAllClients() {
  const resp = await httpClient.get('/api/v1/clients');
  return resp.data;
}

/**
 * Obtiene la lista completa de usuarios (colaboradores).
 * Nota: Idealmente, esta función residiría en un `userService.js`,
 * pero se añade aquí según lo solicitado.
 * @returns {Promise<Array>} - Un array de UserDTO.
 */
export async function getAllUsers() {
  const resp = await httpClient.get('/api/v1/users?page=0&size=200');// Endpoint para listar usuarios
  return resp.data;
}

export async function getMyClientProfile() {
  // Llama a la ruta correcta documentada en la API.
  const resp = await httpClient.get(`/api/v1/clients/me`)
  return resp.data
}

export async function getClientById(clientId) {
  const resp = await httpClient.get(`/api/v1/clients/${clientId}`);
  return resp.data;
}

/**
 * Actualiza el perfil de un cliente existente.
 * @param {number} clientId - El ID del cliente a actualizar.
 * @param {Object} payload - UpdateClientDTO { phone, address, institutionId, specialtyId }.
 * @returns {Promise<Object>} - El ClientDTO actualizado.
 */
export async function updateClient(clientId, payload) {
  const resp = await httpClient.put(`/api/v1/clients/${clientId}`, payload);
  return resp.data;
}
