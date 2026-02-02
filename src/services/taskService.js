// src/services/taskService.js
import httpClient from './httpClient';

/**
 * Obtiene la lista de tareas para un proyecto específico.
 * @param {number} projectId - El ID del proyecto.
 * @returns {Promise<Array>} - Un array de TaskDTO.
 */
export async function getTasksByProjectId(projectId) {
    const resp = await httpClient.get(`/api/v1/tasks/project/${projectId}`);
    return resp.data;
}

/**
 * Crea una nueva tarea.
 * @param {Object} payload - CreateTaskDTO { description, deadline, projectId, priorityName, assignedUserId }.
 * @returns {Promise<Object>} - El TaskDTO recién creado.
 */
export async function createTask(payload) {
    const resp = await httpClient.post('/api/v1/tasks', payload);
    return resp.data;
}

/**
 * Actualiza una tarea existente.
 * @param {number} id - El ID de la tarea.
 * @param {Object} payload - UpdateTaskDTO { description, deadline }.
 * @returns {Promise<Object>} - El TaskDTO actualizado.
 */
export async function updateTask(id, payload) {
    const resp = await httpClient.put(`/api/v1/tasks/${id}`, payload);
    return resp.data;
}

/**
 * Elimina una tarea (soft delete).
 * @param {number} id - El ID de la tarea a eliminar.
 * @returns {Promise<void>}
 */
export async function deleteTask(id) {
    await httpClient.delete(`/api/v1/tasks/${id}`);
}


/**
 * Obtiene todas las prioridades de tarea disponibles.
 * @returns {Promise<Array>} - Un array de TaskPriorityDTO.
 */
export async function getAllPriorities() {
    const resp = await httpClient.get('/api/v1/priorities');
    return resp.data;
}

/**
 * Obtiene todos los estados de tarea disponibles (Pendiente, En Progreso, etc.).
 * @returns {Promise<Array>} - Un array de TaskStatusDTO.
 */
export async function getAllTaskStatuses() {
    const resp = await httpClient.get('/api/v1/task-status');
    return resp.data;
}

/**
 * Cambia el estado de una tarea específica.
 * @param {number} taskId - El ID de la tarea.
 * @param {number} newStatusSortOrder - El sortOrder del nuevo estado.
 * @returns {Promise<Object>} - El TaskDTO con el estado actualizado.
 */
export async function changeTaskStatus(taskId, newStatusSortOrder) {
    const resp = await httpClient.patch(`/api/v1/tasks/${taskId}/status/${newStatusSortOrder}`);
    return resp.data;
}

/**
 * Actualiza la fase de una tarea específica.
 * @param {number} taskId - El ID de la tarea
 * @param {number} phaseId - El ID de la nueva fase
 * @returns {Promise<Object>} - El TaskDTO actualizado
 */
export async function updateTaskPhase(taskId, phaseId) {
    const resp = await httpClient.patch(`/api/v1/tasks/${taskId}/phase/${phaseId}`);
    return resp.data;
}

export async function getMyOwnTasks() {
    const resp = await httpClient.get('/api/v1/tasks/my-tasks');
    return resp.data;
}

export async function getTasksByProject(projectId) {
    const resp = await httpClient.get(`/api/v1/tasks/project/${projectId}`);
    return resp.data;
}


export async function getAllTasks() {
    const resp = await httpClient.get('/api/v1/tasks');
    return resp.data;
}