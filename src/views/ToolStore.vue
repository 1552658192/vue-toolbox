<template>
  <div class="tool-store">
    <!-- 顶部导航 -->
    <div class="header">
      <div class="header-left">
        <button @click="$router.push('/')" class="back-btn">
          ← 返回工具台
        </button>
        <h1>🏪 工具商店</h1>
      </div>
      <div class="header-right">
        <span class="stats">{{ availableTools.length }} 个可用工具</span>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="filters-section">
      <div class="search-bar">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="🔍 搜索工具..."
          class="search-input"
        />
      </div>
      
      <div class="category-tabs">
        <button 
          v-for="category in categories" 
          :key="category.id"
          @click="selectedCategory = category.id"
          :class="['category-tab', { active: selectedCategory === category.id }]"
        >
          {{ category.icon }} {{ category.name }}
        </button>
      </div>
    </div>

    <!-- 精选工具 -->
    <section v-if="selectedCategory === 'all' && !searchQuery" class="featured-section">
      <h3>⭐ 精选工具</h3>
      <div class="tools-grid">
        <div 
          v-for="tool in featuredTools" 
          :key="tool.id"
          class="tool-card featured"
        >
          <div class="tool-header">
            <div class="tool-icon">{{ tool.icon }}</div>
            <div class="tool-badges">
              <span class="featured-badge">精选</span>
              <span v-if="tool.popular" class="popular-badge">热门</span>
            </div>
          </div>
          
          <div class="tool-info">
            <h4>{{ tool.name }}</h4>
            <p>{{ tool.description }}</p>
            
            <div class="tool-stats">
              <span class="rating">⭐ {{ tool.rating || '暂无评分' }}</span>
              <span class="downloads">📥 {{ formatDownloads(tool.downloadCount) }}</span>
              <span class="size">📦 {{ tool.size || '未知' }}</span>
            </div>
            
            <div class="tool-tags">
              <span v-for="tag in (tool.tags || []).slice(0, 3)" :key="tag" class="tag">
                {{ tag }}
              </span>
            </div>
          </div>
          
          <div class="tool-actions">
            <button 
              v-if="!isInstalled(tool.id)"
              @click="installTool(tool)"
              class="install-btn"
            >
              ➕ 安装
            </button>
            <button 
              v-else
              @click="$router.push('/')"
              class="installed-btn"
            >
              ✅ 已安装
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 所有工具列表 -->
    <section class="all-tools-section">
      <h3 v-if="selectedCategory === 'all' && !searchQuery">🔧 所有工具</h3>
      <h3 v-else-if="searchQuery">搜索结果</h3>
      <h3 v-else>{{ getCategoryName(selectedCategory) }}</h3>
      
      <div v-if="filteredTools.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h4>没有找到工具</h4>
        <p v-if="searchQuery">试试其他搜索关键词</p>
        <p v-else>该分类下暂时没有工具</p>
      </div>
      
      <div v-else class="tools-grid">
        <div 
          v-for="tool in filteredTools" 
          :key="tool.id"
          class="tool-card"
        >
          <div class="tool-header">
            <div class="tool-icon">{{ tool.icon }}</div>
            <div class="tool-badges" v-if="tool.popular">
              <span class="popular-badge">热门</span>
            </div>
          </div>
          
          <div class="tool-info">
            <h4>{{ tool.name }}</h4>
            <p>{{ tool.description }}</p>
            
            <div class="tool-stats">
              <span class="rating">⭐ {{ tool.rating || '暂无评分' }}</span>
              <span class="downloads">📥 {{ formatDownloads(tool.downloadCount) }}</span>
              <span class="category">🏷️ {{ getCategoryName(tool.category) }}</span>
            </div>
            
            <div class="tool-tags">
              <span v-for="tag in (tool.tags || []).slice(0, 4)" :key="tag" class="tag">
                {{ tag }}
              </span>
            </div>
          </div>
          
          <div class="tool-actions">
            <button 
              v-if="!isInstalled(tool.id)"
              @click="installTool(tool)"
              class="install-btn"
            >
              ➕ 安装
            </button>
            <button 
              v-else
              @click="$router.push('/')"
              class="installed-btn"
            >
              ✅ 已安装
            </button>
          </div>
        </div>
      </div>
    </section>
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
.tool-store {
  padding: 20px;
  min-height: 100vh;
  background: #f8fafc;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.back-btn {
  background: #f1f5f9;
  color: #475569;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.back-btn:hover {
  background: #e2e8f0;
}

.header h1 {
  margin: 0;
  color: #1e293b;
}

.stats {
  color: #64748b;
  font-weight: 500;
}

.filters-section {
  margin-bottom: 40px;
}

.search-bar {
  margin-bottom: 20px;
}

.search-input {
  width: 100%;
  padding: 16px 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 16px;
  background: white;
}

.search-input:focus {
  outline: none;
  border-color: var(--accent-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.category-tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.category-tab {
  background: white;
  border: 1px solid #e2e8f0;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.category-tab:hover {
  border-color: var(--accent-color);
}

.category-tab.active {
  background: var(--accent-color);
  color: white;
  border-color: var(--accent-color);
}

.featured-section, .all-tools-section {
  margin-bottom: 40px;
}

.featured-section h3, .all-tools-section h3 {
  color: #1e293b;
  margin-bottom: 20px;
  font-size: 20px;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.tool-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.2s;
  border: 2px solid transparent;
}

.tool-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.tool-card.featured {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-color: #f59e0b;
}

.tool-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.tool-icon {
  font-size: 40px;
}

.tool-badges {
  display: flex;
  gap: 5px;
  flex-direction: column;
  align-items: flex-end;
}

.featured-badge, .popular-badge {
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: bold;
  text-transform: uppercase;
}

.featured-badge {
  background: #f59e0b;
  color: white;
}

.popular-badge {
  background: #ef4444;
  color: white;
}

.tool-info h4 {
  margin: 0 0 8px 0;
  color: #1e293b;
  font-size: 18px;
}

.tool-info p {
  color: #64748b;
  margin: 0 0 15px 0;
  line-height: 1.5;
  font-size: 14px;
}

.tool-stats {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  font-size: 12px;
  color: #64748b;
  flex-wrap: wrap;
}

.tool-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tag {
  background: #f1f5f9;
  color: #475569;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
}

.tool-actions {
  display: flex;
  gap: 10px;
}

.install-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
  flex: 1;
}

.install-btn:hover {
  background: #059669;
}

.installed-btn {
  background: #64748b;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  flex: 1;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #64748b;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-state h4 {
  margin: 0 0 10px 0;
  color: #1e293b;
}

@media (max-width: 768px) {
  .tools-grid {
    grid-template-columns: 1fr;
  }
  
  .header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .header-left {
    flex-direction: column;
    gap: 10px;
  }
  
  .category-tabs {
    justify-content: center;
  }
}
</style>