// src/services/specialtyService.js
import httpClient from './httpClient'


export async function getAllTaskPriorities() {
  try {
    const { data } = await httpClient.get('/api/v1/priorities');
    return data;
  } catch (error) {
    console.error('Error fetching task priorities:', error);
    throw error;
  }
}

export async function getTaskPriorityById(id) {
  try {
    const { data } = await httpClient.get(`/api/v1/priorities/${id}`);
    return data;
  } catch (error) {
    console.error('Error fetching task priorities:', error);
    throw error;
  }
}

export async function createTaskPriority(payload) {
  try {
    const { data } = await httpClient.post('/api/v1/priorities', payload);
    return data;
  } catch (error) {
    console.error('Error creating task priority:', error);
    throw error;
  }
}


export async function updateTaskPriority(id, payload) {
  try {
    const { data } = await httpClient.put(`/api/v1/priorities/${id}`, payload);
    return data;
  } catch (error) {
    console.error(`Error updating task priority with id ${id}:`, error);
    throw error;
  }
}


export async function deleteTaskPriority(id) {
  try {
    const { data } = await httpClient.delete(`/api/v1/priorities/${id}`);
    return data;
  } catch (error) {
    console.error(`Error deleting task priority with id ${id}:`, error);
    throw error;
  }
}
