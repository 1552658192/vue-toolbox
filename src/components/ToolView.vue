<template>
    <div class="tool-view">
      <div class="tool-header">
        <h2>{{ tool.name }}</h2>
        <div class="tool-meta">
          <span class="meta-item">{{ tool.icon }}</span>
          <span class="meta-item">{{ getCategoryName(tool.category) }}</span>
          <span class="meta-item">v{{ tool.version }}</span>
          <span class="meta-item">by {{ tool.author }}</span>
        </div>
      </div>
      
      <div class="tool-content">
        <component :is="getComponentName(tool.id)" />
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'ToolView',
    props: {
      tool: {
        type: Object,
        required: true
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
      },
      
      getComponentName(toolId) {
        // 将id转换为PascalCase组件名
        return toolId.split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join('')
      }
    }
  }
  </script>
  