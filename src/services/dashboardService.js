import httpClient from './httpClient';

/**
 * Obtiene los datos agregados para el dashboard del contador.
 * @param {number} daysAhead - Número de días hacia adelante para buscar fases próximas (opcional).
 * @returns {Promise<AccountantDashboardDTO>} - Objeto con métricas y fases próximas.
 */
export async function getAccountantDashboard(daysAhead = 3650) {
  console.log('[dashboardService] getAccountantDashboard called');
  try {
    const resp = await httpClient.get(`/api/v1/dashboard/accountant?daysAhead=${daysAhead}`);
    console.log('[dashboardService] getAccountantDashboard response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[dashboardService] getAccountantDashboard error:', err);
    throw new Error(`Error al obtener datos del dashboard: ${err.response?.data?.message || err.message}`);
  }
}

/**
 * Obtiene el resumen de KPIs de proyectos para el dashboard de Admin.
 * Endpoint: 18.1
 * @returns {Promise<ProjectDashboardSummaryDTO>}
 */
export async function getAdminProjectSummary() {
  console.log('[dashboardService] getAdminProjectSummary called');
  try {
    const resp = await httpClient.get('/api/v1/dashboard/projects/summary'); 
    console.log('[dashboardService] getAdminProjectSummary response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[dashboardService] getAdminProjectSummary error:', err);
    throw new Error(`Error al obtener resumen de proyectos: ${err.response?.data?.message || err.message}`);
  }
}

/**
 * Obtiene el resumen de KPIs de tareas y equipo para el dashboard de Admin.
 * Endpoint: 18.3
 * @returns {Promise<MainTaskDashboardDTO>}
 */
export async function getAdminTaskSummary() {
  console.log('[dashboardService] getAdminTaskSummary called');
  try {
    const resp = await httpClient.get('/api/v1/dashboard/tasks-summary'); 
    console.log('[dashboardService] getAdminTaskSummary response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[dashboardService] getAdminTaskSummary error:', err);
    throw new Error(`Error al obtener resumen de tareas y equipo: ${err.response?.data?.message || err.message}`);
  }
}

/**
 * Obtiene la lista detallada de proyectos para el dashboard de Admin.
 * Endpoint: 18.2
 * @returns {Promise<ProjectDetailedDashboardDTO[]>}
 */
export async function getAdminDetailedProjects() {
  console.log('[dashboardService] getAdminDetailedProjects called');
  try {
    const resp = await httpClient.get('/api/v1/dashboard/projects/detailed');
    console.log('[dashboardService] getAdminDetailedProjects response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[dashboardService] getAdminDetailedProjects error:', err);
    throw new Error(`Error al obtener el detalle de proyectos: ${err.response?.data?.message || err.message}`);
  }
}

/**
 * Obtiene la lista de tareas vencidas para el dashboard de Admin.
 * Endpoint: 18.4
 * @returns {Promise<OverdueTaskDTO[]>}
 */
export async function getOverdueTasks() {
  console.log('[dashboardService] getOverdueTasks called');
  try {
    const resp = await httpClient.get('/api/v1/dashboard/overdue-tasks');
    console.log('[dashboardService] getOverdueTasks response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[dashboardService] getOverdueTasks error:', err);
    throw new Error(`Error al obtener tareas vencidas: ${err.response?.data?.message || err.message}`);
  }
}

/**
 * Obtiene la carga de trabajo del equipo (colaboradores).
 * Endpoint: 18.5
 * @returns {Promise<CollaboratorWorkloadDTO[]>}
 */
export async function getTeamWorkload() {
  console.log('[dashboardService] getTeamWorkload called');
  try {
    const resp = await httpClient.get('/api/v1/dashboard/team-workload');
    console.log('[dashboardService] getTeamWorkload response:', resp.data);
    return resp.data;
  } catch (err) {
    console.error('[dashboardService] getTeamWorkload error:', err);
    throw new Error(`Error al obtener carga de trabajo del equipo: ${err.response?.data?.message || err.message}`);
  }
}