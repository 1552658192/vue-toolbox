import { createRouter, createWebHistory } from 'vue-router'
import MyTools from '../views/MyTools.vue'
import ToolStore from '../views/ToolStore.vue'

const routes = [
  {
    path: '/',
    name: 'MyTools',
    component: MyTools,
    meta: { title: '我的工具台' }
  },
  {
    path: '/store',
    name: 'ToolStore', 
    component: ToolStore,
    meta: { title: '工具商店' }
  },
  {
    // 重定向旧路径到新的工具台
    path: '/tools',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 更新页面标题
router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - Vue工具箱`
  }
  next()
})

export default router