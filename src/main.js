import { createApp } from 'vue'
import App from './App.vue'

const mountPoint = document.getElementById('qr-generator-app')
if (mountPoint) {
  createApp(App).mount(mountPoint)
}
