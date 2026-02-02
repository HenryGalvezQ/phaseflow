// tests/unit/CreateRequestProjectForm.spec.js
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import CreateRequestProjectForm from "@/components/project-request/CreateRequestProjectForm.vue";
import { createProjectRequest } from "@/services/projectRequestService";
import { useNotificationStore } from "@/store/notifications";

// Mock de las dependencias
vi.mock("@/services/projectRequestService");
vi.mock("@/store/notifications");

describe("CreateRequestProjectForm.vue", () => {
  let wrapper;
  let mockNotify;

  beforeEach(() => {
    mockNotify = { show: vi.fn() };
    useNotificationStore.mockReturnValue(mockNotify);

    wrapper = mount(CreateRequestProjectForm, {
      props: {
        visible: true,
      },
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("Renderizado inicial", () => {
    it("debe renderizar el modal cuando visible es true", () => {
      expect(wrapper.find(".modal-overlay").exists()).toBe(true);
      expect(wrapper.find(".modal-container").exists()).toBe(true);
    });

    it("no debe renderizar el modal cuando visible es false", async () => {
      await wrapper.setProps({ visible: false });
      expect(wrapper.find(".modal-overlay").exists()).toBe(false);
    });

    it("debe mostrar campos iniciales correctamente", () => {
      expect(wrapper.find('input[placeholder="Ej: Deep Learning"]').exists()).toBe(true);
      expect(wrapper.find('input[placeholder="Ingrese el nombre de la propuesta"]').exists()).toBe(
        false
      );
      expect(wrapper.find("textarea").exists()).toBe(false);
    });
  });

  /// NEW

  describe("Validación del formulario", () => {
    it("debe validar tema propuesto como obligatorio", async () => {
      // Actuar
      const isValid = wrapper.vm.validateForm();

      // Afirmar
      expect(isValid).toBe(false);
      expect(wrapper.vm.errors.proposedTopic).toBe("Este campo es obligatorio.");
    });

    it("debe validar título y descripción cuando toggle está activo", async () => {
      // Preparar usando las funciones del componente
      wrapper.vm.form.proposedTopic = "Machine Learning";
      wrapper.vm.hasAdvancedTitle = true;
      wrapper.vm.form.title = "";
      wrapper.vm.form.description = "";

      // Esperar el siguiente tick de Vue
      await wrapper.vm.$nextTick();

      // Actuar
      const isValid = wrapper.vm.validateForm();

      // Afirmar
      expect(isValid).toBe(false);
      expect(wrapper.vm.errors.title).toBe("Este campo es obligatorio.");
      expect(wrapper.vm.errors.description).toBe("Este campo es obligatorio.");
    });

    it("debe ser válido cuando todos los campos requeridos están completos", async () => {
      // Preparar - Asignación directa
      wrapper.vm.form = {
        proposedTopic: "Machine Learning",
        title: "Mi Proyecto IA",
        description: "Descripción detallada",
      };
      wrapper.vm.hasAdvancedTitle = true;
      wrapper.vm.errors = { title: "", description: "", proposedTopic: "" };

      await wrapper.vm.$nextTick();

      // Actuar
      const isValid = wrapper.vm.validateForm();

      // Afirmar
      expect(isValid).toBe(true);
      expect(wrapper.vm.errors.title).toBe("");
      expect(wrapper.vm.errors.description).toBe("");
    });
  });

  // NEW

  describe("Comportamiento del toggle", () => {
    it("debe activar/desactivar campos avanzados al hacer toggle", async () => {
      // Preparar
      wrapper.vm.form.proposedTopic = "AI Research";
      wrapper.vm.errors.proposedTopic = ""; // Asegurar que no hay error previo

      // Actuar - Activar toggle
      await wrapper.vm.handleToggle();

      // Afirmar
      expect(wrapper.vm.hasAdvancedTitle).toBe(true);
      expect(wrapper.find('input[placeholder="Ingrese el nombre de la propuesta"]').exists()).toBe(
        true
      );
      expect(wrapper.find("textarea").exists()).toBe(true);
    });

    it("no debe activar toggle si tema propuesto está vacío", async () => {
      // Preparar
      wrapper.vm.form.proposedTopic = "";
      wrapper.vm.hasAdvancedTitle = false;
      wrapper.vm.errors.proposedTopic = ""; // Limpiar error previo

      // Actuar
      await wrapper.vm.handleToggle();

      // Afirmar
      expect(wrapper.vm.hasAdvancedTitle).toBe(false);
      expect(wrapper.vm.errors.proposedTopic).toBe("Debes llenar el tema propuesto primero.");
    });
  });


  describe('Envío del formulario', () => {
  it('debe enviar formulario con datos básicos correctamente', async () => {
    // Preparar
    const mockResponse = { id: 123, status: 'success' }
    createProjectRequest.mockResolvedValue(mockResponse)

    wrapper.vm.form = {
      proposedTopic: 'Data Science',
      title: '',
      description: ''
    }
    wrapper.vm.hasAdvancedTitle = false
    wrapper.vm.errors = { title: "", description: "", proposedTopic: "" }

    // Actuar
    await wrapper.vm.onSubmit()

    // Afirmar
    expect(createProjectRequest).toHaveBeenCalledWith({
      proposedTopic: 'Data Science',
      title: expect.stringContaining('Propuesta sin título -'),
      description: '-------'
    })
    expect(mockNotify.show).toHaveBeenCalledWith('¡Solicitud creada con éxito!')
  })

  it('debe enviar formulario con datos avanzados correctamente', async () => {
    // Preparar
    const mockResponse = { id: 123, status: 'success' }
    createProjectRequest.mockResolvedValue(mockResponse)

    wrapper.vm.form = {
      proposedTopic: 'Machine Learning',
      title: 'Proyecto ML Avanzado',
      description: 'Descripción detallada del proyecto'
    }
    wrapper.vm.hasAdvancedTitle = true
    wrapper.vm.errors = { title: "", description: "", proposedTopic: "" }

    // Actuar
    await wrapper.vm.onSubmit()

    // Afirmar
    expect(createProjectRequest).toHaveBeenCalledWith({
      proposedTopic: 'Machine Learning',
      title: 'Proyecto ML Avanzado',
      description: 'Descripción detallada del proyecto'
    })
  })

  it('debe manejar error en el envío del formulario', async () => {
    // Preparar
    createProjectRequest.mockRejectedValue(new Error('Error de servidor'))

    wrapper.vm.form = {
      proposedTopic: 'AI Research',
      title: '',
      description: ''
    }
    wrapper.vm.hasAdvancedTitle = false
    wrapper.vm.errors = { title: "", description: "", proposedTopic: "" }
    wrapper.vm.showErrorMessage = '' // Limpiar mensaje previo

    // Actuar
    await wrapper.vm.onSubmit()

    // Afirmar
    expect(wrapper.vm.showErrorMessage).toBe('Ocurrió un error al enviar la propuesta. Intenta nuevamente.')
    expect(wrapper.vm.isLoading).toBe(false)
  })

  it('no debe enviar formulario si la validación falla', async () => {
    // Preparar - Formulario inválido
    wrapper.vm.form = {
      proposedTopic: '',
      title: '',
      description: ''
    }
    wrapper.vm.hasAdvancedTitle = false
    wrapper.vm.errors = { title: "", description: "", proposedTopic: "" }

    // Actuar
    await wrapper.vm.onSubmit()

    // Afirmar
    expect(createProjectRequest).not.toHaveBeenCalled()
  })
})
});
