import { defineModule } from '@directus/extensions-sdk'
import App from './App.vue'

export default defineModule({
  id: 'ai-import',
  name: 'AI Import',
  icon: 'smart_toy',
  routes: [
    {
      path: '',
      component: App,
    },
  ],
})
