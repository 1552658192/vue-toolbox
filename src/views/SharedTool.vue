<template>
  <div class="shared-tool">
    <div v-if="loading" class="loading-state">
      <div class="loading-icon">🔄</div>
      <p>加载工具中...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <div class="error-icon">❌</div>
      <h3>工具未找到</h3>
      <p>{{ error }}</p>
      <button @click="$router.push('/')" class="primary-btn">
        返回工具台
      </button>
    </div>

    <div v-else-if="tool" class="tool-content">
      <!-- 分享工具头部 -->
      <div class="shared-header">
        <div class="header-content">
          <div class="header-left">
            <div class="tool-meta">
              <span class="tool-icon">{{ tool.icon }}</span>
              <div class="tool-info">
                <h1 class="tool-title">{{ tool.name }}</h1>
                <p class="tool-description">{{ tool.description }}</p>
              </div>
            </div>
          </div>
          <div class="header-right">
            <button @click="$router.push('/')" class="secondary-btn">
              <span>🏠</span>
              <span>返回工具台</span>
            </button>
            <button @click="shareCurrentTool" class="primary-btn">
              <span>📋</span>
              <span>复制链接</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 工具主体 -->
      <div class="tool-body">
        <component :is="toolComponent" v-if="toolComponent" />
      </div>

      <!-- 页脚信息 -->
      <div class="shared-footer">
        <p>此工具来自 <strong>Vue工具箱集合</strong></p>
        <button @click="$router.push('/')" class="link-btn">
          发现更多实用工具 →
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ToolRegistry } from '../tools/registry.js'

export default {
  name: 'SharedTool',
  setup() {
    const route = useRoute()
    const loading = ref(true)
    const error = ref('')
    const tool = ref(null)
    const toolComponent = ref(null)

    const toolId = computed(() => route.params.toolId)

    const loadTool = async () => {
      loading.value = true
      error.value = ''

      try {
        // 等待一下确保工具已经注册
        await new Promise(resolve => setTimeout(resolve, 100))

        const foundTool = ToolRegistry.getToolById(toolId.value)

        if (!foundTool) {
          throw new Error(`工具 "${toolId.value}" 不存在或未注册`)
        }

        tool.value = foundTool
        toolComponent.value = foundTool.component

        // 更新页面标题
        document.title = `${foundTool.name} - Vue工具箱`
      } catch (err) {
        console.error('加载工具失败:', err)
        error.value = err.message
      } finally {
        loading.value = false
      }
    }

    const shareCurrentTool = async () => {
      const currentUrl = window.location.href

      try {
        await navigator.clipboard.writeText(currentUrl)
        // 简单的成功提示
        const btn = event.target.closest('button')
        const originalText = btn.innerHTML
        btn.innerHTML = '<span>✅</span><span>已复制</span>'
        btn.style.background = '#52c41a'

        setTimeout(() => {
          btn.innerHTML = originalText
          btn.style.background = ''
        }, 2000)
      } catch (err) {
        console.error('复制失败:', err)
        // 降级方案：选中地址栏
        try {
          const input = document.createElement('input')
          input.value = currentUrl
          document.body.appendChild(input)
          input.select()
          document.execCommand('copy')
          document.body.removeChild(input)

          const btn = event.target.closest('button')
          const originalText = btn.innerHTML
          btn.innerHTML = '<span>✅</span><span>已复制</span>'
          btn.style.background = '#52c41a'

          setTimeout(() => {
            btn.innerHTML = originalText
            btn.style.background = ''
          }, 2000)
        } catch (fallbackErr) {
          alert('复制失败，请手动复制地址栏链接')
        }
      }
    }

    onMounted(() => {
      loadTool()
    })

    return {
      loading,
      error,
      tool,
      toolComponent,
      toolId,
      shareCurrentTool
    }
  }
}
</script>

<style scoped>
.shared-tool {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* 加载状态 */
.loading-state, .error-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 48px 24px;
  text-align: center;
}

.loading-icon, .error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.loading-icon {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.error-state h3 {
  font-size: 20px;
  color: #262626;
  margin: 0 0 8px 0;
}

.error-state p {
  color: #8c8c8c;
  margin: 0 0 24px 0;
}

/* 工具内容 */
.tool-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 分享头部 */
.shared-header {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 32px;
  max-width: 1200px;
  margin: 0 auto;
}

.header-left {
  flex: 1;
}

.tool-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.tool-icon {
  font-size: 40px;
  flex-shrink: 0;
}

.tool-info {
  flex: 1;
}

.tool-title {
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
}

.tool-description {
  font-size: 16px;
  color: #8c8c8c;
  margin: 0;
  line-height: 1.4;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 按钮样式 */
.primary-btn, .secondary-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid;
  text-decoration: none;
}

.primary-btn {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.primary-btn:hover {
  background: #40a9ff;
  border-color: #40a9ff;
}

.secondary-btn {
  background: #fff;
  color: #595959;
  border-color: #d9d9d9;
}

.secondary-btn:hover {
  color: #262626;
  border-color: #40a9ff;
}

.link-btn {
  background: none;
  border: none;
  color: #1890ff;
  cursor: pointer;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.3s;
}

.link-btn:hover {
  color: #40a9ff;
  text-decoration: underline;
}

/* 工具主体 */
.tool-body {
  flex: 1;
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  background: #fff;
  margin-top: 0;
  border-radius: 0;
  box-shadow: none;
}

/* 页脚 */
.shared-footer {
  background: #fafafa;
  border-top: 1px solid #e8e8e8;
  padding: 24px 32px;
  text-align: center;
  color: #8c8c8c;
}

.shared-footer p {
  margin: 0 0 12px 0;
  font-size: 14px;
}

.shared-footer strong {
  color: #262626;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }

  .tool-meta {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .tool-icon {
    font-size: 32px;
  }

  .tool-title {
    font-size: 20px;
  }

  .tool-description {
    font-size: 14px;
  }

  .header-right {
    width: 100%;
    justify-content: center;
  }

  .tool-body {
    padding: 16px;
  }

  .shared-footer {
    padding: 16px;
  }
}
</style>