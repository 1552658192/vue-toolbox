<template>
  <div class="my-tools">
    <!-- 顶部操作栏 -->
    <div class="header">
      <div class="header-content">
        <div class="header-left">
          <div class="welcome-section">
            <div class="icon-wrapper">
              <div class="main-icon">🏠</div>
              <div class="pulse-ring"></div>
            </div>
            <div class="text-content">
              <h1 class="gradient-text">我的工具台</h1>
              <p class="subtitle">
                <span class="count">{{ installedTools.length }}</span> 个工具已就绪
                <span class="status-dot"></span>
              </p>
            </div>
          </div>
        </div>
        <div class="header-right">
          <button @click="$router.push('/store')" class="add-tool-btn glow-btn">
            <span class="btn-icon">✨</span>
            <span>添加工具</span>
            <div class="btn-bg"></div>
          </button>
        </div>
      </div>
    </div>

    <!-- 快速搜索 -->
    <div class="search-section">
      <div class="search-wrapper">
        <div class="search-icon">🔍</div>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="搜索我的工具... (Ctrl+K)"
          class="search-input"
        />
        <div class="search-shortcut">⌘K</div>
      </div>
    </div>

    <!-- 常用工具区域 -->
    <section v-if="frequentlyUsedTools.length > 0" class="frequent-tools">
      <div class="section-header">
        <h3 class="section-title">
          <span class="title-icon">⚡</span>
          常用工具
        </h3>
        <div class="section-line"></div>
      </div>
      <div class="tools-grid frequent-grid">
        <div 
          v-for="(tool, index) in frequentlyUsedTools" 
          :key="tool.id"
          @click="selectTool(tool)"
          :class="['tool-card', 'frequent', { active: selectedTool?.id === tool.id }]"
          :style="{ '--delay': index * 0.1 + 's' }"
        >
          <div class="card-glow"></div>
          <div class="tool-header">
            <div class="tool-icon-wrapper">
              <div class="tool-icon">{{ tool.icon }}</div>
              <div class="icon-glow"></div>
            </div>
            <div class="usage-badge">{{ tool.usageCount }}次</div>
          </div>
          <div class="tool-info">
            <h4>{{ tool.name }}</h4>
            <p>{{ tool.description }}</p>
          </div>
          <div class="tool-stats">
            <div class="stat-item">
              <span class="stat-icon">🔥</span>
              <span>热门</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 所有工具区域 -->
    <section class="all-tools">
      <div class="section-header">
        <h3 class="section-title">
          <span class="title-icon">🔧</span>
          所有工具
        </h3>
        <div class="section-line"></div>
      </div>
      
      <div v-if="filteredTools.length === 0" class="empty-state">
        <div class="empty-animation">
          <div class="empty-icon">📭</div>
          <div class="empty-particles">
            <div class="particle" v-for="i in 6" :key="i"></div>
          </div>
        </div>
        <h4>未找到工具</h4>
        <p>试试搜索其他关键词，或者去商店添加新工具</p>
        <button @click="$router.push('/store')" class="go-store-btn glow-btn">
          <span>🛒 探索商店</span>
          <div class="btn-bg"></div>
        </button>
      </div>
      
      <div v-else class="tools-grid">
        <div 
          v-for="(tool, index) in filteredTools" 
          :key="tool.id"
          :class="['tool-card', { active: selectedTool?.id === tool.id }]"
          :style="{ '--delay': index * 0.1 + 's' }"
        >
          <div class="card-glow"></div>
          <div class="tool-header">
            <div class="tool-icon-wrapper">
              <div class="tool-icon">{{ tool.icon }}</div>
              <div class="icon-glow"></div>
            </div>
            <button @click.stop="uninstallTool(tool.id)" class="remove-btn tooltip" data-tooltip="移除工具">
              <span>🗑️</span>
            </button>
          </div>
          <div class="tool-info">
            <h4>{{ tool.name }}</h4>
            <p>{{ tool.description }}</p>
            <div class="tool-meta">
              <span class="category-tag">{{ getCategoryName(tool.category) }}</span>
              <span class="usage-count">{{ tool.usageCount || 0 }} 次使用</span>
            </div>
          </div>
          <button @click="selectTool(tool)" class="use-tool-btn glow-btn">
            <span>启动工具</span>
            <div class="btn-bg"></div>
            <div class="btn-shine"></div>
          </button>
        </div>
      </div>
    </section>

    <!-- 工具详情弹窗 -->
    <transition name="modal">
      <div v-if="selectedTool" class="tool-modal">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">
              <span class="modal-icon">{{ selectedTool.icon }}</span>
              <h3>{{ selectedTool.name }}</h3>
            </div>
            <button @click="closeModal" class="close-btn">
              <span>✕</span>
            </button>
          </div>
          <div class="modal-body">
            <component :is="selectedToolComponent" v-if="selectedToolComponent" />
          </div>
          <div class="modal-glow"></div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useUserToolsStore } from '../stores/userTools.js'
import { ToolRegistry } from '../tools/registry.js'

export default {
  name: 'MyTools',
  setup() {
    const userToolsStore = useUserToolsStore()
    const searchQuery = ref('')
    const selectedTool = ref(null)
    const selectedToolComponent = ref(null)

    // 计算属性
    const installedTools = computed(() => userToolsStore.installedTools)
    const frequentlyUsedTools = computed(() => userToolsStore.getFrequentlyUsedTools(4))
    
    const filteredTools = computed(() => {
      if (!searchQuery.value) return installedTools.value
      
      const query = searchQuery.value.toLowerCase()
      return installedTools.value.filter(tool =>
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags?.some(tag => tag.toLowerCase().includes(query))
      )
    })

    // 方法
    const selectTool = (tool) => {
      selectedTool.value = tool
      const registeredTool = ToolRegistry.getToolById(tool.id)
      if (registeredTool) {
        selectedToolComponent.value = registeredTool.component
        userToolsStore.recordToolUsage(tool.id)
      }
    }

    const closeModal = () => {
      selectedTool.value = null
      selectedToolComponent.value = null
    }

    const uninstallTool = (toolId) => {
      if (confirm('确定要移除这个工具吗？')) {
        userToolsStore.uninstallTool(toolId)
      }
    }

    const getCategoryName = (category) => {
      const categories = {
        'math': '数学工具',
        'finance': '财务工具',
        'text': '文本工具',
        'conversion': '转换工具',
        'dev': '开发工具'
      }
      return categories[category] || category
    }

    // 键盘快捷键
    const handleKeydown = (e) => {
      if (e.key === 'Escape' && selectedTool.value) {
        closeModal()
      }
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault()
        const searchInput = document.querySelector('.search-input')
        searchInput?.focus()
      }
    }

    onMounted(() => {
      document.addEventListener('keydown', handleKeydown)
      // 入场动画
      setTimeout(() => {
        document.querySelectorAll('.tool-card').forEach((card, index) => {
          card.style.animation = `slideInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s both`
        })
      }, 100)
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeydown)
    })

    return {
      searchQuery,
      selectedTool,
      selectedToolComponent,
      installedTools,
      frequentlyUsedTools,
      filteredTools,
      selectTool,
      closeModal,
      uninstallTool,
      getCategoryName
    }
  }
}
</script>

<style scoped>
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

@keyframes glow {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.my-tools {
  padding: var(--spacing-xl);
  min-height: 100vh;
  position: relative;
}

/* 头部样式 */
.header {
  margin-bottom: var(--spacing-2xl);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  box-shadow: var(--shadow-xl);
  position: relative;
  overflow: hidden;
}

.header-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--gradient-1);
  opacity: 0.6;
}

.welcome-section {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-icon {
  font-size: 48px;
  z-index: 2;
  position: relative;
  animation: float 6s ease-in-out infinite;
}

.pulse-ring {
  position: absolute;
  width: 80px;
  height: 80px;
  border: 2px solid var(--accent-color);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
  opacity: 0.6;
}

.text-content h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: var(--spacing-sm);
}

.gradient-text {
  background: var(--gradient-accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.count {
  font-weight: 600;
  color: var(--accent-color);
}

.status-dot {
  width: 8px;
  height: 8px;
  background: var(--accent-color);
  border-radius: 50%;
  animation: glow 2s ease-in-out infinite;
}

/* 发光按钮样式 */
.glow-btn {
  position: relative;
  background: var(--gradient-accent);
  color: white;
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--border-radius);
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  overflow: hidden;
  box-shadow: var(--shadow-neon);
}

.glow-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  transition: left 0.5s;
}

.glow-btn:hover::before {
  left: 100%;
}

.glow-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-neon), var(--shadow-xl);
}

.btn-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gradient-3);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.glow-btn:hover .btn-bg {
  opacity: 1;
}

/* 搜索框样式 */
.search-section {
  margin-bottom: var(--spacing-2xl);
}

.search-wrapper {
  position: relative;
  max-width: 600px;
  margin: 0 auto;
}

.search-icon {
  position: absolute;
  left: var(--spacing-lg);
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  color: var(--text-tertiary);
  z-index: 2;
}

.search-input {
  width: 100%;
  padding: var(--spacing-lg) var(--spacing-2xl) var(--spacing-lg) 60px;
  font-size: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  border-radius: var(--border-radius-lg);
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: var(--accent-color);
  box-shadow: var(--shadow-neon);
  background: rgba(255, 255, 255, 0.08);
}

.search-shortcut {
  position: absolute;
  right: var(--spacing-lg);
  top: 50%;
  transform: translateY(-50%);
  background: var(--bg-secondary);
  color: var(--text-tertiary);
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-family: monospace;
}

/* 区域标题 */
.section-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--spacing-xl);
  gap: var(--spacing-lg);
}

.section-title {
  color: var(--text-primary);
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  white-space: nowrap;
}

.title-icon {
  font-size: 24px;
}

.section-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--accent-color), transparent);
  opacity: 0.3;
}

/* 工具卡片网格 */
.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-xl);
}

.frequent-grid {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

/* 工具卡片样式 */
.tool-card {
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  animation-delay: var(--delay);
}

.tool-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-accent);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.tool-card:hover::before {
  transform: scaleX(1);
}

.tool-card:hover {
  transform: translateY(-8px);
  border-color: var(--accent-color);
  box-shadow: var(--shadow-neon), var(--shadow-xl);
}

.tool-card.frequent {
  background: var(--gradient-1);
  border-color: var(--accent-color);
}

.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gradient-accent);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.tool-card:hover .card-glow {
  opacity: 0.1;
}

.tool-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-lg);
}

.tool-icon-wrapper {
  position: relative;
}

.tool-icon {
  font-size: 40px;
  position: relative;
  z-index: 2;
}

.icon-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background: radial-gradient(circle, var(--accent-color) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 1;
}

.tool-card:hover .icon-glow {
  opacity: 0.3;
}

.usage-badge {
  background: var(--gradient-3);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.remove-btn {
  background: rgba(239, 68, 68, 0.1);
  color: var(--danger-color);
  padding: 8px;
  border-radius: 50%;
  font-size: 14px;
  opacity: 0.7;
  transition: all 0.3s ease;
}

.remove-btn:hover {
  opacity: 1;
  background: rgba(239, 68, 68, 0.2);
  transform: scale(1.1);
}

.tool-info h4 {
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
  font-size: 18px;
  font-weight: 600;
}

.tool-info p {
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: var(--spacing-lg);
}

.tool-meta {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
  flex-wrap: wrap;
}

.category-tag {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.usage-count {
  color: var(--text-tertiary);
  font-size: 12px;
}

.use-tool-btn {
  width: 100%;
  background: var(--gradient-accent);
  color: white;
  padding: var(--spacing-md);
  border-radius: var(--border-radius);
  font-weight: 600;
  position: relative;
  overflow: hidden;
}

.btn-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
  transition: left 0.5s;
}

.use-tool-btn:hover .btn-shine {
  left: 100%;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: var(--spacing-2xl);
  color: var(--text-secondary);
  position: relative;
}

.empty-animation {
  position: relative;
  display: inline-block;
  margin-bottom: var(--spacing-xl);
}

.empty-icon {
  font-size: 64px;
  animation: float 4s ease-in-out infinite;
}

.empty-particles {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--accent-color);
  border-radius: 50%;
  animation: particleFloat 3s ease-in-out infinite;
}

.particle:nth-child(1) { top: -30px; left: -15px; animation-delay: 0s; }
.particle:nth-child(2) { top: -25px; right: -10px; animation-delay: 0.5s; }
.particle:nth-child(3) { bottom: -30px; left: -20px; animation-delay: 1s; }
.particle:nth-child(4) { bottom: -25px; right: -15px; animation-delay: 1.5s; }
.particle:nth-child(5) { top: -35px; left: 5px; animation-delay: 2s; }
.particle:nth-child(6) { bottom: -35px; right: 5px; animation-delay: 2.5s; }

@keyframes particleFloat {
  0%, 100% { opacity: 0; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-10px); }
}

.empty-state h4 {
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
}

.go-store-btn {
  margin-top: var(--spacing-xl);
  background: var(--gradient-4);
  color: white;
  padding: var(--spacing-md) var(--spacing-xl);
}

/* 弹窗样式 */
.tool-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 0;
}

.modal-content {
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--border-color);
  border-radius: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: var(--shadow-xl);
}

.modal-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-accent);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-xl);
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.modal-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.modal-icon {
  font-size: 32px;
}

.modal-title h3 {
  color: var(--text-primary);
  font-size: 24px;
  margin: 0;
}

.close-btn {
  background: rgba(239, 68, 68, 0.1);
  color: var(--danger-color);
  padding: var(--spacing-sm);
  border-radius: 50%;
  font-size: 18px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  transform: scale(1.1);
}

.modal-body {
  padding: var(--spacing-xl);
  overflow-y: auto;
  flex: 1;
}

/* 弹窗动画 */
.modal-enter-active, .modal-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-enter-from, .modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.9) translateY(20px);
}

.modal-enter-to .modal-content,
.modal-leave-from .modal-content {
  transform: scale(1) translateY(0);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-tools {
    padding: var(--spacing-lg);
  }
  
  .tools-grid {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
  
  .header-content {
    flex-direction: column;
    gap: var(--spacing-lg);
    text-align: center;
  }
  
  .welcome-section {
    flex-direction: column;
    text-align: center;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-md);
  }
  
  .tool-modal {
    padding: 0;
  }
  
  .modal-content {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }
}

@media (max-width: 480px) {
  .text-content h1 {
    font-size: 24px;
  }
  
  .main-icon {
    font-size: 36px;
  }
  
  .tool-icon {
    font-size: 32px;
  }
}
</style>