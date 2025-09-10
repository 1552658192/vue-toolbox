<template>
  <div class="layout-selector">
    <div class="selector-header">
      <span class="selector-icon">🎨</span>
      <span class="selector-title">布局风格</span>
    </div>
    
    <div class="layout-options">
      <button
        v-for="layout in layouts"
        :key="layout.id"
        @click="selectLayout(layout.id)"
        :class="[
          'layout-option',
          { 
            active: currentLayout === layout.id,
            transitioning: isTransitioning
          }
        ]"
        :title="layout.description"
      >
        <div class="option-icon">{{ layout.icon }}</div>
        <div class="option-info">
          <div class="option-name">{{ layout.name }}</div>
          <div class="option-desc">{{ layout.description }}</div>
        </div>
        <div class="option-indicator">
          <div class="indicator-dot"></div>
        </div>
      </button>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useLayoutStore } from '../composables/useLayoutStore.js'

export default {
  name: 'LayoutSelector',
  setup() {
    const layoutStore = useLayoutStore()
    
    const layouts = computed(() => layoutStore.getAllLayouts())
    const currentLayout = computed(() => layoutStore.currentLayout.value)
    const isTransitioning = computed(() => layoutStore.isTransitioning.value)
    
    const selectLayout = (layoutId) => {
      layoutStore.setLayout(layoutId)
    }
    
    return {
      layouts,
      currentLayout,
      isTransitioning,
      selectLayout
    }
  }
}
</script>

<style scoped>
.layout-selector {
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  padding: 12px;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.16);
  min-width: 240px;
}

.selector-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  color: #262626;
  font-weight: 600;
}

.selector-icon {
  font-size: 16px;
}

.selector-title {
  font-size: 14px;
}

.layout-options {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.layout-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.layout-option:hover {
  background: #f5f5f5;
  border-color: #1890ff;
}

.layout-option.active {
  background: #e6f7ff;
  border-color: #1890ff;
}

.layout-option.active .option-indicator .indicator-dot {
  background: #1890ff;
}

.layout-option.transitioning {
  pointer-events: none;
  opacity: 0.7;
}

.option-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.option-info {
  flex: 1;
  min-width: 0;
}

.option-name {
  font-weight: 500;
  color: #262626;
  font-size: 13px;
  margin-bottom: 2px;
}

.option-desc {
  font-size: 11px;
  color: #8c8c8c;
  line-height: 1.3;
}

.option-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
}

.indicator-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d9d9d9;
  transition: all 0.2s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .layout-selector {
    padding: 10px;
    min-width: 200px;
  }
  
  .layout-options {
    gap: 2px;
  }
  
  .layout-option {
    padding: 6px 10px;
  }
  
  .option-name {
    font-size: 12px;
  }
  
  .option-desc {
    font-size: 10px;
  }
}
</style>