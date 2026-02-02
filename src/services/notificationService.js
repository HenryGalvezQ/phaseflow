// src/services/notificationService.js
import { getAllProjectRequests } from './projectRequestService';
import { getAllTasks } from './taskService';

// ============================================
// FUNCIONES INDIVIDUALES (MODULARIZADAS)
// ============================================

/**
 * Cuenta las solicitudes con estado PENDIENTE
 */
export async function getPendingRequestsCount() {
  try {
    const requests = await getAllProjectRequests();
    return requests.filter(req => req.status === 'PENDIENTE').length;
  } catch (error) {
    console.error('Error obteniendo solicitudes pendientes:', error);
    return 0;
  }
}

/**
 * Cuenta las solicitudes PENDIENTES y NO VISTAS (para el modal)
 */
export async function getPendingAndUnseenRequestsCount() {
  try {
    const requests = await getAllProjectRequests();
    return requests.filter(req => req.status === 'PENDIENTE' && !req.seen).length;
  } catch (error) {
    console.error('Error obteniendo solicitudes pendientes no vistas:', error);
    return 0;
  }
}

/**
 * Cuenta los proyectos que tienen al menos una tarea en revisión
 * OPTIMIZADO: Usa getAllTasks() en lugar de iterar proyecto por proyecto
 */
export async function getProjectsWithTasksInReviewCount() {
  try {
    const allTasks = await getAllTasks();
    
    // Contar proyectos únicos con tareas en revisión
    const projectIdsWithReview = new Set();
    allTasks.forEach(task => {
      if (task.status?.name === 'En Revisión') {
        projectIdsWithReview.add(task.projectId);
      }
    });
    
    return projectIdsWithReview.size;
  } catch (error) {
    console.error('Error obteniendo proyectos con tareas en revisión:', error);
    return 0;
  }
}

/**
 * Obtiene proyectos y numero de tareas con estado: en Revision
 */

export async function getProjectsWithTasksInReviewDetails() {
  try {
    const allTasks = await getAllTasks();
    
    const projectTaskCounts = {};
    
    allTasks.forEach(task => {
      if (task.status?.name === 'En Revisión') {
        projectTaskCounts[task.projectId] = (projectTaskCounts[task.projectId] || 0) + 1;
      }
    });
    
    return projectTaskCounts;
  } catch (error) {
    console.error('Error obteniendo detalles de tareas en revisión por proyecto:', error);
    return {};
  }
}

// ============================================
// FUNCIÓN COMBINADA PARA LA VISTA PRINCIPAL
// (Con cache para evitar llamadas duplicadas)
// ============================================

let cache = {
  data: null,
  timestamp: 0,
  ttl: 30000 // 30 segundos
};

/**
 * Obtiene ambos contadores de una vez para la vista principal
 * Solo hacer 2 llamadas cuando se necesiten AMBOS contadores
 */
export async function getAdminNotificationCounts() {
  try {
    // Verificar cache
    const now = Date.now();
    if (cache.data && (now - cache.timestamp) < cache.ttl) {
      return cache.data;
    }

    // Hacer las 2 llamadas en paralelo
    const [requests, allTasks] = await Promise.all([
      getAllProjectRequests(),
      getAllTasks()
      
    ]);

    // Contar solicitudes pendientes
    const pendingRequests = requests.filter(req => req.status === 'PENDIENTE').length;

    // Contar proyectos únicos con tareas en revisión
    const projectIdsWithReview = new Set();
    allTasks.forEach(task => {
      if (task.status?.name === 'En Revisión') {
        projectIdsWithReview.add(task.projectId);
      }
    });
    
    const projectsWithReview = projectIdsWithReview.size;

    const result = {
      pendingRequests,
      projectsWithReview
    };

    // Guardar en cache
    cache.data = result;
    cache.timestamp = now;

    return result;
  } catch (error) {
    console.error('Error obteniendo contadores de notificaciones:', error);
    return cache.data || {
      pendingRequests: 0,
      projectsWithReview: 0
    };
  }
}

/**
 * Limpia el cache (llamar después de aprobar solicitudes o cambiar estados)
 */
export function clearNotificationCache() {
  cache.data = null;
  cache.timestamp = 0;
}