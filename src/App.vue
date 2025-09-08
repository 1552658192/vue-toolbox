<template>
    <div class="container">
      <header class="header">
        <h1>🔧 Vue工具箱集合</h1>
        <SearchBar 
          :search-query="searchQuery"
          :selected-category="selectedCategory"
          :categories="categories"
          @update:search-query="updateSearch"
          @update:category="updateCategory"
        />
      </header>
      
      <main class="main-content">
        <aside class="sidebar">
          <ToolList 
            :tools="filteredTools"
            :selected-tool="selectedTool"
            @select-tool="selectTool"
          />
        </aside>
        
        <section class="tool-container">
          <ToolView 
            :tool="currentTool"
            v-if="currentTool"
          />
          <div v-else class="welcome-message">
            <div class="welcome-icon">🎯</div>
            <h3>欢迎使用Vue工具箱</h3>
            <p>选择左侧的工具开始使用</p>
          </div>
        </section>
      </main>
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted } from 'vue'
  import { ToolRegistry } from './tools/index.js'
  import SearchBar from './components/SearchBar.vue'
  import ToolList from './components/ToolList.vue'
  import ToolView from './components/ToolView.vue'
  
  export default {
    name: 'App',
    components: {
      SearchBar,
      ToolList,
      ToolView
    },
    setup() {
      const tools = ref([])
      const categories = ref([])
      const searchQuery = ref('')
      const selectedCategory = ref('all')
      const selectedTool = ref(null)
  
      // 初始化
      onMounted(() => {
        tools.value = ToolRegistry.getTools()
        categories.value = ToolRegistry.getCategories()
        
        console.log('可用工具:', tools.value)
        console.log('可用分类:', categories.value)
      })
  
      // 计算属性
      const filteredTools = computed(() => {
        if (searchQuery.value) {
          return ToolRegistry.searchTools(searchQuery.value)
        }
        return ToolRegistry.getToolsByCategory(selectedCategory.value)
      })
  
      const currentTool = computed(() => {
        return selectedTool.value ? 
          ToolRegistry.getToolById(selectedTool.value) : 
          null
      })
  
      // 事件处理
      const updateSearch = (query) => {
        searchQuery.value = query
      }
  
      const updateCategory = (category) => {
        selectedCategory.value = category
        selectedTool.value = null // 切换分类时清空选中
      }
  
      const selectTool = (toolId) => {
        selectedTool.value = toolId
      }
  
      // 开发时重载工具（可选）
      const reloadTools = async () => {
        if (import.meta.hot) {
          ToolRegistry.clear()
          await import.meta.hot.invalidate()
        }
      }
  
      return {
        tools,
        categories,
        searchQuery,
        selectedCategory,
        selectedTool,
        filteredTools,
        currentTool,
        updateSearch,
        updateCategory,
        selectTool,
        reloadTools
      }
    }
  }
  </script>
  