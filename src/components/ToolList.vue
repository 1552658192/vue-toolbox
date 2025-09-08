<template>
    <div class="tool-list">
      <div class="tool-stats">
        共 {{ tools.length }} 个工具
      </div>
      
      <div v-if="tools.length === 0" class="no-tools">
        <p>🚫 没有找到工具</p>
      </div>
  
      <div v-else>
        <div 
          v-for="tool in tools" 
          :key="tool.id"
          :class="['tool-item', { active: selectedTool === tool.id }]"
          @click="$emit('select-tool', tool.id)"
        >
          <span class="tool-icon">{{ tool.icon }}</span>
          <div class="tool-info">
            <div class="tool-name">{{ tool.name }}</div>
            <div class="tool-description">{{ tool.description }}</div>
            <div class="tool-meta">
              <span class="tool-category">{{ getCategoryName(tool.category) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'ToolList',
    props: {
      tools: {
        type: Array,
        default: () => []
      },
      selectedTool: {
        type: String,
        default: null
      }
    },
    methods: {
      getCategoryName(category) {
        const categories = {
          'math': '数学工具',
          'conversion': '转换工具',
          'time': '时间工具',
          'text': '文本工具'
        }
        return categories[category] || category
      }
    }
  }
  </script>
  