import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { autoRegisterTools } from './tools/registry.js'
import './assets/styles.css'

const app = createApp(App)
const pinia = createPinia()

// 注册插件
app.use(pinia)
app.use(router)

// 自动注册所有工具
autoRegisterTools(app).then((count) => {
  console.log(`🎉 应用启动完成，共加载 ${count} 个工具`);
}).catch((error) => {
  console.error('❌ 工具注册失败:', error);
});

app.mount('#app')
