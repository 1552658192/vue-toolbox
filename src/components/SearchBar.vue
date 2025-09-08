<template>
    <div class="controls">
      <div class="search-box">
        <input 
          :value="searchQuery" 
          @input="$emit('update:search-query', $event.target.value)"
          type="text" 
          placeholder="🔍 搜索工具..." 
        />
      </div>
      
      <div class="filter-box">
        <select 
          :value="selectedCategory" 
          @change="$emit('update:category', $event.target.value)"
        >
          <option value="all">所有分类</option>
          <option 
            v-for="category in categories.filter(c => c !== 'all')" 
            :key="category" 
            :value="category"
          >
            {{ getCategoryName(category) }}
          </option>
        </select>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'SearchBar',
    props: {
      searchQuery: String,
      selectedCategory: String,
      categories: {
        type: Array,
        default: () => []
      }
    },
    methods: {
      getCategoryName(category) {
        const categoryNames = {
          'math': '数学工具',
          'conversion': '转换工具',
          'time': '时间工具',
          'text': '文本工具',
          '未分类': '未分类'
        }
        return categoryNames[category] || category
      }
    }
  }
  </script>
  