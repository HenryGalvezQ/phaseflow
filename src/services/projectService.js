// src/services/projectService.js
import { useAuthStore } from '@/store/auth';
import httpClient from './httpClient';

// Obtiene la lista de proyectos que pertenecen al usuario actual (por userId)
export async function getProjectsByUserId(userId) {
    const resp = await httpClient.get(`/api/v1/projects/user/${userId}`);
    return resp.data; // será un array de ProjectDTO
}

// Obtiene un proyecto en detalle por su id
export async function getProjectById(id) {
    const resp = await httpClient.get(`/api/v1/projects/${id}`);
    return resp.data; // un objeto ProjectDTO
}

// Obtiene los proyectos asignados a un colaborador
export async function getAssignedProjects(userId) {
    const resp = await httpClient.get(`/api/v1/projects/assigned/${userId}`);
    console.log("TODOS LOS PROYECTOS DE COLABORADOR", resp.data)
    return resp.data; // será un array de ProjectDTO
}

// POST /api/v1/projects con validación de nombre duplicado
export async function createProject(createDto) {
    // createDto = { name, description, estimatedEndDate, clientId, typeId }

    // Obtener userId desde el store de auth
    const authStore = useAuthStore();
    const userId = authStore.user?.id;

    if (!userId) {
        throw new Error('Usuario no autenticado');
    }

    // Validar que el nombre no esté vacío
    if (!createDto.name || !createDto.name.trim()) {
        throw new Error('El nombre del proyecto es requerido');
    }

    // Verificar si ya existe un proyecto con el mismo nombre
    const nameCheck = await checkProjectNameExists(userId, createDto.name);

    if (nameCheck.exists) {
        throw new Error(`Ya existe un proyecto con el nombre "${createDto.name}". Por favor, elige un nombre diferente.`);
    }

    const resp = await httpClient.post('/api/v1/projects', createDto);
    console.log('Proyecto Creado:', resp.data);
    return resp.data; // ProjectDTO recién creado
}

// PUT /api/v1/projects/{id} con validación de nombre duplicado
export async function updateProject(id, updateDto) {
    // updateDto = { name, description, estimatedEndDate }

    // Si se está actualizando el nombre, validar duplicados
    if (updateDto.name) {
        // Obtener userId desde el store de auth
        const authStore = useAuthStore();
        const userId = authStore.user?.id;

        if (!userId) {
            throw new Error('Usuario no autenticado');
        }

        // Validar que el nombre no esté vacío
        if (!updateDto.name.trim()) {
            throw new Error('El nombre del proyecto es requerido');
        }

        // Verificar si ya existe otro proyecto con el mismo nombre (excluyendo el actual)
        const nameCheck = await checkProjectNameExists(userId, updateDto.name, id);

        if (nameCheck.exists) {
            throw new Error(`Ya existe otro proyecto con el nombre "${updateDto.name}". Por favor, elige un nombre diferente.`);
        }
    }

    const resp = await httpClient.put(`/api/v1/projects/${id}`, updateDto);
    return resp.data;
}

// DELETE /api/v1/projects/{id}
export async function deleteProject(id) {
    await httpClient.delete(`/api/v1/projects/${id}`);
}

// Verifica si ya existe un proyecto con el mismo nombre para el usuario
export async function checkProjectNameExists(userId, projectName, excludeProjectId = null) {
    try {
        const projects = await getProjectsByUserId(userId);
        
        const duplicateProject = projects.find(project =>
            project.name.toLowerCase().trim() === projectName.toLowerCase().trim() &&
            (!excludeProjectId || project.id !== excludeProjectId)
        );

        return {
            exists: !!duplicateProject,
            project: duplicateProject || null
        };
    } catch (error) {
        console.error('Error verificando nombre de proyecto:', error);
        
        // Si es error 404, significa que no hay proyectos para este usuario
        // (no es un error real, simplemente no existen proyectos aún)
        if (error.response?.status === 404) {
            return {
                exists: false,
                project: null
            };
        }
        
        // Para otros errores, permitir continuar sin bloquear
        console.warn('No se pudo verificar nombres duplicados, se permitirá la creación');
        return {
            exists: false,
            project: null
        };
    }
}

// Función auxiliar para validar nombres de proyecto (puede ser usada en formularios)
export function validateProjectName(name) {
    const errors = [];

    if (!name || !name.trim()) {
        errors.push('El nombre del proyecto es requerido');
    } else {
        const trimmedName = name.trim();

        if (trimmedName.length < 3) {
            errors.push('El nombre del proyecto debe tener al menos 3 caracteres');
        }

        if (trimmedName.length > 100) {
            errors.push('El nombre del proyecto no puede exceder 100 caracteres');
        }

        // Verificar caracteres especiales si es necesario
        const invalidChars = /[<>:"\/\\|?*]/;
        if (invalidChars.test(trimmedName)) {
            errors.push('El nombre del proyecto contiene caracteres no permitidos');
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// Obtiene todos los proyectos disponibles (sin filtrar por usuario)
export async function getAllProjects() {
    const resp = await httpClient.get('/api/v1/projects');
    // console.log("TODOS LOS PROYECTOS", resp.data)
    return resp.data; // Será un array de ProjectDTO
}

/**
 * Actualiza únicamente el número de tareas (`numTasks`) de un proyecto.
 * Obtiene primero el proyecto completo, luego envía un PUT con el DTO completo.
 * @param {number} projectId
 * @param {number} newTaskCount
 * @returns {Promise<ProjectDTO>}
 */
export async function updateProjectTaskCount(projectId, newTaskCount) {
  try {
    console.log('[projectService] updateProjectTaskCount:', projectId, newTaskCount)
    // 1) Obtener datos actuales del proyecto
    const project = await getProjectById(projectId)

    // 2) Construir el DTO de actualización incluyendo numTasks
    const updateDto = {
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      estimatedEndDate: project.estimatedEndDate,
      numTasks: newTaskCount,
      institutionIds: project.institutions.map(inst => inst.id),
      specialtyIds: project.specialties.map(spec => spec.id)
    }

    // 3) Enviar PUT completo al endpoint de actualización de proyecto
    const resp = await httpClient.put(`/api/v1/projects/${projectId}`, updateDto)
    console.log('[projectService] updateProjectTaskCount response:', resp.data)
    return resp.data
  } catch (error) {
    console.error('[projectService] updateProjectTaskCount error:', error)
    throw error
  }
}

export async function getProjectStatus() {
  try {
  const result = await httpClient.get(`/api/v1/project-statuses`)
  console.log('PROJECT_STATUS', result);

  } catch (error) {
    console.log('ERROR_UPDATING_PROJECT_STATUS',error);

  }
}


export async function updateProjectStatus(id, status) {
  try {
  const result = await httpClient.put(`/api/v1/project-statuses/${id}`, {
    name: status
  })
  console.log(result);

  } catch (error) {
    console.log('ERROR_UPDATING_PROJECT_STATUS',error);

  }
}
