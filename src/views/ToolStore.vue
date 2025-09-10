<template>
  <div class="tool-store">
    <!-- 后台管理系统风格的顶部导航栏 -->
    <div class="admin-header">
      <div class="header-content">
        <div class="header-left">
          <button @click="$router.push('/')" class="back-btn">
            <span>←</span>
            <span>返回工具台</span>
          </button>
          <div class="page-info">
            <h1 class="page-title">
              <span class="title-icon">🏪</span>
              工具商店
            </h1>
            <div class="breadcrumb">
              <span class="breadcrumb-item">首页</span>
              <span class="breadcrumb-separator">/</span>
              <span class="breadcrumb-item active">工具商店</span>
            </div>
          </div>
        </div>
        <div class="header-right">
          <div class="header-stats">
            <span class="stats-item">
              <span class="stats-label">可用工具</span>
              <span class="stats-value">{{ availableTools.length }}</span>
            </span>
          </div>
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
        
        <div class="category-filter">
          <select 
            v-model="selectedCategory" 
            class="category-select"
          >
            <option value="all">全部分类</option>
            <option 
              v-for="category in categories" 
              :key="category.id"
              :value="category.id"
            >
              {{ category.icon }} {{ category.name }}
            </option>
          </select>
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
      <!-- 精选工具区域 -->
      <div v-if="selectedCategory === 'all' && !searchQuery && featuredTools.length > 0" class="content-section">
        <div class="section-header">
          <h3 class="section-title">
            <span class="section-icon">⭐</span>
            精选工具
          </h3>
        </div>
        <div class="tools-container">
          <div 
            v-for="tool in featuredTools" 
            :key="tool.id"
            class="tool-item featured-item"
          >
            <div class="tool-header">
              <div class="tool-icon">{{ tool.icon }}</div>
              <div class="tool-badges">
                <span class="featured-badge">精选</span>
                <span v-if="tool.popular" class="popular-badge">热门</span>
              </div>
            </div>
            <div class="tool-info">
              <h4 class="tool-name">{{ tool.name }}</h4>
              <p class="tool-desc">{{ tool.description }}</p>
              <div class="tool-meta">
                <span class="rating-tag">⭐ {{ tool.rating || '暂无评分' }}</span>
                <span class="download-tag">📥 {{ formatDownloads(tool.downloadCount) }}</span>
              </div>
            </div>
            <div class="tool-actions">
              <button 
                v-if="!isInstalled(tool.id)"
                @click="installTool(tool)"
                class="action-btn primary"
              >
                安装
              </button>
              <button 
                v-else
                @click="$router.push('/')"
                class="action-btn installed"
              >
                已安装
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 所有工具区域 -->
      <div class="content-section">
        <div class="section-header">
          <h3 class="section-title">
            <span class="section-icon">🔧</span>
            <span v-if="selectedCategory === 'all' && !searchQuery">所有工具</span>
            <span v-else-if="searchQuery">搜索结果</span>
            <span v-else>{{ getCategoryName(selectedCategory) }}</span>
          </h3>
        </div>
        
        <div v-if="filteredTools.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <h4>未找到工具</h4>
          <p v-if="searchQuery">试试搜索其他关键词</p>
          <p v-else>该分类下暂时没有工具</p>
        </div>
        
        <div v-else class="tools-container">
          <div 
            v-for="tool in filteredTools" 
            :key="tool.id"
            class="tool-item"
          >
            <div class="tool-header">
              <div class="tool-icon">{{ tool.icon }}</div>
              <div class="tool-badges" v-if="tool.popular">
                <span class="popular-badge">热门</span>
              </div>
            </div>
            <div class="tool-info">
              <h4 class="tool-name">{{ tool.name }}</h4>
              <p class="tool-desc">{{ tool.description }}</p>
              <div class="tool-meta">
                <span class="category-tag">{{ getCategoryName(tool.category) }}</span>
                <span class="rating-tag">⭐ {{ tool.rating || '暂无评分' }}</span>
                <span class="download-tag">📥 {{ formatDownloads(tool.downloadCount) }}</span>
              </div>
            </div>
            <div class="tool-actions">
              <button 
                v-if="!isInstalled(tool.id)"
                @click="installTool(tool)"
                class="action-btn primary"
              >
                安装
              </button>
              <button 
                v-else
                @click="$router.push('/')"
                class="action-btn installed"
              >
                已安装
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useUserToolsStore } from '../stores/userTools.js'
import { ToolStore } from '../tools/store.js'

export default {
  name: 'ToolStore',
  setup() {
    const userToolsStore = useUserToolsStore()
    const searchQuery = ref('')
    const selectedCategory = ref('all')
    
    // 获取商店数据
    const allTools = computed(() => {
      const tools = ToolStore.getAllAvailableTools()
      console.log('🛍️ ToolStore 获取的工具:', tools)
      return tools
    })
    const categories = computed(() => {
      const cats = ToolStore.getCategories()
      console.log('📋 ToolStore 获取的分类:', cats, '类型:', typeof cats, '是否为数组:', Array.isArray(cats))
      return cats
    })
    const featuredTools = computed(() => {
      const featured = ToolStore.getFeaturedTools()
      console.log('⭐ 精选工具:', featured)
      return featured
    })
    
    // 可安装的工具（排除已安装的）
    const availableTools = computed(() => userToolsStore.availableTools)
    
    // 过滤工具
    const filteredTools = computed(() => {
      let tools = availableTools.value
      
      // 分类筛选
      if (selectedCategory.value !== 'all') {
        tools = tools.filter(tool => tool.category === selectedCategory.value)
      }
      
      // 搜索筛选
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        tools = tools.filter(tool =>
          tool.name.toLowerCase().includes(query) ||
          tool.description.toLowerCase().includes(query) ||
          tool.tags?.some(tag => tag.toLowerCase().includes(query))
        )
      }
      
      return tools
    })
    
    // 方法
    const isInstalled = (toolId) => {
      return userToolsStore.isInstalled(toolId)
    }
    
    const installTool = (tool) => {
      const success = userToolsStore.installTool(tool.id)
      if (success) {
        // 显示安装成功提示
        showNotification(`${tool.name} 安装成功！`, 'success')
      }
    }
    
    const getCategoryName = (categoryId) => {
      const categoriesArray = categories.value
      if (!Array.isArray(categoriesArray)) {
        console.warn('categories 不是数组:', categoriesArray)
        return categoryId
      }
      const category = categoriesArray.find(c => c.id === categoryId)
      return category ? category.name : categoryId
    }
    
    const formatDownloads = (count) => {
      if (!count && count !== 0) return '0'
      if (count >= 1000) {
        return (count / 1000).toFixed(1) + 'k'
      }
      return count.toString()
    }
    
    const showNotification = (message, type) => {
      // 简单的通知实现
      const notification = document.createElement('div')
      notification.textContent = message
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 2000;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      `
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.remove()
      }, 3000)
    }
    
    return {
      searchQuery,
      selectedCategory,
      allTools,
      categories,
      featuredTools,
      availableTools,
      filteredTools,
      isInstalled,
      installTool,
      getCategoryName,
      formatDownloads
    }
  }
}
</script>

<style scoped>
/* 后台管理系统基础样式 */
.tool-store {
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
  align-items: center;
  gap: 16px;
}

.back-btn {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.back-btn:hover {
  background: #e2e8f0;
  color: #334155;
}

.page-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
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
  gap: 16px;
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

.category-filter {
  display: flex;
  align-items: center;
}

.category-select {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 120px;
}

.category-select:focus {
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
  max-width: 1400px;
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
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  width: 100%;
}

/* DEBUG: 强制多列显示 */
@media (min-width: 900px) {
  .tools-container {
    grid-template-columns: repeat(3, minmax(280px, 1fr));
  }
}

@media (min-width: 1200px) {
  .tools-container {
    grid-template-columns: repeat(4, minmax(280px, 1fr));
  }
}

@media (min-width: 1500px) {
  .tools-container {
    grid-template-columns: repeat(5, minmax(280px, 1fr));
  }
}

/* 工具项样式 */
.tool-item {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0; /* 防止内容溢出 */
  width: 100%;
}

.tool-item:hover {
  border-color: #d6f3ff;
  box-shadow: 0 6px 24px rgba(24, 144, 255, 0.06);
  transform: translateY(-1px);
  background: rgba(248, 252, 255, 0.8);
}

.featured-item {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
}

.featured-item:hover {
  border-color: #f59e0b;
  box-shadow: 0 6px 24px rgba(245, 158, 11, 0.15);
  background: linear-gradient(135deg, #fde68a 0%, #fcd34d 100%);
}

.tool-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.tool-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.tool-badges {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
}

.featured-badge,
.popular-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.featured-badge {
  background: #f59e0b;
  color: #fff;
}

.popular-badge {
  background: #ef4444;
  color: #fff;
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
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.tool-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.category-tag,
.rating-tag,
.download-tag {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.category-tag {
  background: #e6f7ff;
  color: #1890ff;
}

.rating-tag {
  background: #fff7e6;
  color: #fa8c16;
}

.download-tag {
  background: #f6ffed;
  color: #52c41a;
}

.tool-actions {
  border-top: 1px solid #f0f0f0;
  padding-top: 12px;
}

.action-btn {
  width: 100%;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
  background: #fff;
}

.action-btn.primary {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.action-btn.primary:hover {
  background: #40a9ff;
}

.action-btn.installed {
  background: #52c41a;
  color: #fff;
  border-color: #52c41a;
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
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }

  .header-left {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
    padding: 16px;
  }

  .toolbar-left {
    flex-direction: column;
    gap: 12px;
  }

  .search-wrapper {
    width: 100%;
  }

  .main-content {
    padding: 16px;
  }

  .tools-container {
    grid-template-columns: 1fr;
  }
}
</style>