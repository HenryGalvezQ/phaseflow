import httpClient from "./httpClient";

/**
 * Actualiza los datos de un usuario, incluyendo la contraseña.
 * @param {number} userId - El ID del usuario a actualizar.
 * @param {string} firstName - El nombre del usuario.
 * @param {string} lastName - El apellido del usuario.
 * @param {string} newPassword - La nueva contraseña.
 * @returns {Promise<Object>} - El UserDTO actualizado.
 */

export async function getUserById(userId) {
  const resp = await httpClient.get(`/api/v1/users/${userId}`);
  console.log("HOLA useer id"+ userId + resp.data)
  return resp.data;
}

export async function updateUserPassword(userId, firstName, lastName, newPassword) {
  // CORRECCIÓN: El backend requiere firstName y lastName junto con la contraseña.
  const payload = {
    firstName: firstName,
    lastName: lastName,
    password: newPassword,
  };
  const resp = await httpClient.put(`/api/v1/users/${userId}`, payload);
  return resp.data;
}

export async function getUsers() {
  const resp = await httpClient.get(`/api/v1/users?page=0&size=200`);
  return resp.data;
}

/**
 * Crea un nuevo usuario en el sistema. (Función nueva)
 * @param {Object} payload - DTO con { firstName, lastName, email, password, roleName }
 * @returns {Promise<Object>} - El UserDTO del usuario recién creado.
 */
export async function createUser(payload) {
  const resp = await httpClient.post("/api/v1/users", payload);
  return resp.data;
}

export async function deleteUser(userId) {
  console.log(`DELETE USER WITH ${userId}`);
  await httpClient.delete(`/api/v1/users/${userId}`);
}
