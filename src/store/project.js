import { defineStore } from "pinia"
import { ref } from "vue"


export const useProjectStore = defineStore("projectStore", () => {

  const projects = ref([])
  const projectsToReviewAmount = ref(0)
  const isLoading = ref(true)

  function setProjects(newProjects){
    projects.value = newProjects
  }

   function setProjectsToReviewAmount(amount) {
    projectsToReviewAmount.value = amount
  }

  return {
    projects,
    setProjects,
    projectsToReviewAmount,
    setProjectsToReviewAmount,
    isLoading,
  }
})
