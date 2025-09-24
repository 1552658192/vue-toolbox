<template>
  <div class="my-tools">
    <!-- 后台管理系统风格的顶部导航栏 -->
    <div class="admin-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="page-title">
            <span class="title-icon">🏠</span>
            我的工具台
          </h1>
          <div class="breadcrumb">
            <span class="breadcrumb-item">首页</span>
            <span class="breadcrumb-separator">/</span>
            <span class="breadcrumb-item active">工具管理</span>
          </div>
        </div>
        <div class="header-right">
          <div class="header-stats">
            <span class="stats-item">
              <span class="stats-label">已安装工具</span>
              <span class="stats-value">{{ installedTools.length }}</span>
            </span>
          </div>
          <div class="layout-settings">
            <button 
              @click="showLayoutSelector = !showLayoutSelector"
              class="settings-btn"
              title="布局设置"
            >
              <span>⚙️</span>
            </button>
            <div v-if="showLayoutSelector" class="layout-dropdown">
              <LayoutSelector @click.stop />
            </div>
          </div>
          <button @click="$router.push('/store')" class="primary-btn">
            <span class="btn-icon">+</span>
            <span>添加工具</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 工具栏区域 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="search-wrapper">
          <div class="search-icon">🔍</div>
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="搜索工具..."
            class="search-input"
          />
        </div>
      </div>
      <div class="toolbar-right">
        <div class="view-info">
          共 {{ filteredTools.length }} 个工具
        </div>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 常用工具区域 -->
      <div v-if="frequentlyUsedTools.length > 0" class="content-section">
        <div class="section-header">
          <h3 class="section-title">
            <span class="section-icon">⚡</span>
            常用工具
          </h3>
        </div>
        <div 
          :class="['tools-container', currentLayoutConfig.id]"
          :style="{
            'grid-template-columns': currentLayoutConfig.gridCols,
            'gap': currentLayoutConfig.spacing
          }"
        >
          <div 
            v-for="(tool, index) in frequentlyUsedTools" 
            :key="tool.id"
            @click="selectTool(tool)"
            :class="['tool-item', currentLayoutConfig.id + '-item', { active: selectedTool?.id === tool.id }]"
            :style="{ 
              '--delay': index * 0.1 + 's',
              'padding': currentLayoutConfig.cardPadding
            }"
          >
            <div class="tool-header">
              <div class="tool-icon">{{ tool.icon }}</div>
              <div class="usage-badge">{{ tool.usageCount }}次</div>
            </div>
            <div class="tool-info">
              <h4 class="tool-name">{{ tool.name }}</h4>
              <p v-if="currentLayoutConfig.showDescription" class="tool-desc">{{ tool.description }}</p>
              <div v-if="currentLayoutConfig.showMeta" class="tool-meta">
                <span class="category-tag">{{ getCategoryName(tool.category) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 所有工具区域 -->
      <div class="content-section">
        <div class="section-header">
          <h3 class="section-title">
            <span class="section-icon">🔧</span>
            所有工具
          </h3>
        </div>
        
        <div v-if="filteredTools.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <h4>未找到工具</h4>
          <p>试试搜索其他关键词，或者去添加新工具</p>
          <button @click="$router.push('/store')" class="primary-btn">
            添加工具
          </button>
        </div>
        
        <div 
          v-else 
          :class="['tools-container', currentLayoutConfig.id, { 'transitioning': isTransitioning }]"
          :style="{
            'grid-template-columns': currentLayoutConfig.gridCols,
            'gap': currentLayoutConfig.spacing
          }"
        >
          <div 
            v-for="(tool, index) in filteredTools" 
            :key="tool.id"
            :class="[
              'tool-item', 
              currentLayoutConfig.id + '-item',
              { active: selectedTool?.id === tool.id }
            ]"
            :style="{ 
              '--delay': index * 0.1 + 's',
              'padding': currentLayoutConfig.cardPadding
            }"
          >
            <button @click.stop="uninstallTool(tool.id)" class="remove-btn" title="移除工具">
              <svg viewBox="0 0 12 12" width="10" height="10">
                <path d="M2 3 L10 3 L6 8 Z" fill="currentColor"/>
              </svg>
            </button>
            <div class="tool-header">
              <div class="tool-icon">{{ tool.icon }}</div>
            </div>
            <div class="tool-info">
              <h4 class="tool-name">{{ tool.name }}</h4>
              <p v-if="currentLayoutConfig.showDescription" class="tool-desc">{{ tool.description }}</p>
              <div v-if="currentLayoutConfig.showMeta" class="tool-meta">
                <span class="category-tag">{{ getCategoryName(tool.category) }}</span>
                <span class="usage-count">{{ tool.usageCount || 0 }} 次</span>
              </div>
            </div>
            <div class="tool-actions">
              <button @click="selectTool(tool)" class="action-btn primary">
                启动
              </button>
              <button @click.stop="shareTool(tool)" class="action-btn share" title="分享工具">
                <span>📤</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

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
              ×
            </button>
          </div>
          <div class="modal-body">
            <component :is="selectedToolComponent" v-if="selectedToolComponent" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useUserToolsStore } from '../stores/userTools.js'
import { ToolRegistry } from '../tools/registry.js'
import { useLayoutStore } from '../composables/useLayoutStore.js'
import LayoutSelector from '../components/LayoutSelector.vue'

export default {
  name: 'MyTools',
  components: {
    LayoutSelector
  },
  setup() {
    const userToolsStore = useUserToolsStore()
    const layoutStore = useLayoutStore()
    const searchQuery = ref('')
    const selectedTool = ref(null)
    const selectedToolComponent = ref(null)
    const showLayoutSelector = ref(false)

    // 计算属性
    const installedTools = computed(() => userToolsStore.installedTools)
    const frequentlyUsedTools = computed(() => userToolsStore.getFrequentlyUsedTools(4))
    const currentLayoutConfig = computed(() => layoutStore.getCurrentLayoutConfig())
    const isTransitioning = computed(() => layoutStore.isTransitioning.value)
    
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

    const shareTool = async (tool) => {
      const shareUrl = `${window.location.origin}/share/${tool.id}`

      try {
        await navigator.clipboard.writeText(shareUrl)

        // 简单的成功提示
        const btn = event.target.closest('button')
        const originalContent = btn.innerHTML
        btn.innerHTML = '<span>✅</span>'
        btn.style.background = '#52c41a'
        btn.style.color = '#fff'

        setTimeout(() => {
          btn.innerHTML = originalContent
          btn.style.background = ''
          btn.style.color = ''
        }, 2000)
      } catch (err) {
        console.error('复制分享链接失败:', err)

        // 降级方案
        try {
          const input = document.createElement('input')
          input.value = shareUrl
          document.body.appendChild(input)
          input.select()
          document.execCommand('copy')
          document.body.removeChild(input)

          const btn = event.target.closest('button')
          const originalContent = btn.innerHTML
          btn.innerHTML = '<span>✅</span>'
          btn.style.background = '#52c41a'
          btn.style.color = '#fff'

          setTimeout(() => {
            btn.innerHTML = originalContent
            btn.style.background = ''
            btn.style.color = ''
          }, 2000)
        } catch (fallbackErr) {
          alert(`分享链接：${shareUrl}`)
        }
      }
    }

    // 键盘快捷键
    const handleKeydown = (e) => {
      if (e.key === 'Escape' && selectedTool.value) {
        closeModal()
      }
      if (e.key === 'Escape' && showLayoutSelector.value) {
        showLayoutSelector.value = false
      }
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault()
        const searchInput = document.querySelector('.search-input')
        searchInput?.focus()
      }
      // 布局切换快捷键 Ctrl+L
      if (e.ctrlKey && e.key === 'l') {
        e.preventDefault()
        layoutStore.cycleLayout()
      }
    }

    // 点击外部关闭下拉菜单
    const handleClickOutside = (e) => {
      if (showLayoutSelector.value && !e.target.closest('.layout-settings')) {
        showLayoutSelector.value = false
      }
    }

    onMounted(() => {
      document.addEventListener('keydown', handleKeydown)
      document.addEventListener('click', handleClickOutside)
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeydown)
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      searchQuery,
      selectedTool,
      selectedToolComponent,
      installedTools,
      frequentlyUsedTools,
      filteredTools,
      currentLayoutConfig,
      isTransitioning,
      showLayoutSelector,
      selectTool,
      closeModal,
      uninstallTool,
      getCategoryName,
      shareTool
    }
  }
}
</script>

<style scoped>
/* 后台管理系统基础样式 */
.my-tools {
  background: #f5f5f5;
  min-height: 100vh;
}

/* 顶部导航栏 */
.admin-header {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #262626;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  font-size: 20px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #8c8c8c;
}

.breadcrumb-item.active {
  color: #1890ff;
}

.breadcrumb-separator {
  color: #d9d9d9;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-stats {
  display: flex;
  gap: 16px;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stats-label {
  font-size: 12px;
  color: #8c8c8c;
}

.stats-value {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
}

.layout-settings {
  position: relative;
}

.settings-btn {
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.settings-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.layout-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: 200;
  animation: fadeIn 0.2s ease;
}

.primary-btn {
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.primary-btn:hover {
  background: #40a9ff;
}

.btn-icon {
  font-size: 16px;
}

/* 工具栏 */
.toolbar {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  padding: 12px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-left {
  display: flex;
  align-items: center;
}

.search-wrapper {
  position: relative;
  width: 300px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #bfbfbf;
  font-size: 14px;
}

.search-input {
  width: 100%;
  height: 36px;
  padding: 0 12px 0 36px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  background: #fff;
  transition: all 0.3s;
}

.search-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
  outline: none;
}

.view-info {
  font-size: 14px;
  color: #8c8c8c;
}

/* 主内容区域 */
.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.content-section {
  margin-bottom: 32px;
}

.section-header {
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-icon {
  font-size: 16px;
}

/* 工具容器 */
.tools-container {
  display: grid;
  gap: 16px;
}

.tools-container.transitioning {
  opacity: 0.7;
  pointer-events: none;
}

/* 工具项通用样式 */
.tool-item {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.tool-item:hover {
  border-color: #d6f3ff;
  box-shadow: 0 6px 24px rgba(24, 144, 255, 0.06);
  transform: translateY(-1px);
  background: rgba(248, 252, 255, 0.8);
}

.tool-item:hover .remove-btn {
  opacity: 1;
}

.tool-item.active {
  border-color: #1890ff;
  background: #f6ffed;
  box-shadow: 0 2px 12px rgba(24, 144, 255, 0.12);
}

.tool-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 12px;
}

.tool-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.usage-badge {
  background: #f0f0f0;
  color: #595959;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.remove-btn {
  position: absolute;
  top: 0;
  right: 0;
  background: rgba(255, 77, 79, 0.9);
  border: none;
  color: #fff;
  width: 20px;
  height: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  border-radius: 0 8px 0 8px;
  box-shadow: 0 2px 8px rgba(255, 77, 79, 0.2);
  z-index: 10;
}

.remove-btn:hover {
  background: rgba(255, 77, 79, 1);
  transform: scale(1.05);
  box-shadow: 0 3px 12px rgba(255, 77, 79, 0.3);
}

.tool-info {
  flex: 1;
  margin-bottom: 12px;
}

.tool-name {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 6px 0;
}

.tool-desc {
  font-size: 13px;
  color: #8c8c8c;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.tool-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.category-tag {
  background: #e6f7ff;
  color: #1890ff;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.usage-count {
  font-size: 12px;
  color: #bfbfbf;
}

.tool-actions {
  border-top: 1px solid #f0f0f0;
  padding-top: 12px;
  display: flex;
  gap: 8px;
}

.action-btn {
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.action-btn.primary {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
  flex: 2;
}

.action-btn.primary:hover {
  background: #40a9ff;
}

.action-btn.share {
  background: #fff;
  color: #8c8c8c;
  border-color: #d9d9d9;
  min-width: 36px;
  padding: 6px 8px;
}

.action-btn.share:hover {
  color: #1890ff;
  border-color: #40a9ff;
  background: #f6ffed;
}

/* 卡片式布局 */
.tools-container.card {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

.tool-item.card-item {
  padding: 16px;
}

/* 列表式布局 */
.tools-container.list {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.tool-item.list-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-radius: 0;
  border-bottom: 1px solid #f0f0f0;
}

.tool-item.list-item .remove-btn {
  position: absolute;
  top: 0;
  right: 0;
  opacity: 0;
  width: 20px;
  height: 20px;
  border-radius: 0 0 0 8px;
}

.tool-item.list-item:hover .remove-btn {
  opacity: 1;
}

.tool-item.list-item .tool-header {
  margin-bottom: 0;
  margin-right: 16px;
}

.tool-item.list-item .tool-info {
  margin-bottom: 0;
  flex: 1;
}

.tool-item.list-item .tool-actions {
  border-top: none;
  padding-top: 0;
}

/* 网格式布局 */
.tools-container.grid {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}

.tool-item.grid-item {
  padding: 12px;
}

.tool-item.grid-item .tool-icon {
  font-size: 20px;
}

/* 详细列表布局 */
.tools-container.detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tool-item.detail-item {
  display: flex;
  padding: 16px;
  align-items: flex-start;
  gap: 16px;
  position: relative;
}

.tool-item.detail-item .tool-header {
  margin-bottom: 0;
  flex-direction: column;
  gap: 8px;
  position: static;
}

.tool-item.detail-item .remove-btn {
  position: absolute;
  opacity: 0;
  width: 20px;
  height: 20px;
  top: 0;
  right: 0;
  border-radius: 0 8px 0 8px;
}

.tool-item.detail-item:hover .remove-btn {
  opacity: 1;
}

.tool-item.detail-item .tool-icon {
  font-size: 32px;
}

.tool-item.detail-item .tool-info {
  margin-bottom: 0;
  flex: 1;
}

.tool-item.detail-item .tool-actions {
  border-top: none;
  padding-top: 0;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 48px 24px;
  color: #8c8c8c;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h4 {
  font-size: 16px;
  color: #262626;
  margin: 0 0 8px 0;
}

.empty-state p {
  margin: 0 0 24px 0;
  font-size: 14px;
}

/* 模态框 */
.tool-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 0;
}

.modal-content {
  background: #fff;
  border-radius: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: none;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 32px;
  border-bottom: 1px solid #e8e8e8;
  background: #fafafa;
  flex-shrink: 0;
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-icon {
  font-size: 28px;
}

.modal-title h3 {
  font-size: 20px;
  font-weight: 600;
  color: #262626;
  margin: 0;
}

.close-btn {
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  font-size: 18px;
  color: #8c8c8c;
  cursor: pointer;
  padding: 8px;
  line-height: 1;
  transition: all 0.3s;
  border-radius: 6px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #ff4d4f;
  color: #fff;
  border-color: #ff4d4f;
}

.modal-body {
  padding: 32px;
  overflow-y: auto;
  flex: 1;
  background: #fff;
}

/* 动画 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s;
}

.modal-enter-from, .modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }

  .toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
    padding: 16px;
  }

  .search-wrapper {
    width: 100%;
  }

  .main-content {
    padding: 16px;
  }

  .tools-container {
    grid-template-columns: 1fr !important;
    gap: 12px;
  }

  .tool-item.list-item,
  .tool-item.detail-item {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .tool-item.list-item .tool-actions,
  .tool-item.detail-item .tool-actions {
    margin-left: 0;
  }

  .modal-content {
    margin: 16px;
    height: calc(100vh - 32px);
  }
}
</style>