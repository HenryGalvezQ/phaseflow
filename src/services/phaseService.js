// src/services/phaseService.js
import httpClient from './httpClient'

/**
 * Crea una nueva fase de pago con sus tareas.
 * @param {Object} payload – CreatePhaseDTO { name, startDate, endDate, amount, projectId, taskIds }
 * @returns {Promise<PhaseDTO>}
 */
export function createPhase(payload) {
  console.log('[phaseService] createPhase payload:', payload)
  return httpClient.post('/api/v1/phases', payload)
    .then(resp => {
      console.log('[phaseService] createPhase response:', resp.data)
      return resp.data
    })
    .catch(err => {
      console.error('[phaseService] createPhase error:', err)
      throw err
    })
}

export async function getAllPhases() {
  const res = await httpClient.get("/api/v1/phases")
  return res.data
}

/**
 * Lista las fases de un proyecto.
 * @param {number} projectId
 * @returns {Promise<PhaseDTO[]>}
 */
export function getPhasesByProjectId(projectId) {
  console.log('[phaseService] getPhasesByProjectId projectId:', projectId)
  return httpClient.get(`/api/v1/phases/project/${projectId}`)
    .then(resp => {
      console.log('[phaseService] getPhasesByProjectId response:', resp.data)
      return resp.data
    })
    .catch(err => {
      console.error('[phaseService] getPhasesByProjectId error:', err)
      throw err
    })
}

/**
 *  Lista todas las fases activas cuya fecha de fin es anterior a hoy.
 * @returns {Promise<PhaseDTO[]>}
 */
export async function getExpiredPhases() {
  console.log('[phaseService] getExpiredPhases called');
  try {
    const resp = await httpClient.get('/api/v1/phases/expired');
    console.log('[phaseService] getExpiredPhases response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[phaseService] getExpiredPhases error:', err);
    throw err; // Re-lanza el error para que sea manejado por el componente
  }
}


/**
 * Actualiza una fase existente.
 * @param {number} phaseId
 * @param {Object} payload – UpdatePhaseDTO { name, startDate, endDate, amount }
 * @returns {Promise<PhaseDTO>}
 */
export function updatePhase(phaseId, payload) {
  console.log('[phaseService] updatePhase phaseId:', phaseId, 'payload:', payload)
  return httpClient.put(`/api/v1/phases/${phaseId}`, payload)
    .then(resp => {
      console.log('[phaseService] updatePhase response:', resp.data)
      return resp.data
    })
    .catch(err => {
      console.error('[phaseService] updatePhase error:', err)
      throw err
    })
}

/**
 * Elimina (soft delete) una fase por ID.
 * @param {number} phaseId
 * @returns {Promise<void>}
 */
export function deletePhase(phaseId) {
  console.log('[phaseService] deletePhase phaseId:', phaseId)
  return httpClient.delete(`/api/v1/phases/${phaseId}`)
    .then(() => {
      console.log('[phaseService] deletePhase success for:', phaseId)
    })
    .catch(err => {
      console.error('[phaseService] deletePhase error:', err)
      throw err
    })
}

/**
 * Actualiza la información de pago de una fase (monto y estado).
 * Exclusivo para el rol CONTADOR.
 * @param {number} phaseId - El ID de la fase a actualizar.
 * @param {object} payload - { amount: number, paid: boolean }
 * @returns {Promise<PhaseDTO>}
 */
export function updatePhasePayment(phaseId, payload) {
  console.log('[phaseService] updatePhasePayment for phaseId:', phaseId, 'with payload:', payload);
  return httpClient.patch(`/api/v1/phases/${phaseId}/payment`, payload)
    .then(resp => {
      console.log('[phaseService] updatePhasePayment response:', resp.data);
      return resp.data;
    })
    .catch(err => {
      console.error('[phaseService] updatePhasePayment error:', err);
      throw err;
    });
}