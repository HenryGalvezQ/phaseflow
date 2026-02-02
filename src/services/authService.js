// src/services/authService.js
import httpClient from './httpClient'

/**
 * Inicia sesión en el API de forma estándar.
 * @param {string} email
 * @param {string} password
 */
export function login(email, password) {
  return httpClient.post('/api/auth/login', { email, password })
}

/**
 * Registra un nuevo usuario en el API con nombre, apellido, email y password.
 * @param {string} firstname
 * @param {string} lastname
 * @param {string} email
 * @param {string} password
 */
export function register(firstname, lastname, email, password) {
  return httpClient.post('/api/auth/register', { firstname, lastname, email, password })
}

/* ======================================================
   NUEVOS MÉTODOS IMPLEMENTADOS (SCRUM-501)
   ====================================================== */

/**
 * Inicia sesión o registra usuario mediante Google (OAuth2).
 * Endpoint: /api/auth/google
 * @param {string} token - El ID Token obtenido de Google en el frontend.
 */
export function loginWithGoogle(token) {
  // Según doc: Body { "token": "..." } [cite: 75-77]
  return httpClient.post('/api/auth/google', { token })
}

/**
 * Paso 1: Solicita un código de recuperación de contraseña.
 * Endpoint: /api/auth/forgot-password
 * @param {string} email - El correo del usuario.
 */
export function forgotPassword(email) {
  // Según doc: Body { "email": "..." } [cite: 92-94]
  return httpClient.post('/api/auth/forgot-password', { email })
}

/**
 * Paso 2: Verifica que el código ingresado sea correcto antes de permitir cambiar la contraseña.
 * Endpoint: /api/auth/verify-token
 * @param {string} email
 * @param {string} code
 */
export function verifyToken(email, code) {
  // Según doc: Body { "email": "...", "code": "..." } [cite: 101-104]
  return httpClient.post('/api/auth/verify-token', { email, code })
}

/**
 * Paso 3: Realiza el cambio definitivo de contraseña.
 * Endpoint: /api/auth/reset-password
 * @param {string} email
 * @param {string} code
 * @param {string} newPassword
 */
export function resetPassword(email, code, newPassword) {
  // Según doc: Body { "email": "...", "code": "...", "newPassword": "..." } [cite: 114-118]
  return httpClient.post('/api/auth/reset-password', { email, code, newPassword })
}