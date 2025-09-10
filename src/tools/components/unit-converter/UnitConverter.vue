<template>
  <div class="unit-converter">
    <div class="tool-header">
      <h2>单位转换器</h2>
      <p>支持长度、重量、面积、体积、温度、时间等多种单位转换</p>
    </div>

    <div class="tool-content">
      <!-- 转换类型选择 -->
      <div class="form-group">
        <label>转换类型</label>
        <div class="category-selector">
          <button 
            v-for="category in categories" 
            :key="category.id"
            @click="selectedCategory = category.id"
            class="category-btn"
            :class="{ active: selectedCategory === category.id }"
          >
            <span class="category-icon">{{ category.icon }}</span>
            <span class="category-name">{{ category.name }}</span>
          </button>
        </div>
      </div>

      <!-- 转换区域 -->
      <div class="converter-section">
        <div class="converter-grid">
          <!-- 输入区域 -->
          <div class="converter-panel">
            <div class="panel-header">
              <label>从</label>
              <select v-model="fromUnit" class="unit-select" @change="convertValue">
                <option v-for="unit in currentUnits" :key="unit.id" :value="unit.id">
                  {{ unit.name }} ({{ unit.symbol }})
                </option>
              </select>
            </div>
            <div class="input-container">
              <input 
                v-model="inputValue" 
                type="number" 
                step="any"
                placeholder="输入数值"
                class="value-input"
                @input="convertValue"
              >
              <span class="unit-symbol">{{ getUnitSymbol(fromUnit) }}</span>
            </div>
            <div class="quick-values">
              <button v-for="val in quickValues" :key="val" @click="setQuickValue(val)" class="quick-btn">
                {{ val }}
              </button>
            </div>
          </div>

          <!-- 转换箭头 -->
          <div class="converter-arrow">
            <button @click="swapUnits" class="swap-btn" title="交换单位">
              ⇄
            </button>
          </div>

          <!-- 输出区域 -->
          <div class="converter-panel">
            <div class="panel-header">
              <label>到</label>
              <select v-model="toUnit" class="unit-select" @change="convertValue">
                <option v-for="unit in currentUnits" :key="unit.id" :value="unit.id">
                  {{ unit.name }} ({{ unit.symbol }})
                </option>
              </select>
            </div>
            <div class="input-container">
              <input 
                :value="formatResult(result)" 
                readonly 
                class="value-input result-input"
                :title="result ? result.toString() : ''"
              >
              <span class="unit-symbol">{{ getUnitSymbol(toUnit) }}</span>
            </div>
            <div class="result-actions">
              <button @click="copyResult" class="action-btn" :disabled="!result">
                📋 复制结果
              </button>
              <button @click="addToHistory" class="action-btn" :disabled="!result">
                💾 保存
              </button>
            </div>
          </div>
        </div>

        <!-- 计算公式显示 -->
        <div v-if="result && inputValue" class="formula-section">
          <div class="formula-display">
            <span class="formula-text">
              {{ inputValue }} {{ getUnitSymbol(fromUnit) }} = {{ formatResult(result) }} {{ getUnitSymbol(toUnit) }}
            </span>
            <span v-if="conversionFactor" class="conversion-factor">
              (转换系数: {{ conversionFactor }})
            </span>
          </div>
        </div>
      </div>

      <!-- 常用转换表 -->
      <div class="reference-section">
        <h3>{{ getCurrentCategoryName() }} - 常用换算</h3>
        <div class="reference-table">
          <div class="reference-grid">
            <div v-for="ref in commonConversions" :key="ref.id" class="reference-item">
              <div class="ref-conversion">
                <span class="ref-from">1 {{ ref.from.symbol }}</span>
                <span class="ref-equal">=</span>
                <span class="ref-to">{{ ref.value }} {{ ref.to.symbol }}</span>
              </div>
              <div class="ref-description">
                {{ ref.from.name }} → {{ ref.to.name }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 转换历史 -->
      <div v-if="conversionHistory.length > 0" class="history-section">
        <div class="history-header">
          <h3>转换历史</h3>
          <button @click="clearHistory" class="clear-btn">
            🗑️ 清空历史
          </button>
        </div>
        <div class="history-list">
          <div 
            v-for="(item, index) in conversionHistory" 
            :key="index" 
            class="history-item"
            @click="useHistoryItem(item)"
          >
            <div class="history-conversion">
              <span class="history-input">{{ item.input }} {{ item.fromSymbol }}</span>
              <span class="history-arrow">→</span>
              <span class="history-result">{{ formatResult(item.result) }} {{ item.toSymbol }}</span>
            </div>
            <div class="history-meta">
              <span class="history-category">{{ item.categoryName }}</span>
              <span class="history-time">{{ formatTime(item.timestamp) }}</span>
              <button @click.stop="removeHistoryItem(index)" class="remove-btn">×</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="help-section">
        <h3>使用说明</h3>
        <div class="help-content">
          <div class="help-grid">
            <div class="help-item">
              <h4>支持的转换类型:</h4>
              <ul>
                <li><strong>长度:</strong> 米、厘米、英寸、英尺、码等</li>
                <li><strong>重量:</strong> 千克、克、磅、盎司等</li>
                <li><strong>面积:</strong> 平方米、平方厘米、英亩等</li>
                <li><strong>体积:</strong> 升、毫升、加仑、立方米等</li>
                <li><strong>温度:</strong> 摄氏度、华氏度、开尔文等</li>
                <li><strong>时间:</strong> 秒、分钟、小时、天等</li>
              </ul>
            </div>
            <div class="help-item">
              <h4>使用技巧:</h4>
              <ul>
                <li>支持小数输入，精度自动调整</li>
                <li>点击快捷数值快速填入常用值</li>
                <li>使用交换按钮快速调换单位</li>
                <li>转换历史可以快速重用之前的转换</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'UnitConverter',
  setup() {
    const selectedCategory = ref('length')
    const fromUnit = ref('meter')
    const toUnit = ref('centimeter')
    const inputValue = ref('')
    const result = ref(null)
    const conversionFactor = ref('')
    const conversionHistory = ref([])

    // 分类定义
    const categories = [
      { id: 'length', name: '长度', icon: '📏' },
      { id: 'weight', name: '重量', icon: '⚖️' },
      { id: 'area', name: '面积', icon: '📐' },
      { id: 'volume', name: '体积', icon: '🧊' },
      { id: 'temperature', name: '温度', icon: '🌡️' },
      { id: 'time', name: '时间', icon: '⏰' }
    ]

    // 单位定义
    const units = {
      length: [
        { id: 'meter', name: '米', symbol: 'm', factor: 1 },
        { id: 'centimeter', name: '厘米', symbol: 'cm', factor: 0.01 },
        { id: 'millimeter', name: '毫米', symbol: 'mm', factor: 0.001 },
        { id: 'kilometer', name: '千米', symbol: 'km', factor: 1000 },
        { id: 'inch', name: '英寸', symbol: 'in', factor: 0.0254 },
        { id: 'foot', name: '英尺', symbol: 'ft', factor: 0.3048 },
        { id: 'yard', name: '码', symbol: 'yd', factor: 0.9144 },
        { id: 'mile', name: '英里', symbol: 'mi', factor: 1609.344 }
      ],
      weight: [
        { id: 'kilogram', name: '千克', symbol: 'kg', factor: 1 },
        { id: 'gram', name: '克', symbol: 'g', factor: 0.001 },
        { id: 'pound', name: '磅', symbol: 'lb', factor: 0.453592 },
        { id: 'ounce', name: '盎司', symbol: 'oz', factor: 0.0283495 },
        { id: 'ton', name: '吨', symbol: 't', factor: 1000 },
        { id: 'stone', name: '英石', symbol: 'st', factor: 6.35029 }
      ],
      area: [
        { id: 'square_meter', name: '平方米', symbol: 'm²', factor: 1 },
        { id: 'square_centimeter', name: '平方厘米', symbol: 'cm²', factor: 0.0001 },
        { id: 'square_kilometer', name: '平方千米', symbol: 'km²', factor: 1000000 },
        { id: 'square_inch', name: '平方英寸', symbol: 'in²', factor: 0.00064516 },
        { id: 'square_foot', name: '平方英尺', symbol: 'ft²', factor: 0.092903 },
        { id: 'acre', name: '英亩', symbol: 'ac', factor: 4046.86 },
        { id: 'hectare', name: '公顷', symbol: 'ha', factor: 10000 }
      ],
      volume: [
        { id: 'liter', name: '升', symbol: 'L', factor: 1 },
        { id: 'milliliter', name: '毫升', symbol: 'mL', factor: 0.001 },
        { id: 'cubic_meter', name: '立方米', symbol: 'm³', factor: 1000 },
        { id: 'gallon', name: '加仑', symbol: 'gal', factor: 3.78541 },
        { id: 'quart', name: '夸脱', symbol: 'qt', factor: 0.946353 },
        { id: 'pint', name: '品脱', symbol: 'pt', factor: 0.473176 },
        { id: 'cup', name: '杯', symbol: 'cup', factor: 0.236588 }
      ],
      temperature: [
        { id: 'celsius', name: '摄氏度', symbol: '°C', factor: 1 },
        { id: 'fahrenheit', name: '华氏度', symbol: '°F', factor: 1 },
        { id: 'kelvin', name: '开尔文', symbol: 'K', factor: 1 }
      ],
      time: [
        { id: 'second', name: '秒', symbol: 's', factor: 1 },
        { id: 'minute', name: '分钟', symbol: 'min', factor: 60 },
        { id: 'hour', name: '小时', symbol: 'h', factor: 3600 },
        { id: 'day', name: '天', symbol: 'd', factor: 86400 },
        { id: 'week', name: '周', symbol: 'wk', factor: 604800 },
        { id: 'month', name: '月', symbol: 'mo', factor: 2629800 },
        { id: 'year', name: '年', symbol: 'yr', factor: 31557600 }
      ]
    }

    // 当前单位列表
    const currentUnits = computed(() => units[selectedCategory.value] || [])

    // 快捷数值
    const quickValues = computed(() => {
      switch (selectedCategory.value) {
        case 'length':
          return [1, 10, 100, 1000]
        case 'weight':
          return [1, 0.5, 2, 5]
        case 'area':
          return [1, 10, 100, 1000]
        case 'volume':
          return [1, 0.5, 2, 5]
        case 'temperature':
          return [0, 25, 100, 37]
        case 'time':
          return [1, 60, 3600, 86400]
        default:
          return [1, 10, 100, 1000]
      }
    })

    // 常用转换参考
    const commonConversions = computed(() => {
      const conversions = {
        length: [
          { id: 1, from: { name: '米', symbol: 'm' }, to: { name: '厘米', symbol: 'cm' }, value: 100 },
          { id: 2, from: { name: '千米', symbol: 'km' }, to: { name: '米', symbol: 'm' }, value: 1000 },
          { id: 3, from: { name: '英寸', symbol: 'in' }, to: { name: '厘米', symbol: 'cm' }, value: 2.54 },
          { id: 4, from: { name: '英尺', symbol: 'ft' }, to: { name: '米', symbol: 'm' }, value: 0.3048 }
        ],
        weight: [
          { id: 1, from: { name: '千克', symbol: 'kg' }, to: { name: '克', symbol: 'g' }, value: 1000 },
          { id: 2, from: { name: '磅', symbol: 'lb' }, to: { name: '千克', symbol: 'kg' }, value: 0.454 },
          { id: 3, from: { name: '吨', symbol: 't' }, to: { name: '千克', symbol: 'kg' }, value: 1000 },
          { id: 4, from: { name: '盎司', symbol: 'oz' }, to: { name: '克', symbol: 'g' }, value: 28.35 }
        ],
        area: [
          { id: 1, from: { name: '平方米', symbol: 'm²' }, to: { name: '平方厘米', symbol: 'cm²' }, value: 10000 },
          { id: 2, from: { name: '平方千米', symbol: 'km²' }, to: { name: '公顷', symbol: 'ha' }, value: 100 },
          { id: 3, from: { name: '英亩', symbol: 'ac' }, to: { name: '平方米', symbol: 'm²' }, value: 4047 },
          { id: 4, from: { name: '平方英尺', symbol: 'ft²' }, to: { name: '平方米', symbol: 'm²' }, value: 0.0929 }
        ],
        volume: [
          { id: 1, from: { name: '升', symbol: 'L' }, to: { name: '毫升', symbol: 'mL' }, value: 1000 },
          { id: 2, from: { name: '立方米', symbol: 'm³' }, to: { name: '升', symbol: 'L' }, value: 1000 },
          { id: 3, from: { name: '加仑', symbol: 'gal' }, to: { name: '升', symbol: 'L' }, value: 3.785 },
          { id: 4, from: { name: '杯', symbol: 'cup' }, to: { name: '毫升', symbol: 'mL' }, value: 237 }
        ],
        temperature: [
          { id: 1, from: { name: '摄氏度', symbol: '°C' }, to: { name: '华氏度', symbol: '°F' }, value: '(°C × 9/5) + 32' },
          { id: 2, from: { name: '华氏度', symbol: '°F' }, to: { name: '摄氏度', symbol: '°C' }, value: '(°F - 32) × 5/9' },
          { id: 3, from: { name: '摄氏度', symbol: '°C' }, to: { name: '开尔文', symbol: 'K' }, value: '°C + 273.15' },
          { id: 4, from: { name: '开尔文', symbol: 'K' }, to: { name: '摄氏度', symbol: '°C' }, value: 'K - 273.15' }
        ],
        time: [
          { id: 1, from: { name: '分钟', symbol: 'min' }, to: { name: '秒', symbol: 's' }, value: 60 },
          { id: 2, from: { name: '小时', symbol: 'h' }, to: { name: '分钟', symbol: 'min' }, value: 60 },
          { id: 3, from: { name: '天', symbol: 'd' }, to: { name: '小时', symbol: 'h' }, value: 24 },
          { id: 4, from: { name: '年', symbol: 'yr' }, to: { name: '天', symbol: 'd' }, value: 365.25 }
        ]
      }
      return conversions[selectedCategory.value] || []
    })

    // 从localStorage加载历史记录
    onMounted(() => {
      const saved = localStorage.getItem('unit-converter-history')
      if (saved) {
        try {
          conversionHistory.value = JSON.parse(saved)
        } catch (e) {
          console.error('Failed to load history:', e)
        }
      }
      
      // 设置默认单位
      updateDefaultUnits()
    })

    // 更新默认单位
    const updateDefaultUnits = () => {
      const units = currentUnits.value
      if (units.length > 0) {
        fromUnit.value = units[0].id
        toUnit.value = units.length > 1 ? units[1].id : units[0].id
        convertValue()
      }
    }

    // 监听分类变化
    const watchCategory = () => {
      updateDefaultUnits()
    }

    // 获取单位符号
    const getUnitSymbol = (unitId) => {
      const unit = currentUnits.value.find(u => u.id === unitId)
      return unit ? unit.symbol : ''
    }

    // 获取当前分类名称
    const getCurrentCategoryName = () => {
      const category = categories.find(c => c.id === selectedCategory.value)
      return category ? category.name : ''
    }

    // 温度转换
    const convertTemperature = (value, from, to) => {
      if (from === to) return value
      
      let celsius = value
      
      // 转换为摄氏度
      if (from === 'fahrenheit') {
        celsius = (value - 32) * 5/9
      } else if (from === 'kelvin') {
        celsius = value - 273.15
      }
      
      // 从摄氏度转换到目标单位
      if (to === 'fahrenheit') {
        return celsius * 9/5 + 32
      } else if (to === 'kelvin') {
        return celsius + 273.15
      }
      
      return celsius
    }

    // 转换数值
    const convertValue = () => {
      const value = parseFloat(inputValue.value)
      if (isNaN(value)) {
        result.value = null
        conversionFactor.value = ''
        return
      }

      const fromUnitData = currentUnits.value.find(u => u.id === fromUnit.value)
      const toUnitData = currentUnits.value.find(u => u.id === toUnit.value)

      if (!fromUnitData || !toUnitData) {
        result.value = null
        conversionFactor.value = ''
        return
      }

      if (selectedCategory.value === 'temperature') {
        result.value = convertTemperature(value, fromUnit.value, toUnit.value)
        conversionFactor.value = ''
      } else {
        const factor = fromUnitData.factor / toUnitData.factor
        result.value = value * factor
        conversionFactor.value = factor.toString()
      }
    }

    // 格式化结果
    const formatResult = (val) => {
      if (val === null || val === undefined) return ''
      
      const num = parseFloat(val)
      if (isNaN(num)) return ''
      
      // 根据数值大小决定精度
      if (Math.abs(num) >= 1000000) {
        return num.toExponential(6)
      } else if (Math.abs(num) >= 1000) {
        return num.toLocaleString(undefined, { maximumFractionDigits: 2 })
      } else if (Math.abs(num) >= 1) {
        return num.toFixed(4).replace(/\.?0+$/, '')
      } else if (Math.abs(num) >= 0.001) {
        return num.toFixed(6).replace(/\.?0+$/, '')
      } else {
        return num.toExponential(6)
      }
    }

    // 设置快捷数值
    const setQuickValue = (value) => {
      inputValue.value = value.toString()
      convertValue()
    }

    // 交换单位
    const swapUnits = () => {
      const temp = fromUnit.value
      fromUnit.value = toUnit.value
      toUnit.value = temp
      convertValue()
    }

    // 复制结果
    const copyResult = () => {
      if (result.value === null) return
      
      const text = `${inputValue.value} ${getUnitSymbol(fromUnit.value)} = ${formatResult(result.value)} ${getUnitSymbol(toUnit.value)}`
      
      navigator.clipboard.writeText(text).then(() => {
        showNotification('转换结果已复制到剪贴板！', 'success')
      }).catch(() => {
        const textArea = document.createElement('textarea')
        textArea.value = text
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('转换结果已复制到剪贴板！', 'success')
      })
    }

    // 保存历史记录
    const saveHistory = () => {
      localStorage.setItem('unit-converter-history', JSON.stringify(conversionHistory.value))
    }

    // 添加到历史
    const addToHistory = () => {
      if (result.value === null || !inputValue.value) return
      
      const historyItem = {
        input: inputValue.value,
        result: result.value,
        fromUnit: fromUnit.value,
        toUnit: toUnit.value,
        fromSymbol: getUnitSymbol(fromUnit.value),
        toSymbol: getUnitSymbol(toUnit.value),
        category: selectedCategory.value,
        categoryName: getCurrentCategoryName(),
        timestamp: Date.now()
      }
      
      // 避免重复记录
      const isDuplicate = conversionHistory.value.some(item => 
        item.input === historyItem.input &&
        item.fromUnit === historyItem.fromUnit &&
        item.toUnit === historyItem.toUnit
      )
      
      if (!isDuplicate) {
        conversionHistory.value.unshift(historyItem)
        
        // 限制历史记录数量
        if (conversionHistory.value.length > 50) {
          conversionHistory.value = conversionHistory.value.slice(0, 50)
        }
        
        saveHistory()
        showNotification('已保存到历史记录', 'success')
      }
    }

    // 使用历史记录项
    const useHistoryItem = (item) => {
      selectedCategory.value = item.category
      setTimeout(() => {
        fromUnit.value = item.fromUnit
        toUnit.value = item.toUnit
        inputValue.value = item.input
        convertValue()
      }, 100)
    }

    // 删除历史记录项
    const removeHistoryItem = (index) => {
      conversionHistory.value.splice(index, 1)
      saveHistory()
    }

    // 清空历史记录
    const clearHistory = () => {
      conversionHistory.value = []
      saveHistory()
      showNotification('历史记录已清空', 'info')
    }

    // 格式化时间
    const formatTime = (timestamp) => {
      return new Date(timestamp).toLocaleString()
    }

    // 通知函数
    const showNotification = (message, type = 'info') => {
      const notification = document.createElement('div')
      notification.textContent = message
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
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

    // 监听分类变化
    const handleCategoryChange = () => {
      watchCategory()
    }

    return {
      categories,
      selectedCategory,
      currentUnits,
      fromUnit,
      toUnit,
      inputValue,
      result,
      conversionFactor,
      conversionHistory,
      quickValues,
      commonConversions,
      convertValue,
      formatResult,
      setQuickValue,
      swapUnits,
      copyResult,
      addToHistory,
      useHistoryItem,
      removeHistoryItem,
      clearHistory,
      formatTime,
      getUnitSymbol,
      getCurrentCategoryName
    }
  },
  
  watch: {
    selectedCategory: {
      handler() {
        this.updateDefaultUnits()
      }
    }
  },
  
  methods: {
    updateDefaultUnits() {
      const units = this.currentUnits
      if (units.length > 0) {
        this.fromUnit = units[0].id
        this.toUnit = units.length > 1 ? units[1].id : units[0].id
        this.inputValue = ''
        this.result = null
        this.conversionFactor = ''
      }
    }
  }
}
</script>

<style scoped>
.unit-converter {
  max-width: 1000px;
  margin: 0 auto;
  padding: 24px;
}

.tool-header {
  text-align: center;
  margin-bottom: 32px;
}

.tool-header h2 {
  color: #1f2937;
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
}

.tool-header p {
  color: #6b7280;
  margin: 0;
  font-size: 16px;
}

.tool-content {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 12px;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.category-selector {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.category-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}

.category-btn:hover {
  background: #e5e7eb;
}

.category-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.category-icon {
  font-size: 24px;
}

.category-name {
  font-size: 14px;
  font-weight: 500;
}

.converter-section {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
}

.converter-grid {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 20px;
  align-items: start;
}

.converter-panel {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e2e8f0;
}

.panel-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.panel-header label {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  margin: 0;
}

.unit-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  width: 100%;
}

.input-container {
  position: relative;
  margin-bottom: 16px;
}

.value-input {
  width: 100%;
  padding: 12px 60px 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 500;
  text-align: center;
}

.value-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.result-input {
  background: #f9fafb;
  color: #059669;
  font-weight: 600;
}

.unit-symbol {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-weight: 600;
  color: #6b7280;
  font-size: 14px;
}

.quick-values {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.quick-btn {
  background: #e5e7eb;
  color: #374151;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.quick-btn:hover {
  background: #d1d5db;
}

.result-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.action-btn {
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s;
}

.action-btn:hover:not(:disabled) {
  background: #374151;
}

.action-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.converter-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
}

.swap-btn {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  font-size: 18px;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.swap-btn:hover {
  background: #2563eb;
}

.formula-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.formula-display {
  text-align: center;
  background: #f3f4f6;
  padding: 12px 16px;
  border-radius: 6px;
}

.formula-text {
  font-family: monospace;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.conversion-factor {
  display: block;
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.reference-section {
  margin-bottom: 32px;
}

.reference-section h3 {
  margin: 0 0 16px 0;
  color: #374151;
  font-size: 18px;
  font-weight: 600;
}

.reference-table {
  background: #f8fafc;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e2e8f0;
}

.reference-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.reference-item {
  background: #fff;
  border-radius: 6px;
  padding: 12px;
  border: 1px solid #e5e7eb;
}

.ref-conversion {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.ref-from {
  font-weight: 600;
  color: #374151;
}

.ref-equal {
  color: #6b7280;
}

.ref-to {
  font-weight: 600;
  color: #059669;
}

.ref-description {
  font-size: 12px;
  color: #6b7280;
}

.history-section {
  margin-bottom: 32px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.history-header h3 {
  margin: 0;
  color: #374151;
  font-size: 18px;
  font-weight: 600;
}

.clear-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.clear-btn:hover {
  background: #dc2626;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.history-item:hover {
  background: #e5e7eb;
  border-color: #3b82f6;
}

.history-conversion {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: monospace;
  font-size: 14px;
}

.history-input {
  font-weight: 600;
  color: #374151;
}

.history-arrow {
  color: #6b7280;
}

.history-result {
  font-weight: 600;
  color: #059669;
}

.history-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #6b7280;
}

.history-category {
  background: #e0e7ff;
  color: #3730a3;
  padding: 2px 6px;
  border-radius: 3px;
}

.remove-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.remove-btn:hover {
  background: #dc2626;
}

.help-section {
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.help-section h3 {
  color: #374151;
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
}

.help-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.help-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.help-item h4 {
  color: #374151;
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.help-item ul {
  margin: 0;
  padding-left: 20px;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.6;
}

.help-item li {
  margin-bottom: 4px;
}

@media (max-width: 768px) {
  .category-selector {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .converter-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .converter-arrow {
    height: auto;
  }
  
  .swap-btn {
    transform: rotate(90deg);
  }
  
  .reference-grid {
    grid-template-columns: 1fr;
  }
  
  .help-grid {
    grid-template-columns: 1fr;
  }
  
  .history-item {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .history-meta {
    justify-content: space-between;
  }
}
</style>