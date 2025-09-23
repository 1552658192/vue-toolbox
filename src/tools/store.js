import { ToolRegistry } from './registry.js'

// 预定义的分类信息
const predefinedCategories = [
  {
    id: 'all',
    name: '全部工具',
    icon: '🔧',
    description: '查看所有可用工具'
  },
  {
    id: 'math',
    name: '数学工具', 
    icon: '📊',
    description: '计算器、统计分析等数学相关工具'
  },
  {
    id: 'finance',
    name: '财务工具',
    icon: '💰', 
    description: '银行分析、财务管理等金融工具'
  },
  {
    id: 'text',
    name: '文本工具',
    icon: '📝',
    description: '文本处理、格式转换等文档工具'
  },
  {
    id: 'conversion',
    name: '转换工具',
    icon: '🔄',
    description: '格式转换、单位换算等转换工具'
  },
  {
    id: 'dev',
    name: '开发工具',
    icon: '⚙️',
    description: '开发辅助、代码生成等开发工具'
  },
  {
    id: 'office',
    name: '办公工具',
    icon: '📊',
    description: 'Excel处理、文档管理等办公相关工具'
  }
]

// 工具商店管理类 - 使用自动注册系统
export class ToolStore {
  // 获取所有可用工具
  static getAllAvailableTools() {
    return ToolRegistry.getTools()
  }
  
  // 获取分类信息
  static getCategories() {
    const registeredCategories = ToolRegistry.getCategories()
    
    console.log('🏷️ 注册的分类:', registeredCategories, '类型:', typeof registeredCategories, '是否为数组:', Array.isArray(registeredCategories))
    
    // 合并预定义分类和注册的分类
    const allCategories = [...predefinedCategories]
    
    // 添加动态分类（不在预定义中的）
    if (Array.isArray(registeredCategories)) {
      registeredCategories.forEach(categoryId => {
        if (categoryId !== 'all' && !predefinedCategories.find(c => c.id === categoryId)) {
          allCategories.push({
            id: categoryId,
            name: categoryId,
            icon: '🔧',
            description: `${categoryId}相关工具`
          })
        }
      })
    }
    
    console.log('📋 最终分类列表:', allCategories)
    return allCategories
  }
  
  // 获取精选工具
  static getFeaturedTools() {
    return this.getAllAvailableTools().filter(tool => tool.featured === true)
  }
  
  // 获取热门工具  
  static getPopularTools() {
    return this.getAllAvailableTools().filter(tool => tool.popular === true)
  }
  
  // 根据分类获取工具
  static getToolsByCategory(categoryId) {
    return ToolRegistry.getToolsByCategory(categoryId)
  }
  
  // 搜索工具
  static searchTools(query) {
    return ToolRegistry.searchTools(query)
  }
  
  // 根据ID获取工具详情
  static getToolById(id) {
    return ToolRegistry.getToolById(id)
  }
}