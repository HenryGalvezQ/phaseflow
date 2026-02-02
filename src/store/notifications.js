// src/store/notifications.js
import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    message: '',
    type: 'success',
    visible: false
  }),
  actions: {
    show(message, type = 'success') {
      this.message = message
      this.type = type
      this.visible = true
      setTimeout(() => {
        this.visible = false
      }, 3000)
    },
    clear() {
      this.visible = false
      this.message = ''
    }
  }
})
