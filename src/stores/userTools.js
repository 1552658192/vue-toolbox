import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ToolStore } from '../tools/store.js'

export const useUserToolsStore = defineStore('userTools', () => {
  // 用户已安装的工具ID列表
  const installedToolIds = ref(JSON.parse(localStorage.getItem('installedTools') || '["calculator"]'))
  
  // 工具使用频率统计
  const toolUsageCount = ref(JSON.parse(localStorage.getItem('toolUsage') || '{}'))
  
  // 用户自定义分组
  const userGroups = ref(JSON.parse(localStorage.getItem('userGroups') || '{}'))
  
  // 获取用户已安装的工具详情
  const installedTools = computed(() => {
    return installedToolIds.value.map(id => {
      const tool = ToolStore.getToolById(id)
      return {
        ...tool,
        usageCount: toolUsageCount.value[id] || 0
      }
    }).filter(tool => tool.id) // 过滤掉不存在的工具
  })
  
  // 获取可安装的工具（未安装的）
  const availableTools = computed(() => {
    const allTools = ToolStore.getAllAvailableTools()
    return allTools.filter(tool => !installedToolIds.value.includes(tool.id))
  })
  
  // 安装工具
  const installTool = (toolId) => {
    if (!installedToolIds.value.includes(toolId)) {
      installedToolIds.value.push(toolId)
      saveToStorage()
      return true
    }
    return false
  }
  
  // 卸载工具
  const uninstallTool = (toolId) => {
    const index = installedToolIds.value.indexOf(toolId)
    if (index > -1) {
      installedToolIds.value.splice(index, 1)
      // 删除使用统计
      delete toolUsageCount.value[toolId]
      saveToStorage()
      return true
    }
    return false
  }
  
  // 记录工具使用
  const recordToolUsage = (toolId) => {
    if (!toolUsageCount.value[toolId]) {
      toolUsageCount.value[toolId] = 0
    }
    toolUsageCount.value[toolId]++
    localStorage.setItem('toolUsage', JSON.stringify(toolUsageCount.value))
  }
  
  // 检查工具是否已安装
  const isInstalled = (toolId) => {
    return installedToolIds.value.includes(toolId)
  }
  
  // 获取常用工具（按使用频率排序）
  const getFrequentlyUsedTools = (limit = 6) => {
    return installedTools.value
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, limit)
  }
  
  // 保存数据到本地存储
  const saveToStorage = () => {
    localStorage.setItem('installedTools', JSON.stringify(installedToolIds.value))
    localStorage.setItem('toolUsage', JSON.stringify(toolUsageCount.value))
    localStorage.setItem('userGroups', JSON.stringify(userGroups.value))
  }
  
  // 重置用户数据
  const resetUserData = () => {
    installedToolIds.value = ['calculator'] // 保留基础工具
    toolUsageCount.value = {}
    userGroups.value = {}
    saveToStorage()
  }
  
  return {
    // 状态
    installedToolIds,
    toolUsageCount,
    userGroups,
    
    // 计算属性
    installedTools,
    availableTools,
    
    // 方法
    installTool,
    uninstallTool,
    recordToolUsage,
    isInstalled,
    getFrequentlyUsedTools,
    saveToStorage,
    resetUserData
  }
})