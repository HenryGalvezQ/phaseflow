<template>
  <AppLayout>
    <button @click="goToHome" class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
        stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Volver a la Gestión
    </button>

    <div>
      <div class="usuarios-container">
        <div class="header">
          <h2 class="title">Gestión de Usuarios</h2>
          <div class="header-controls">
            <div class="search-container">
              <input type="search" placeholder="Buscar..." v-model="searchTerm" class="search-input" />
            </div>
            <div class="button-group">
               <button class="btn btn-secondary" @click="filterByRole('Cliente')">Ver Clientes</button>
               <button class="btn btn-secondary" @click="filterByRole('Colaborador')">Ver Colaboradores</button>
               <button class="btn btn-secondary" @click="filterByRole(null)">Ver Todos</button>
            </div>
            <button class="btn btn-primary" @click="showCreateUserModal = true">
              Crear Usuario
            </button>
          </div>
        </div>

        <div v-if="loading" class="loading-container">
          <div class="spinner"></div>
          <p class="loading-text">Cargando usuarios...</p>
        </div>
        <div v-else class="table-container">
          <table class="usuarios-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Teléfono</th>
                <th>Correo Electrónico</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!filteredUsers || filteredUsers.length === 0">
                <td colspan="7" class="text-center py-4">No se encontraron usuarios.</td>
              </tr>
              <tr v-for="user in filteredUsers" :key="user.id">

               <template v-if="user.user.roleName !== 'Admin'">
                 <td>{{ user.user.firstName }}</td>
                <td>{{ user.user.lastName }}</td>
                <td>{{ user.phone || 'N/A' }}</td>
                <td>{{ user.user.email }}</td>
                <td>
                  <span class="role-badge" :class="getRoleClass(user.user.roleName)">
                    {{ getRoleDisplayName(user.user.roleName) }}
                  </span>
                </td>
                <td>
                  <span class="status-badge" :class="getStatusClass(user.user.active)">
                    {{ getStatusText(user.user.active) }}
                  </span>
                </td>
                <td class="actions">
                  <button v-if="user.user.roleName === getRoleDisplayName('Cliente')" class="action-btn whatsapp" title="WhatsApp" @click="() => handleContactWhatsapp(user.phone)">
                  </button>
                  <button class="action-btn config" title="Editar" @click="() => handleEditUserInfo(user)">
                  </button>
                  <button class="action-btn reject" title="Eliminar" @click="() => handleDeleteUser(user.id)" :disabled="!user.user.active">
                  </button>
                </td>

               </template>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <CreateUserForm
      :visible="showCreateUserModal"
      @close="handleCloseCreateModal"
    />

    <UserProfileModal v-if="showEditUseriInfoModal" @close-modal="handleCloseModal" :user-id="userIdToEdit" :client-id="clienIdToEdit"/>
  </AppLayout>
</template>

<script setup>
import AppLayout from '@/components/layout/AppLayout.vue';
import CreateUserForm from '@/components/user/CreateUserForm.vue';
import UserProfileModal from '@/components/user/UserProfileModal.vue';
import { getAllClients } from '@/services/clientService';
import { deleteUser, getUsers } from '@/services/userService';
import { useAuthStore } from '@/store/auth';
import { useNotificationStore } from '@/store/notifications';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router'; // <-- 1. Importar useRouter

const router = useRouter(); // 2. Obtener instancia del router
const goToHome = () => { // 3. Crear la función de navegación
  router.push({ name: 'home' });
};

const authStore = useAuthStore();
const notificationStore = useNotificationStore()
// State
const allUsersData = ref([]);
const searchTerm = ref('');
const selectedRole = ref(null);
const showCreateUserModal = ref(false);
const loading = ref(true); // <-- INICIO: Variable de estado para la carga

const showEditUseriInfoModal = ref(false)
const userIdToEdit= ref(null)
const clienIdToEdit = ref(null)


const handleDeleteUser = async (userId) => {
  const confirmed = window.confirm("¿Estás seguro de eliminar este usuario?");

  if (!confirmed) return;

  await deleteUser(userId)

  notificationStore.show("Usuario eliminado exitosamente")

  allUsersData.value = allUsersData.value.filter(u => u.id !== userId)
}

const handleContactWhatsapp = async (userPhone) => {
   const url = `https://wa.me/51${userPhone}`;
  window.open(url, "_blank");
}

const handleEditUserInfo = (user) => {
  userIdToEdit.value = user.id
  if(user["clientId"]){
    clienIdToEdit.value = user["clientId"]
  }
  showEditUseriInfoModal.value = true
}

//ProfileUserINfo handlers
const handleCloseModal = () => {
  //Reset prev state
  userIdToEdit.value = null
  clienIdToEdit.value = null
  showEditUseriInfoModal.value = false
}


// Fetch Data Logic
const fetchAllUsers = async () => {
  loading.value = true; // Se activa el loading al empezar a buscar datos
  try {
    const [allClients, allUsersResponse] = await Promise.all([
      getAllClients(),
      getUsers()
    ]);
    const usersList = Array.isArray(allUsersResponse?.content)
      ? allUsersResponse.content
      : Array.isArray(allUsersResponse)
      ? allUsersResponse
      : [];

    const clientMap = new Map(allClients.map(client => [client.user.id, client]));

    const enrichedUsers = usersList.map(user => {

      const clientProfile = clientMap.get(user.id);
      // console.log("CLIENT", clientProfile);

      // Crear el objeto base
      const enrichedUser = {
        id: user.id,
        phone: clientProfile ? clientProfile.phone : 'N/A',
        user: { ...user }
      };

      // Agregar clientId solo si clientProfile no es null/undefined
      if (clientProfile) {
        enrichedUser.clientId = clientProfile.id;
      }

      return enrichedUser;
    });

    allUsersData.value = enrichedUsers;
  } catch (error) {
    console.error("Error al cargar los datos de usuarios:", error);
    allUsersData.value = [];
  } finally {
    loading.value = false; // Se desactiva el loading al finalizar (con éxito o error)
  }
};

onMounted(() => {
  authStore.initializeAuth();
  fetchAllUsers();
});


// Computed property for filtering
const filteredUsers = computed(() => {
  if (!allUsersData.value) return [];

  let result = allUsersData.value;

  if (selectedRole.value) {
    result = result.filter(usuario => usuario.user.roleName === selectedRole.value);
  }

  if (searchTerm.value) {
    const searchLower = searchTerm.value.toLowerCase();
    result = result.filter(usuario =>
      usuario.user.firstName.toLowerCase().includes(searchLower) ||
      usuario.user.lastName.toLowerCase().includes(searchLower) ||
      usuario.user.email.toLowerCase().includes(searchLower) ||
      (usuario.user.roleName && usuario.user.roleName.toLowerCase().includes(searchLower))
    );
  }
  return result;
});

// Modal handler
const handleCloseCreateModal = ({ created }) => {
  showCreateUserModal.value = false;
  if (created) {
    fetchAllUsers();
  }
};

// Filter method
const filterByRole = (role) => {
  selectedRole.value = role;
};

// UI Helper Methods
const getRoleClass = (roleName) => ({
  'role-admin': roleName === 'Admin',
  'role-cliente': roleName === 'Cliente',
  'role-colaborador': roleName === 'Colaborador',
});

const getRoleDisplayName = (roleName) => {
  const roleMap = {
    'Admin': 'Administrador',
    'Cliente': 'Cliente',
    'Colaborador': 'Colaborador',
  };
  return roleMap[roleName] || roleName;
};

const getStatusClass = (active) => ({
  'status-active': active,
  'status-inactive': !active,
});

const getStatusText = (active) => (active ? 'Activo' : 'Inactivo');
</script>

<style scoped>
.usuarios-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 1rem;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.header-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.search-container {
  position: relative;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 14px;
  width: 200px;
  outline: none;
}

.search-input:focus {
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.button-group {
  display: flex;
  gap: 10px;
  flex-direction: column;

  @media (width >= 480px) {
    flex-direction: row;
  }
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}
.btn-primary:hover {
  background-color: #0056b3;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.table-container {
  background: white;
  border-radius: 8px;
  overflow-x: auto;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.usuarios-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.usuarios-table th {
  background-color: #f8f9fa;
  padding: 12px;
  text-align: left;
  font-weight: 600;
  color: #495057;
  border-bottom: 2px solid #dee2e6;
}

.usuarios-table td {
  padding: 12px;
  border-bottom: 1px solid #dee2e6;
  vertical-align: middle;
}

.usuarios-table tr:hover {
  background-color: #f8f9fa;
}

.role-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  text-transform: capitalize;
  white-space: nowrap;
}

.role-admin {
  background-color: #dc3545;
}

.role-cliente {
  background-color: #28a745;
}

.role-colaborador {
  background-color: #17a2b8;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.status-active {
  background-color: #d4edda;
  color: #155724;
}

.status-inactive {
  background-color: #f8d7da;
  color: #721c24;
}

.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover:not(:disabled) {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.action-btn::before {
  content: '';
  width: 20px;
  height: 20px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  filter: brightness(0) invert(1);
}

.action-btn.whatsapp {
  background-color: #25d366;
}
.action-btn.whatsapp:hover:not(:disabled) {
  background-color: #1da851;
}
.action-btn.whatsapp::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.515z'/%3E%3C/svg%3E");
}

.action-btn.config {
  background-color: #6366f1;
}
.action-btn.config:hover:not(:disabled) {
  background-color: #4f46e5;
}
.action-btn.config::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17-.59-1.69-.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l-.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z'/%3E%3C/svg%3E");
}

.action-btn.reject {
  background-color: #ef4444;
}
.action-btn.reject:hover:not(:disabled) {
  background-color: #dc2626;
}
.action-btn.reject:disabled {
  background-color: #ef4444;
  opacity: 0.7;
  cursor: not-allowed;
}
.action-btn.reject::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z'/%3E%3C/svg%3E");
}

/* --- INICIO: Estilos para el Loading --- */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
  text-align: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.spinner {
  width: 48px;
  height: 48px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  font-size: 1rem;
  font-weight: 500;
  color: #4A5568;
}
/* --- FIN: Estilos para el Loading --- */

@media (max-width: 768px) {
  .header-controls {
    flex-direction: column;
    width: 100%;
    align-items: stretch;
  }
}
</style>
