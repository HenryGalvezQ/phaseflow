// src/services/taskStatusTransitionService.js
import httpClient from "./httpClient";

// Listar todas las transiciones
export async function getAllTransitions() {
  const response = await httpClient.get("/api/v1/task-status-transitions");
  return response;
}

// Obtener una transición por ID
export function getTransitionById(id) {
  return httpClient.get(`/api/v1/task-status-transitions/${id}`);
}

// Crear una nueva transición
export async function createTransition(payload) {
  // payload: { fromStatusId, toStatusId, roleId }
  return await httpClient.post('/api/v1/task-status-transitions', payload);
}

// Eliminar una transición (soft delete)
export async function deleteTransition(id) {
  return await httpClient.delete(`/api/v1/task-status-transitions/${id}`);
}