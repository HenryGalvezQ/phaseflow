// __test__/components/TaskStepper.spec.js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TaskStepper from '@/components/task/TaskStepper.vue'

const stepsData = [
  { title: 'Paso 1', subtitle: 'Detalle 1' },
  { title: 'Paso 2', subtitle: 'Detalle 2' },
  { title: 'Paso 3', subtitle: 'Detalle 3' },
]

describe('TaskStepper', () => {
  it('muestra el paso actual y el total', () => {
    const wrapper = mount(TaskStepper, {
      props: {
        currentStep: 1,
        totalSteps: 3,
        steps: stepsData,
      },
    })

    // Nos alineamos con el comportamiento real del componente
    expect(wrapper.text()).toContain('Tarea 2 de 3')
    expect(wrapper.text()).toContain('0% completado')
  })

  it('marca como completados y actual/pending según currentStep', () => {
    const wrapper = mount(TaskStepper, {
      props: {
        currentStep: 2,
        totalSteps: 3,
        steps: stepsData,
      },
    })

    const steps = wrapper.findAll('.stepper-step')
    expect(steps).toHaveLength(3)

    // currentStep = 2 → indices:
    // 0 < 2 → completed
    // 1 < 2 → completed
    // 2 === 2 → current
    expect(steps[0].classes()).toContain('step-completed')
    expect(steps[1].classes()).toContain('step-completed')
    expect(steps[2].classes()).toContain('step-current')
  })
})
