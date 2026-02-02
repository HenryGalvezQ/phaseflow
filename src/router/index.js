import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../store/auth";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/users/LoginView.vue";
import RegisterView from "../views/users/RegisterView.vue";
import ProjectDetailView from "../views/ProjectDetailView.vue";
import ProjectRequestView from "@/views/ProjectRequestView.vue";
import ProjectsListView from "@/views/ProjectsListView.vue";
import UserAdminView from "@/views/UserAdminView.vue";
import ProjectTypeView from "@/views/ProjectTypeView.vue";
import AccountantProjectsToSetup from "@/views/AccountantProjectsToSetup.vue";
import AccountantDashboardView from "@/views/AccountantDashboardView.vue";
import InstitutionsVIew from "@/views/InstitutionsVIew.vue";
import SpecialtiesView from "@/views/SpecialtiesView.vue";
import ForgotPasswordView from "../views/users/ForgotPasswordView.vue";
import TaskPriorityView from "@/views/TaskPriorityView.vue";

const routes = [
  { path: "/", name: "home", component: HomeView, meta: { requiresAuth: true } },
  { path: "/login", name: "login", component: LoginView },
  { path: "/register", name: "register", component: RegisterView },
  {
    path: "/projects/:id",
    name: "project-detail",
    component: ProjectDetailView,
    meta: { requiresAuth: true },
    props: true,
  },
  {
    path: "/projects",
    name: "projects-list",
    component: ProjectsListView,
    meta: { requiresAuth: true },
  },
  {
    path: "/projects-requests",
    name: "project-request",
    component: ProjectRequestView,
    meta: { requiresAuth: true },
  },
  {
    path: "/users",
    name: "users", // CORRECCIÓN: Se cambió "name" por "users"
    component: UserAdminView,
    meta: { requiresAuth: true },
  },
  {
    path: "/project-types",
    name: "project-type",
    meta: { requiresAuth: true },
    component: ProjectTypeView,
  },
  {
    path: "/project-setup/:solicitudId/:clientId",
    name: "project-setup",
    component: () => import("@/views/ProjectSetupView.vue"),
    props: true,
    meta: { requiresAuth: true },
  },
  {
    path: "/projects-to-setup",
    name: "projects-to-setup",
    component: AccountantProjectsToSetup,
    meta: { requiresAuth: true },
  },
  {
    path: "/accountant-dashboard",
    name: "accountant-dashboard",
    component: AccountantDashboardView,
    meta: { requiresAuth: true },
  },
  {
    path: "/admin-dashboard",
    name: "admin-dashboard",
    component: () => import("@/views/AdminDashboardView.vue"), // Usamos lazy loading
    meta: { requiresAuth: true },
  },
  {
    path: "/institutions",
    name: "institutions",
    component: InstitutionsVIew,
    meta: { requiresAuth: true },
  },
  {
    path: "/specialties",
    name: "specialties",
    component: SpecialtiesView,
    meta: { requiresAuth: true },
  },
    {
    path: "/activities",
    name: "activities",
    component: () => import("@/views/ActivitiesView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: '/task-status',
    name: 'task-status',
    component: () => import('@/views/TaskStatusView.vue'),
    meta: { requiresAuth: true }
  },
  { 
    path: '/forgot-password', 
    name: 'forgot-password', 
    component: ForgotPasswordView 
  },
  {
    path: "/task-priorities",
    name: "task-priority-list",
    component: TaskPriorityView,
    meta: { requiresAuth: true }
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory("/app/"),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuth) {
    return { name: "login" };
  }
  return true;
});

export default router;
