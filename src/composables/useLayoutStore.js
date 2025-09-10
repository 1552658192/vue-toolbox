import { ref, reactive, watch } from 'vue'

// 布局类型定义
const LAYOUT_TYPES = {
  CARD: 'card',        // 卡片式布局（默认）
  LIST: 'list',        // 列表式布局
  GRID: 'grid',        // 网格式布局
  DETAIL: 'detail'     // 详细列表布局
}

// 布局配置
const LAYOUT_CONFIGS = {
  [LAYOUT_TYPES.CARD]: {
    id: LAYOUT_TYPES.CARD,
    name: '卡片式布局',
    icon: '📄',
    description: '大卡片展示，信息详细',
    gridCols: 'repeat(auto-fill, minmax(320px, 1fr))',
    spacing: 'var(--spacing-xl)',
    cardPadding: 'var(--spacing-xl)',
    showDescription: true,
    showMeta: true
  },
  [LAYOUT_TYPES.LIST]: {
    id: LAYOUT_TYPES.LIST,
    name: '列表式布局',
    icon: '📋',
    description: '紧凑行布局，节省空间',
    gridCols: '1fr',
    spacing: 'var(--spacing-md)',
    cardPadding: 'var(--spacing-lg) var(--spacing-xl)',
    showDescription: false,
    showMeta: false
  },
  [LAYOUT_TYPES.GRID]: {
    id: LAYOUT_TYPES.GRID,
    name: '网格式布局',
    icon: '⚏',
    description: '小卡片网格，更紧凑',
    gridCols: 'repeat(auto-fill, minmax(240px, 1fr))',
    spacing: 'var(--spacing-lg)',
    cardPadding: 'var(--spacing-lg)',
    showDescription: true,
    showMeta: false
  },
  [LAYOUT_TYPES.DETAIL]: {
    id: LAYOUT_TYPES.DETAIL,
    name: '详细列表',
    icon: '📃',
    description: '带图标的详细列表',
    gridCols: '1fr',
    spacing: 'var(--spacing-lg)',
    cardPadding: 'var(--spacing-lg) var(--spacing-xl)',
    showDescription: true,
    showMeta: true
  }
}

// 全局状态
const state = reactive({
  currentLayout: LAYOUT_TYPES.CARD,
  isTransitioning: false
})

// 从localStorage加载布局配置
const loadLayoutFromStorage = () => {
  try {
    const saved = localStorage.getItem('tool-layout-preference')
    if (saved && Object.values(LAYOUT_TYPES).includes(saved)) {
      state.currentLayout = saved
    }
  } catch (error) {
    console.warn('Failed to load layout preference:', error)
  }
}

// 保存布局配置到localStorage
const saveLayoutToStorage = () => {
  try {
    localStorage.setItem('tool-layout-preference', state.currentLayout)
  } catch (error) {
    console.warn('Failed to save layout preference:', error)
  }
}

// Composable函数
export function useLayoutStore() {
  // 初始化时加载配置
  if (typeof window !== 'undefined') {
    loadLayoutFromStorage()
  }

  // 监听布局变化并保存
  watch(() => state.currentLayout, saveLayoutToStorage)

  // 设置布局
  const setLayout = async (layoutType) => {
    if (!Object.values(LAYOUT_TYPES).includes(layoutType)) {
      console.warn('Invalid layout type:', layoutType)
      return
    }

    if (state.currentLayout === layoutType) return

    state.isTransitioning = true
    
    // 添加过渡延迟
    setTimeout(() => {
      state.currentLayout = layoutType
      setTimeout(() => {
        state.isTransitioning = false
      }, 300)
    }, 150)
  }

  // 获取当前布局配置
  const getCurrentLayoutConfig = () => {
    return LAYOUT_CONFIGS[state.currentLayout]
  }

  // 获取所有布局选项
  const getAllLayouts = () => {
    return Object.values(LAYOUT_CONFIGS)
  }

  // 判断是否为指定布局
  const isLayout = (layoutType) => {
    return state.currentLayout === layoutType
  }

  // 切换到下一个布局
  const cycleLayout = () => {
    const layouts = Object.values(LAYOUT_TYPES)
    const currentIndex = layouts.indexOf(state.currentLayout)
    const nextIndex = (currentIndex + 1) % layouts.length
    setLayout(layouts[nextIndex])
  }

  return {
    // 状态
    currentLayout: ref(state.currentLayout),
    isTransitioning: ref(state.isTransitioning),
    
    // 常量
    LAYOUT_TYPES,
    LAYOUT_CONFIGS,
    
    // 方法
    setLayout,
    getCurrentLayoutConfig,
    getAllLayouts,
    isLayout,
    cycleLayout
  }
}

// 默认导出单例实例
const layoutStore = useLayoutStore()
export default layoutStore