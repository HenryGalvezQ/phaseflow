// tests/unit/components/project/PaymentScheduleForm.spec.js
import { describe, it, expect, beforeEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import PaymentScheduleForm from "@/components/project/PaymentScheduleForm.vue";

// Mock del servicio
vi.mock("@/services/phaseService", () => ({
  createPhase: vi.fn(() => Promise.resolve()),
}));

describe("PaymentScheduleForm", () => {
  let wrapper;
  const mockProjectTasks = [
    {
      id: 1,
      title: "Diseño de UI",
      startDate: "2024-01-01",
      endDate: "2024-01-10",
      user: { firstName: "Juan" },
    },
    {
      id: 2,
      title: "Desarrollo Frontend",
      startDate: "2024-01-11",
      endDate: "2024-01-20",
      user: { firstName: "María" },
    },
    {
      id: 3,
      title: "Testing",
      startDate: "2024-01-21",
      endDate: "2024-01-30",
      user: { firstName: "Carlos" },
    },
  ];

  const defaultProps = {
    projectTasks: mockProjectTasks,
    projectId: 1,
  };

  beforeEach(() => {
    wrapper = mount(PaymentScheduleForm, {
      props: defaultProps,
    });
  });

  describe("Renderizado inicial", () => {
    it("debe renderizar el componente correctamente", () => {
      expect(wrapper.find("h2").text()).toBe("Cronograma de Pagos por Fases");
      expect(wrapper.find(".bg-blue-50").exists()).toBe(true);
    });

    it("debe mostrar el progreso de asignación correctamente", () => {
      const progressText = wrapper.find(".text-blue-700").text();
      expect(progressText).toBe("0 / 3 tareas");
    });

    it("debe mostrar la siguiente tarea disponible", () => {
      const nextTaskText = wrapper.find(".text-blue-600 strong").text();
      expect(nextTaskText).toBe("Diseño de UI");
    });
  });

  // NEW

  describe("Gestión de fases - Creación", () => {
    it("debe iniciar la creación de una nueva fase", async () => {
      // Buscar el botón por el data-test attribute
      const addButton = wrapper.find('[data-test="btn-fase-pago"]');

      // Verificar que el botón existe
      expect(addButton.exists()).toBe(true);

      await addButton.trigger("click");

      expect(wrapper.vm.isAddingPhase).toBe(true);
      expect(wrapper.find('[data-test="title-new-phase"]').text()).toContain(
        "Configurando Nueva Fase de Pago"
      );
    });

    it("debe permitir nombrar la fase", async () => {
      await wrapper.vm.startNewPhase();
      const nameInput = wrapper.find('input[type="text"]');

      await nameInput.setValue("Fase de Diseño");
      expect(wrapper.vm.newPhaseData.name).toBe("Fase de Diseño");
    });

    it("debe calcular fechas automáticamente al seleccionar tareas", async () => {
      await wrapper.vm.startNewPhase();

      // Seleccionar primera tarea
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true);

      expect(wrapper.vm.calculatedDates.startDate).toBe("2024-01-01");
      expect(wrapper.vm.calculatedDates.endDate).toBe("2024-01-10");
    });

    it("debe permitir seleccionar tareas en orden secuencial", async () => {
      await wrapper.vm.startNewPhase();

      // Primera tarea debe estar disponible
      expect(wrapper.vm.canSelectTask(0)).toBe(true);

      // Segunda tarea no debe estar disponible inicialmente
      expect(wrapper.vm.canSelectTask(1)).toBe(false);

      // Seleccionar primera tarea
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true);

      // Ahora segunda tarea debe estar disponible
      expect(wrapper.vm.canSelectTask(1)).toBe(true);
    });

    it("debe crear una fase local correctamente", async () => {
      await wrapper.vm.startNewPhase();

      // CORRECCIÓN: Quitar el await de las asignaciones
      wrapper.vm.newPhaseData.name = "Fase 1";
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true);

      await wrapper.vm.createPhaseLocal();

      expect(wrapper.vm.phases).toHaveLength(1);
      expect(wrapper.vm.phases[0].name).toBe("Fase 1");
      expect(wrapper.vm.phases[0].tasks).toHaveLength(1);
      expect(wrapper.vm.nextAvailableTaskIndex).toBe(1);
    });
  });

  describe("Validaciones de creación de fases", () => {
    it("no debe permitir crear fase sin nombre", async () => {
      await wrapper.vm.startNewPhase();
      wrapper.vm.newPhaseData.name = "";
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true);

      // Forzar evaluación booleana
      expect(Boolean(wrapper.vm.canCreatePhase)).toBe(false);
    });

    it("no debe permitir crear fase sin tareas", async () => {
      await wrapper.vm.startNewPhase();
      wrapper.vm.newPhaseData.name = "Fase sin tareas"; // <- Quitar el await aquí

      expect(wrapper.vm.canCreatePhase).toBe(false);
    });

    it("debe permitir crear fase con nombre y tareas", async () => {
      await wrapper.vm.startNewPhase();
      wrapper.vm.newPhaseData.name = "Fase válida"; // <- Quitar await
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true);

      expect(wrapper.vm.canCreatePhase).toBe(true);
    });
  });

  //t
  describe('Gestión del estado de tareas', () => {
    it('debe deshabilitar tareas ya asignadas', async () => {
      await wrapper.vm.startNewPhase()
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true)
      await wrapper.vm.createPhaseLocal()

      // Intentar crear nueva fase
      await wrapper.vm.startNewPhase()

      expect(wrapper.vm.isTaskDisabled(0)).toBe(true) // Tarea 0 ya asignada
      expect(wrapper.vm.isTaskDisabled(1)).toBe(false) // Tarea 1 disponible
    })

    it('debe actualizar el contador de tareas asignadas', async () => {
      expect(wrapper.vm.tasksAssignedCount).toBe(0)

      await wrapper.vm.startNewPhase()
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true)
      await wrapper.vm.createPhaseLocal()

      expect(wrapper.vm.tasksAssignedCount).toBe(1)
    })

    it('debe detectar cuando todas las tareas están asignadas', async () => {
      // Asignar todas las tareas
      await wrapper.vm.startNewPhase()
      await wrapper.vm.handleTaskSelection(mockProjectTasks[0], true)
      await wrapper.vm.handleTaskSelection(mockProjectTasks[1], true)
      await wrapper.vm.handleTaskSelection(mockProjectTasks[2], true)
      await wrapper.vm.createPhaseLocal()

      expect(wrapper.vm.allTasksAssigned).toBe(true)
    })
  })

  describe('Utilidades de fecha', () => {
    it('debe formatear fechas correctamente', () => {
      const formatted = wrapper.vm.formatDate('2024-01-15')
      expect(formatted).toContain('2024')
      expect(formatted).toContain('enero')
    })

    it('debe calcular fechas desde tareas vacías', () => {
      const dates = wrapper.vm.calculateDatesFromTasks([])
      expect(dates.startDate).toBe('')
      expect(dates.endDate).toBe('')
    })

    it('debe calcular fechas desde múltiples tareas', () => {
      const tasks = [
        { startDate: '2024-01-01', endDate: '2024-01-10' },
        { startDate: '2024-01-05', endDate: '2024-01-15' }
      ]

      const dates = wrapper.vm.calculateDatesFromTasks(tasks)
      expect(dates.startDate).toBe('2024-01-01')
      expect(dates.endDate).toBe('2024-01-15')
    })
  })

});
