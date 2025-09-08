# 🤖 AI集成指南

## 快速集成模板

```javascript
// 新工具集成模板 - 直接复制使用
const newToolTemplate = `
<template>
  <div class="new-tool">
    <div class="tool-header">
      <h3>{{ toolConfig.name }}</h3>
    </div>
    
    <div class="tool-content">
      <!-- 你的工具内容 -->
      <p>这是一个新工具的实现</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NewTool',
  
  toolConfig: {
    id: 'new-tool-id',
    name: '新工具名称',
    description: '工具功能描述',
    category: 'utility',
    icon: '🔧',
    version: '1.0.0',
    author: '开发者名称',
    tags: ['标签1', '标签2']
  },

  setup() {
    // 工具逻辑
    return {}
  }
}
</script>

<style scoped>
.new-tool {
  padding: 20px;
}
</style>
`;

## 集成步骤记忆卡

### 1. 文件位置
- 路径: `src/tools/YourToolName.vue`
- 命名: PascalCase (如: `DataProcessor.vue`)

### 2. 必需配置
```javascript
toolConfig: {
  id: 'kebab-case-id',      // 必须: 唯一标识
  name: '显示名称',         // 必须: 用户可见名称
  description: '功能描述',  // 必须: 详细描述
  category: '分类',         // 必须: data/utility/conversion等
  icon: '🔧',              // 必须: 表情符号
  version: '1.0.0',        // 必须: 语义化版本
  author: '作者',          // 必须: 开发者信息
  tags: ['标签']           // 必须: 搜索关键词
}
