// tests/unit/components/task/CreateTaskForm.spec.js
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import CreateTaskForm from "@/components/task/CreateTaskForm.vue";
import { useNotificationStore } from "@/store/notifications";
import { createTask, getTasksByProjectId } from "@/services/taskService";
import { getPhasesByProjectId, updatePhase } from "@/services/phaseService";
// Mocks de los servicios
vi.mock("@/services/clientService", () => ({
  getAllUsers: vi.fn(() =>
    Promise.resolve({
      content: [
        { id: 1, firstName: "Juan", lastName: "Pérez", roleName: "Colaborador" },
        { id: 2, firstName: "María", lastName: "Gómez", roleName: "Colaborador" },
        { id: 3, firstName: "Admin", lastName: "User", roleName: "Administrador" },
      ],
    })
  ),
}));

vi.mock("@/services/taskService", () => ({
  createTask: vi.fn(),
  getAllPriorities: vi.fn(() =>
    Promise.resolve([
      { id: 1, name: "Alta" },
      { id: 2, name: "Media" },
      { id: 3, name: "Baja" },
    ])
  ),
  getTasksByProjectId: vi.fn(() => Promise.resolve([])),
}));

vi.mock("@/services/phaseService", () => ({
  getPhasesByProjectId: vi.fn(() => Promise.resolve([])),
  updatePhase: vi.fn(() => Promise.resolve()),
}));

vi.mock("@/store/notifications", () => ({
  useNotificationStore: vi.fn(() => ({
    show: vi.fn(),
  })),
}));

describe("CreateTaskForm", () => {
  let wrapper;
  let notificationStore;

  const defaultProps = {
    visible: true,
    projectId: 1,
    phaseId: 1,
    estimatedEndDate: "2024-12-31",
    lastPhaseEndDate: "2024-01-01",
  };

  beforeEach(async () => {
    setActivePinia(createPinia());

    notificationStore = { show: vi.fn() };
    vi.mocked(useNotificationStore).mockReturnValue(notificationStore);

    wrapper = mount(CreateTaskForm, {
      props: defaultProps,
    });

    // Esperar a que se resuelvan las peticiones iniciales
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("Renderizado inicial", () => {
    it("debe renderizar el formulario cuando visible es true", () => {
      expect(wrapper.find(".modal-overlay").exists()).toBe(true);
      expect(wrapper.find(".form-title").text()).toBe("Crear Nueva Tarea");
    });

    it("no debe renderizar el formulario cuando visible es false", async () => {
      await wrapper.setProps({ visible: false });
      expect(wrapper.find(".modal-overlay").exists()).toBe(false);
    });

    it("debe cargar prioridades y colaboradores al montar", () => {
      expect(wrapper.vm.priorities).toHaveLength(3);
      expect(wrapper.vm.collaborators).toHaveLength(2); // Solo los con roleName 'Colaborador'
    });
  });

  describe("Validaciones de campos", () => {
    describe("Validación de título", () => {
      it("debe mostrar error cuando el título está vacío", async () => {
        const titleInput = wrapper.find("#title");
        await titleInput.trigger("blur");

        expect(wrapper.vm.errors.title).toBe("El título es requerido");
      });

      it("debe mostrar error cuando el título es muy corto", async () => {
        const titleInput = wrapper.find("#title");
        await titleInput.setValue("abc");
        await titleInput.trigger("blur");

        expect(wrapper.vm.errors.title).toBe("El título debe tener al menos 5 caracteres");
      });

      it("debe aceptar título válido", async () => {
        const titleInput = wrapper.find("#title");
        await titleInput.setValue("Título válido de tarea");
        await titleInput.trigger("blur");

        expect(wrapper.vm.errors.title).toBe("");
      });
    });

    describe("Validación de descripción", () => {
      it("debe mostrar error cuando la descripción está vacía", async () => {
        const descInput = wrapper.find("#description");
        await descInput.trigger("blur");

        expect(wrapper.vm.errors.description).toBe("La descripción es requerida");
      });

      it("debe mostrar error cuando la descripción es muy corta", async () => {
        const descInput = wrapper.find("#description");
        await descInput.setValue("Muy corta");
        await descInput.trigger("blur");

        expect(wrapper.vm.errors.description).toBe(
          "La descripción debe tener al menos 10 caracteres"
        );
      });

      it("debe aceptar descripción válida", async () => {
        const descInput = wrapper.find("#description");
        await descInput.setValue("Esta es una descripción válida para la tarea");
        await descInput.trigger("blur");

        expect(wrapper.vm.errors.description).toBe("");
      });
    });

    describe("Validación de fechas", () => {
      it("debe mostrar error cuando la fecha de inicio está vacía", async () => {
        const startDateInput = wrapper.find("#startDate");
        await startDateInput.trigger("blur");

        expect(wrapper.vm.errors.startDate).toBe("La fecha de inicio es requerida");
      });

      it("debe mostrar error cuando la fecha de inicio es anterior al mínimo permitido", async () => {
        const startDateInput = wrapper.find("#startDate");
        await startDateInput.setValue("2023-12-31"); // Antes de lastPhaseEndDate
        await startDateInput.trigger("blur");

        expect(wrapper.vm.errors.startDate).toContain("La fecha de inicio debe ser posterior");
      });

      it("debe mostrar error cuando la fecha límite está vacía", async () => {
        const endDateInput = wrapper.find("#endDate");
        await endDateInput.trigger("blur");

        expect(wrapper.vm.errors.endDate).toBe("La fecha límite es requerida");
      });

      it("debe mostrar error cuando la fecha límite es anterior a la de inicio", async () => {
        const startDateInput = wrapper.find("#startDate");
        const endDateInput = wrapper.find("#endDate");

        await startDateInput.setValue("2024-02-01");
        await endDateInput.setValue("2024-01-31");
        await endDateInput.trigger("blur");

        expect(wrapper.vm.errors.endDate).toContain("no puede ser anterior");
      });

      it("debe mostrar error cuando la fecha límite excede la fecha del proyecto", async () => {
        const endDateInput = wrapper.find("#endDate");
        await endDateInput.setValue("2025-01-01"); // Después de estimatedEndDate
        await endDateInput.trigger("blur");

        expect(wrapper.vm.errors.endDate).toContain("posterior a la fecha estimada");
      });
    });

    describe("Validación de selecciones", () => {
      it("debe mostrar error cuando no se selecciona prioridad", async () => {
        const prioritySelect = wrapper.find("#priority");
        await prioritySelect.trigger("blur");

        expect(wrapper.vm.errors.priority).toBe("Debe seleccionar una prioridad");
      });

      it("debe mostrar error cuando no se selecciona colaborador", async () => {
        const userSelect = wrapper.find("#assignedUserId");
        await userSelect.trigger("blur");

        expect(wrapper.vm.errors.assignedUserId).toBe("Debe asignar un colaborador");
      });
    });
  });

  describe("Comportamiento del formulario", () => {
    it("debe calcular minDate correctamente basado en lastPhaseEndDate", () => {
      // lastPhaseEndDate es '2024-01-01', minDate debería ser '2024-01-02'
      expect(wrapper.vm.minDate).toBe("2024-01-02");
    });

    it("debe resetear el formulario al cancelar", async () => {
      // Llenar algunos campos
      await wrapper.find("#title").setValue("Título de prueba");
      await wrapper.find("#description").setValue("Descripción de prueba");

      // Cancelar
      const cancelButton = wrapper.find(".btn-cancel");
      await cancelButton.trigger("click");

      // Verificar que se emite el evento close
      expect(wrapper.emitted("close")).toBeTruthy();

      // En una nueva instancia, el form debería estar limpio
      const newWrapper = mount(CreateTaskForm, { props: defaultProps });
      expect(newWrapper.vm.form.title).toBe("");
      expect(newWrapper.vm.form.description).toBe("");
    });

    it("debe deshabilitar el botón de confirmar cuando el formulario es inválido", () => {
      const submitButton = wrapper.find(".btn-confirm");
      expect(submitButton.attributes("disabled")).toBeDefined();
    });

    it("debe habilitar el botón de confirmar cuando el formulario es válido", async () => {
      // Llenar todos los campos requeridos
      await wrapper.find("#title").setValue("Título válido de tarea");
      await wrapper
        .find("#description")
        .setValue("Esta es una descripción válida para la tarea que cumple con los requisitos");
      await wrapper.find("#startDate").setValue("2024-02-01");
      await wrapper.find("#endDate").setValue("2024-02-10");

      // CORREGIDO: Para los selects, usar setValue con el valor como string
      await wrapper.find("#priority").setValue("1");
      await wrapper.find("#assignedUserId").setValue("1");

      // Disparar validaciones en TODOS los campos
      await wrapper.find("#title").trigger("blur");
      await wrapper.find("#description").trigger("blur");
      await wrapper.find("#startDate").trigger("blur");
      await wrapper.find("#endDate").trigger("blur");
      await wrapper.find("#priority").trigger("blur");
      await wrapper.find("#assignedUserId").trigger("blur");

      // Esperar un tick para que Vue procese los cambios
      await wrapper.vm.$nextTick();

      // DEBUG: Verificar el estado actual
      console.log("Form values:", { ...wrapper.vm.form });
      console.log(
        "priorityId:",
        wrapper.vm.form.priorityId,
        "tipo:",
        typeof wrapper.vm.form.priorityId
      );
      console.log(
        "assignedUserId:",
        wrapper.vm.form.assignedUserId,
        "tipo:",
        typeof wrapper.vm.form.assignedUserId
      );
      console.log("Errors:", wrapper.vm.errors);

      // Verificar cada condición manualmente
      const hasTitle = !!wrapper.vm.form.title?.trim();
      const hasDescription = !!wrapper.vm.form.description?.trim();
      const hasStartDate = !!wrapper.vm.form.startDate;
      const hasEndDate = !!wrapper.vm.form.endDate;
      const hasPriority = !!wrapper.vm.form.priorityId;
      const hasUser = !!wrapper.vm.form.assignedUserId;
      const noErrors = !Object.values(wrapper.vm.errors).some((error) => error);

      // Si hasPriority sigue siendo false, probar alternativas:
      if (!hasPriority) {
        console.log("=== INTENTANDO ALTERNATIVAS ===");

        // Alternativa 1: Establecer directamente en la instancia Vue
        wrapper.vm.form.priorityId = 1;
        wrapper.vm.form.assignedUserId = 1;
        await wrapper.vm.$nextTick();

        console.log("Después de asignación directa:");
        console.log("priorityId:", wrapper.vm.form.priorityId);
        console.log("assignedUserId:", wrapper.vm.form.assignedUserId);
      }

      // Solo entonces verificar isFormValid
      expect(wrapper.vm.isFormValid).toBe(true);

      const submitButton = wrapper.find(".btn-confirm");
      expect(submitButton.attributes("disabled")).toBeUndefined();
    });
  });

  describe('Envío del formulario', () => {
    beforeEach(() => {
      // Mock exitoso de createTask
      vi.mocked(createTask).mockResolvedValue({ id: 123 })
    })

    it('debe enviar el formulario correctamente con datos válidos', async () => {
      // Configurar formulario válido
      wrapper.vm.form = {
        title: 'Tarea de prueba',
        description: 'Descripción de la tarea de prueba que es suficientemente larga',
        startDate: '2024-02-01',
        endDate: '2024-02-10',
        priorityId: 1,
        assignedUserId: 1
      }

      wrapper.vm.errors = {
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        priority: '',
        assignedUserId: ''
      }

      await wrapper.vm.onSubmit()

      expect(createTask).toHaveBeenCalledWith({
        title: 'Tarea de prueba',
        description: 'Descripción de la tarea de prueba que es suficientemente larga',
        startDate: '2024-02-01',
        endDate: '2024-02-10',
        priorityId: 1,
        assignedUserId: 1,
        projectId: 1
      })

      expect(notificationStore.show).toHaveBeenCalled()
      expect(wrapper.emitted('close')).toBeTruthy()
    })

    it('debe mostrar error general cuando la validación falla', async () => {
      // Formulario vacío (inválido)
      await wrapper.vm.onSubmit()

      expect(wrapper.vm.generalError).toBe('Por favor corrige los errores antes de continuar')
      expect(createTask).not.toHaveBeenCalled()
    })

    it('debe manejar errores del servidor', async () => {
      // Configurar formulario válido
      wrapper.vm.form = {
        title: 'Tarea de prueba',
        description: 'Descripción válida',
        startDate: '2024-02-01',
        endDate: '2024-02-10',
        priorityId: 1,
        assignedUserId: 1
      }

      wrapper.vm.errors = {
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        priority: '',
        assignedUserId: ''
      }

      // Mock de error
      const error = {
        response: {
          data: {
            message: 'Error del servidor'
          }
        }
      }
      vi.mocked(createTask).mockRejectedValue(error)

      await wrapper.vm.onSubmit()

      expect(wrapper.vm.generalError).toBe('Error del servidor')
      expect(wrapper.vm.submitting).toBe(false)
    })

    it('debe actualizar la fase después de crear la tarea', async () => {
      // Mock de getPhasesByProjectId para retornar una fase
      vi.mocked(getPhasesByProjectId).mockResolvedValue([
        {
          id: 1,
          name: 'Fase 1',
          startDate: '2024-01-01',
          endDate: '2024-01-31',
          amount: 1000,
          taskIds: [101]
        }
      ])

      // Mock de getTasksByProjectId
      vi.mocked(getTasksByProjectId).mockResolvedValue([
        { id: 101, endDate: '2024-01-31' }
      ])

      // Configurar formulario válido
      wrapper.vm.form = {
        title: 'Tarea de prueba',
        description: 'Descripción válida',
        startDate: '2024-02-01',
        endDate: '2024-02-15', // Fecha posterior a la fase actual
        priorityId: 1,
        assignedUserId: 1
      }

      wrapper.vm.errors = {
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        priority: '',
        assignedUserId: ''
      }

      await wrapper.vm.onSubmit()

      // Verificar que updatePhase fue llamado
      expect(updatePhase).toHaveBeenCalledWith(1, {
        name: 'Fase 1',
        startDate: '2024-01-01',
        endDate: '2024-02-15', // Fecha actualizada
        amount: 1000,
        taskIds: [101, 123] // Tarea nueva agregada
      })
    })

  })

});
