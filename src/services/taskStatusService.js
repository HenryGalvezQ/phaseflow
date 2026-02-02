// src/services/taskStatusService.js
import httpClient from "./httpClient";

// Listar todos los estados de tarea
export async function getAllTaskStatus() {
  const response = await httpClient.get("/api/v1/task-status");
  console.log("TASK STATUS", response.data);
  return response;
}

// Obtener un estado por ID
export function getTaskStatusById(id) {
  return httpClient.get(`/api/v1/task-status/${id}`);
}

// Crear un nuevo estado de tarea
export async function createTaskStatus(payload) {
  return await httpClient.post('/api/v1/task-status', payload);
}

// Actualizar un estado de tarea
export async function updateTaskStatus(id, payload) {
  return await httpClient.put(`/api/v1/task-status/${id}`, payload);
}

// Eliminar un estado de tarea (soft delete)
export async function deleteTaskStatus(id) {
  return await httpClient.delete(`/api/v1/task-status/${id}`);
}