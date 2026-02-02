import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    isUserProfileModalVisible: false,
  }),
  actions: {
    openUserProfileModal() {
      this.isUserProfileModalVisible = true;
    },
    closeUserProfileModal() {
      this.isUserProfileModalVisible = false;
    },
  },
})