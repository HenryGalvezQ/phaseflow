// src/services/projectRequestService.js
import httpClient from "./httpClient";
import { useAuthStore } from "@/store/auth";

// Obtiene la lista de proyectos que pertenecen al usuario actual (por userId)
export async function createProjectRequest(data) {
  // Obtener userId desde el store de auth
  const authStore = useAuthStore();
  const userId = authStore.user?.id;

  if (!userId) {
    throw new Error("Usuario no autenticado");
  }

  const requestBody = {
    ...data,
    // --- LÍNEA CORREGIDA ---
    // Se usa el 'clientId' del store en lugar del 'userId'.
    clientId: authStore.clientId
  }
  console.log("createProjectReuqest", requestBody);

  const resp = await httpClient.post("/api/v1/project-requests", requestBody);
  console.log("REQUEST_SERVICE", resp);

  return resp.data;
}

export async function getAllProjectRequests() {
  const authStore = useAuthStore()
  const user = authStore.user

  if (!user || user.role !== 'ROLE_ADMIN') {
    throw new Error('Acceso no autorizado. Solo administradores pueden ver todas las solicitudes.')
  }

  try {
    const resp = await httpClient.get('/api/v1/project-requests')
    console.log('getAllProjectRequests → respuesta:', resp.data)
    return resp.data
  } catch (error) {
    console.error('Error al obtener solicitudes de proyecto:', error.response?.data || error.message)
    throw error
  }
}

// Obtiene las solicitudes de proyecto de un cliente (solo ADMIN o el mismo cliente)
export async function getProjectRequestsByClientId() {
  const authStore = useAuthStore()
  const user = authStore.user

  if (!user) {
    throw new Error('Usuario no autenticado')
  }

  // --- LÍNEA CORREGIDA ---
  // Se usa el 'clientId' del store en lugar del 'user.id'.
  const clientId = authStore.clientId

  try {
    const resp = await httpClient.get(`/api/v1/project-requests/client/${clientId}`)
    console.log('Solicitudes del cliente:', resp.data)
    return resp.data
  } catch (error) {
    console.error('Error al obtener solicitudes del cliente:', error.response?.data || error.message)
    throw error
  }
}


// Cambia el estado de una solicitud de proyecto
export async function changeRequestStatus(requestId, newStatus) {
  const authStore = useAuthStore();
  const user = authStore.user;

  if (!user || user.role !== 'ROLE_ADMIN') {
    throw new Error('Acceso no autorizado. Solo administradores pueden cambiar el estado de las solicitudes.');
  }

  try {
    const resp = await httpClient.patch(`/api/v1/project-requests/${requestId}/status`, {
      status: newStatus
    });
    console.log(`Estado de solicitud ${requestId} actualizado a ${newStatus}`);
    return resp.data;
  } catch (error) {
    console.error(`Error al cambiar el estado de la solicitud ${requestId}:`, error.response?.data || error.message);
    throw error;
  }
}

export async function updateProjectRequestWithProjectId(solicitud, projectId) {
  try {
    const updatedBody = {
      title: solicitud.title,
      description: solicitud.description,
      proposedTopic: solicitud.proposedTopic,
      clientId: solicitud.clientId,
      createdProjectId: projectId,
      status: solicitud.status // mantiene el mismo estado: REVISANDO
    };

    const resp = await httpClient.put(`/api/v1/project-requests/${solicitud.id}`, updatedBody);
    console.log('Solicitud actualizada con createdProjectId:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('Error al actualizar solicitud:', err);
    throw err;
  }
}


//Al final del archivo, agrega esta función
export async function updateProjectRequest(id, data) {
  try {
    const response = await httpClient.put(`/api/v1/project-requests/${id}`, data)
    return response.data
  } catch (error) {
    console.error('Error actualizando la solicitud de proyecto:', error)
    throw error
  }
}

export async function getProjectRequestById(id) {
  try {
    const resp = await httpClient.get(`/api/v1/project-requests/${id}`);
    return resp.data;
  } catch (err) {
    console.error('Error al obtener solicitud por ID:', err);
    throw err;
  }
}

export async function markRequestAsSeen(requestId) {
  const authStore = useAuthStore();
  const user = authStore.user;

  if (!user || user.role !== 'ROLE_ADMIN') {
    throw new Error('Acceso no autorizado. Solo administradores pueden marcar solicitudes como vistas.');
  }

  try {
    const resp = await httpClient.patch(`/api/v1/project-requests/${requestId}/seen`);
    console.log(`Solicitud ${requestId} marcada como vista`);
    return resp.data;
  } catch (error) {
    console.error(`Error al marcar solicitud ${requestId} como vista:`, error.response?.data || error.message);
    throw error;
  }
}