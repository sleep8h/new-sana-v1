import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'

const routes = [
  { path: '/', component: Home },
  {
    path:'/p/inviteReward/record',component: () => import('../views/Record.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router