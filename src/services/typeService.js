// src/services/typeService.js
import httpClient from "./httpClient";

// Listar todos los tipos
export async function getAllTypes() {
  const response = await httpClient.get("/api/v1/types");
  console.log("TYPES", response.data);

  return response;
}

// Obtener un tipo por ID (en caso de que lo necesites luego)
export function getTypeById(id) {
  return httpClient.get(`/api/v1/types/${id}`);
}

// Actualizar un tipo

export async function updateType(updatedPorjectType) {
  return await httpClient.put(`/api/v1/types/${updatedPorjectType.id}`, updatedPorjectType)
}

// Eliminar un tipo

export async function deleteType(id) {
  return await httpClient.delete(`/api/v1/types/${id}`)
}

// *** NUEVA FUNCIÓN AÑADIDA ***
// Crear un nuevo tipo de proyecto
export async function createType(payload) {
  return await httpClient.post('/api/v1/types', payload);
}