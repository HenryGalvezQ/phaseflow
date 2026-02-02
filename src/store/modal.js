import {defineStore} from 'pinia'
import { ref } from 'vue'

export const useModalStore = defineStore("modalStore", () => {
  const hasBeenShown = ref(false)
  function setHasBeenShown(val) {
    hasBeenShown.value = val
  }


  return {
    hasBeenShown,
    setHasBeenShown
  }
})
