// src/services/auditService.js
import httpClient from "./httpClient";

/**
 * Obtener todos los registros de auditoría (solo ADMIN)
 * @param {number} page - Número de página (default: 0)
 * @param {number} size - Tamaño de página (default: 20)
 * @param {string} sort - Ordenación (default: "timestamp,desc")
 */
export async function getAllAuditLogs(page = 0, size = 20, sort = "timestamp,desc") {
  const response = await httpClient.get("/api/v1/audit-logs", {
    params: { page, size, sort }
  });
  console.log(response.data)
  return response.data;
}

/**
 * Obtener todos los registros de inicio de sesión (solo ADMIN)
 * @param {number} page - Número de página (default: 0)
 * @param {number} size - Tamaño de página (default: 20)
 * @param {string} sort - Ordenación (default: "timestamp,desc")
 */
export async function getAllLoginRecords(page = 0, size = 20, sort = "timestamp,desc") {
  const response = await httpClient.get("/api/v1/login-records", {
    params: { page, size, sort }
  });
  console.log(response.data)
  return response.data;
}

/**
 * Obtener mis registros de inicio de sesión (ADMIN, CONTADOR, COLABORADOR)
 * @param {number} page - Número de página (default: 0)
 * @param {number} size - Tamaño de página (default: 20)
 * @param {string} sort - Ordenación (default: "timestamp,desc")
 */
export async function getMyLoginRecords(page = 0, size = 20, sort = "timestamp,desc") {
  const response = await httpClient.get("/api/v1/login-records/me", {
    params: { page, size, sort }
  });
  console.log(response.data)
  return response.data;
}