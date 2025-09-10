<template>
  <div class="uuid-generator">
    <div class="tool-header">
      <h2>UUID生成器</h2>
      <p>生成各种版本的UUID（通用唯一标识符）</p>
    </div>

    <div class="tool-content">
      <!-- UUID版本选择 -->
      <div class="form-group">
        <label>UUID版本</label>
        <div class="version-selector">
          <label v-for="version in uuidVersions" :key="version.value" class="version-item">
            <input v-model="selectedVersion" :value="version.value" type="radio">
            <div class="version-info">
              <span class="version-name">{{ version.name }}</span>
              <span class="version-desc">{{ version.description }}</span>
            </div>
          </label>
        </div>
      </div>

      <!-- 生成数量 -->
      <div class="form-group">
        <label>生成数量</label>
        <div class="quantity-controls">
          <div class="quantity-slider">
            <input 
              v-model="quantity" 
              type="range" 
              min="1" 
              max="100" 
              step="1"
              class="slider"
            >
            <span class="quantity-value">{{ quantity }}</span>
          </div>
          <div class="quantity-presets">
            <button @click="quantity = 1" class="preset-btn" :class="{ active: quantity === 1 }">1</button>
            <button @click="quantity = 5" class="preset-btn" :class="{ active: quantity === 5 }">5</button>
            <button @click="quantity = 10" class="preset-btn" :class="{ active: quantity === 10 }">10</button>
            <button @click="quantity = 50" class="preset-btn" :class="{ active: quantity === 50 }">50</button>
          </div>
        </div>
      </div>

      <!-- 输出格式 -->
      <div class="form-group">
        <label>输出格式</label>
        <div class="format-selector">
          <label class="format-item">
            <input v-model="outputFormat" value="standard" type="radio">
            <span>标准格式</span>
            <span class="format-example">8-4-4-4-12</span>
          </label>
          <label class="format-item">
            <input v-model="outputFormat" value="compact" type="radio">
            <span>紧凑格式</span>
            <span class="format-example">32位连续</span>
          </label>
          <label class="format-item">
            <input v-model="outputFormat" value="braces" type="radio">
            <span>大括号格式</span>
            <span class="format-example">{8-4-4-4-12}</span>
          </label>
          <label class="format-item">
            <input v-model="outputFormat" value="uppercase" type="radio">
            <span>大写格式</span>
            <span class="format-example">8-4-4-4-12 (大写)</span>
          </label>
        </div>
      </div>

      <!-- 生成按钮 -->
      <div class="form-group">
        <button @click="generateUUIDs" class="generate-btn">
          <span class="btn-icon">🎲</span>
          生成UUID
        </button>
      </div>

      <!-- 生成结果 -->
      <div v-if="generatedUUIDs.length > 0" class="results-section">
        <div class="results-header">
          <div class="results-info">
            <label>生成的UUID</label>
            <span class="results-count">共 {{ generatedUUIDs.length }} 个</span>
          </div>
          <div class="results-actions">
            <button @click="copyAllUUIDs" class="action-btn">
              📋 复制全部
            </button>
            <button @click="exportUUIDs" class="action-btn">
              📄 导出文件
            </button>
            <button @click="clearResults" class="action-btn clear-btn">
              🗑️ 清空
            </button>
          </div>
        </div>

        <div class="uuid-results">
          <div v-for="(uuid, index) in generatedUUIDs" :key="index" class="uuid-item">
            <div class="uuid-info">
              <span class="uuid-index">{{ index + 1 }}</span>
            </div>
            <div class="uuid-value-container">
              <input 
                :value="uuid" 
                readonly 
                class="uuid-value"
                :title="uuid"
              >
              <button @click="copyUUID(uuid)" class="copy-btn">
                📋
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- UUID验证工具 -->
      <div class="validation-section">
        <h3>UUID验证</h3>
        <p>验证UUID的格式是否正确并获取版本信息</p>
        <div class="validation-input">
          <input 
            v-model="validationInput" 
            type="text" 
            placeholder="粘贴要验证的UUID..."
            class="validation-field"
            @input="validateUUID"
          >
          <button @click="clearValidation" class="clear-validation-btn" :disabled="!validationInput">
            清空
          </button>
        </div>
        
        <div v-if="validationResult" class="validation-result" :class="validationResult.type">
          <div class="result-icon">
            {{ validationResult.type === 'valid' ? '✅' : '❌' }}
          </div>
          <div class="result-text">
            <p><strong>{{ validationResult.message }}</strong></p>
            <div v-if="validationResult.details" class="result-details">
              <p><strong>版本:</strong> {{ validationResult.details.version }}</p>
              <p><strong>变体:</strong> {{ validationResult.details.variant }}</p>
              <p v-if="validationResult.details.timestamp"><strong>时间戳:</strong> {{ validationResult.details.timestamp }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="help-section">
        <h3>UUID版本说明</h3>
        <div class="help-content">
          <div class="version-explanations">
            <div class="version-explain">
              <h4>版本1 (时间+MAC)</h4>
              <p>基于时间戳和MAC地址生成，包含时间信息，但可能暴露MAC地址</p>
            </div>
            <div class="version-explain">
              <h4>版本4 (随机)</h4>
              <p>完全随机生成，是最常用的版本，安全性高，推荐使用</p>
            </div>
            <div class="version-explain">
              <h4>Nil UUID</h4>
              <p>特殊的UUID，所有位都为0，用于表示空值或无效值</p>
            </div>
          </div>
          
          <div class="usage-tips">
            <h4>使用场景</h4>
            <ul>
              <li>数据库主键</li>
              <li>分布式系统标识符</li>
              <li>文件或资源唯一标识</li>
              <li>API请求追踪ID</li>
              <li>临时令牌生成</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue'

export default {
  name: 'UUIDGenerator',
  setup() {
    const selectedVersion = ref('v4')
    const quantity = ref(5)
    const outputFormat = ref('standard')
    const generatedUUIDs = ref([])
    const validationInput = ref('')
    const validationResult = ref(null)

    const uuidVersions = [
      {
        value: 'v1',
        name: 'Version 1',
        description: '基于时间戳和MAC地址'
      },
      {
        value: 'v4',
        name: 'Version 4',
        description: '随机生成（推荐）'
      },
      {
        value: 'nil',
        name: 'Nil UUID',
        description: '空UUID (全0)'
      }
    ]

    // 生成UUID v4
    const generateUUIDv4 = () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0
        const v = c == 'x' ? r : (r & 0x3 | 0x8)
        return v.toString(16)
      })
    }

    // 生成UUID v1（简化版）
    const generateUUIDv1 = () => {
      const timestamp = Date.now()
      const timeHex = timestamp.toString(16).padStart(12, '0')
      const clockSeq = Math.floor(Math.random() * 0x4000)
      const node = Math.floor(Math.random() * 0x1000000000000)
      
      // 构造UUID v1格式
      const timeLow = timeHex.slice(-8)
      const timeMid = timeHex.slice(-12, -8)
      const timeHi = '1' + timeHex.slice(-15, -12)
      const clockSeqHi = ((clockSeq >> 8) | 0x80).toString(16).padStart(2, '0')
      const clockSeqLow = (clockSeq & 0xff).toString(16).padStart(2, '0')
      const nodeHex = node.toString(16).padStart(12, '0')
      
      return `${timeLow}-${timeMid}-${timeHi}-${clockSeqHi}${clockSeqLow}-${nodeHex}`
    }

    // 生成Nil UUID
    const generateNilUUID = () => {
      return '00000000-0000-0000-0000-000000000000'
    }

    // 格式化UUID
    const formatUUID = (uuid) => {
      switch (outputFormat.value) {
        case 'compact':
          return uuid.replace(/-/g, '')
        case 'braces':
          return `{${uuid}}`
        case 'uppercase':
          return uuid.toUpperCase()
        default:
          return uuid
      }
    }

    // 生成UUIDs
    const generateUUIDs = () => {
      const uuids = []
      
      for (let i = 0; i < quantity.value; i++) {
        let uuid
        switch (selectedVersion.value) {
          case 'v1':
            uuid = generateUUIDv1()
            break
          case 'v4':
            uuid = generateUUIDv4()
            break
          case 'nil':
            uuid = generateNilUUID()
            break
          default:
            uuid = generateUUIDv4()
        }
        
        uuids.push(formatUUID(uuid))
      }
      
      generatedUUIDs.value = uuids
      showNotification(`已生成 ${uuids.length} 个UUID`, 'success')
    }

    // 复制单个UUID
    const copyUUID = (uuid) => {
      navigator.clipboard.writeText(uuid).then(() => {
        showNotification('UUID已复制到剪贴板！', 'success')
      }).catch(() => {
        // 降级方案
        const textArea = document.createElement('textarea')
        textArea.value = uuid
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('UUID已复制到剪贴板！', 'success')
      })
    }

    // 复制所有UUIDs
    const copyAllUUIDs = () => {
      const allUUIDs = generatedUUIDs.value.join('\n')
      navigator.clipboard.writeText(allUUIDs).then(() => {
        showNotification('所有UUID已复制到剪贴板！', 'success')
      }).catch(() => {
        const textArea = document.createElement('textarea')
        textArea.value = allUUIDs
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('所有UUID已复制到剪贴板！', 'success')
      })
    }

    // 导出UUIDs到文件
    const exportUUIDs = () => {
      if (generatedUUIDs.value.length === 0) return

      const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')
      const filename = `uuids-${timestamp}.txt`
      
      let content = `UUID生成结果\n`
      content += `生成时间: ${new Date().toLocaleString()}\n`
      content += `版本: ${selectedVersion.value.toUpperCase()}\n`
      content += `格式: ${outputFormat.value}\n`
      content += `数量: ${generatedUUIDs.value.length}\n`
      content += `${'='.repeat(50)}\n\n`
      
      generatedUUIDs.value.forEach((uuid, index) => {
        content += `${(index + 1).toString().padStart(3)}: ${uuid}\n`
      })
      
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showNotification('UUID列表已导出！', 'success')
    }

    // 清空结果
    const clearResults = () => {
      generatedUUIDs.value = []
      showNotification('结果已清空', 'info')
    }

    // 验证UUID
    const validateUUID = () => {
      const input = validationInput.value.trim()
      if (!input) {
        validationResult.value = null
        return
      }

      // 移除可能的大括号
      const cleanInput = input.replace(/[{}]/g, '')
      
      // UUID正则表达式
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      const nilUuidRegex = /^0{8}-0{4}-0{4}-0{4}-0{12}$/
      
      if (nilUuidRegex.test(cleanInput)) {
        validationResult.value = {
          type: 'valid',
          message: '有效的Nil UUID',
          details: {
            version: 'Nil',
            variant: 'RFC 4122',
            timestamp: null
          }
        }
      } else if (uuidRegex.test(cleanInput)) {
        const version = cleanInput.charAt(14)
        const variant = cleanInput.charAt(19)
        
        let versionName = `Version ${version}`
        let variantName = 'RFC 4122'
        let timestamp = null
        
        // 如果是v1，尝试解析时间戳
        if (version === '1') {
          try {
            const timeHex = cleanInput.replace(/-/g, '').substring(0, 12)
            const timeInt = parseInt(timeHex, 16)
            timestamp = new Date(timeInt).toLocaleString()
          } catch (e) {
            timestamp = '无法解析'
          }
        }
        
        validationResult.value = {
          type: 'valid',
          message: '有效的UUID格式',
          details: {
            version: versionName,
            variant: variantName,
            timestamp: timestamp
          }
        }
      } else {
        validationResult.value = {
          type: 'invalid',
          message: '无效的UUID格式'
        }
      }
    }

    // 清空验证
    const clearValidation = () => {
      validationInput.value = ''
      validationResult.value = null
    }

    // 监听输出格式变化，重新格式化已生成的UUIDs
    watch([outputFormat], () => {
      if (generatedUUIDs.value.length > 0) {
        // 重新格式化现有的UUIDs
        const baseUUIDs = generatedUUIDs.value.map(uuid => {
          // 先转换为标准格式
          return uuid.replace(/[{}]/g, '').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5').toLowerCase()
        })
        generatedUUIDs.value = baseUUIDs.map(uuid => formatUUID(uuid))
      }
    })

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

    return {
      selectedVersion,
      quantity,
      outputFormat,
      generatedUUIDs,
      validationInput,
      validationResult,
      uuidVersions,
      generateUUIDs,
      copyUUID,
      copyAllUUIDs,
      exportUUIDs,
      clearResults,
      validateUUID,
      clearValidation
    }
  }
}
</script>

<style scoped>
.uuid-generator {
  max-width: 900px;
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

.version-selector {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.version-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.version-item:hover {
  background: #f9fafb;
  border-color: #3b82f6;
}

.version-item input[type="radio"] {
  width: 18px;
  height: 18px;
}

.version-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.version-name {
  font-weight: 600;
  color: #374151;
  font-size: 16px;
}

.version-desc {
  color: #6b7280;
  font-size: 14px;
}

.quantity-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.quantity-slider {
  display: flex;
  align-items: center;
  gap: 16px;
}

.slider {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: #e5e7eb;
  outline: none;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
}

.quantity-value {
  font-weight: 600;
  color: #374151;
  min-width: 40px;
  text-align: center;
  background: #f3f4f6;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
}

.quantity-presets {
  display: flex;
  gap: 8px;
}

.preset-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.preset-btn:hover {
  background: #e5e7eb;
}

.preset-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.format-selector {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.format-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.format-item:hover {
  background: #f9fafb;
}

.format-item input[type="radio"] {
  width: 16px;
  height: 16px;
  margin-bottom: 4px;
}

.format-example {
  font-size: 12px;
  color: #6b7280;
  font-family: monospace;
}

.generate-btn {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
  width: 100%;
  justify-content: center;
}

.generate-btn:hover {
  background: #2563eb;
}

.results-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.results-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.results-count {
  background: #e0e7ff;
  color: #3730a3;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.results-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-btn {
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.action-btn:hover {
  background: #374151;
}

.action-btn.clear-btn {
  background: #ef4444;
}

.action-btn.clear-btn:hover {
  background: #dc2626;
}

.uuid-results {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding: 4px;
}

.uuid-item {
  background: #f9fafb;
  border-radius: 8px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 12px;
}

.uuid-info {
  display: flex;
  align-items: center;
  min-width: 40px;
}

.uuid-index {
  font-weight: 600;
  color: #6b7280;
  font-size: 14px;
}

.uuid-value-container {
  flex: 1;
  display: flex;
  gap: 8px;
  align-items: center;
}

.uuid-value {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-family: monospace;
  font-size: 13px;
  background: white;
}

.copy-btn {
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 14px;
  flex-shrink: 0;
  transition: background-color 0.2s;
}

.copy-btn:hover {
  background: #374151;
}

.validation-section {
  margin-top: 32px;
  padding: 24px;
  background: #f8fafc;
  border-radius: 8px;
}

.validation-section h3 {
  margin: 0 0 8px 0;
  color: #374151;
  font-size: 18px;
  font-weight: 600;
}

.validation-section p {
  margin: 0 0 16px 0;
  color: #6b7280;
  font-size: 14px;
}

.validation-input {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.validation-field {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-family: monospace;
  font-size: 14px;
}

.clear-validation-btn {
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.clear-validation-btn:hover:not(:disabled) {
  background: #374151;
}

.clear-validation-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.validation-result {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  margin-top: 16px;
}

.validation-result.valid {
  background: #d1fae5;
  border: 1px solid #10b981;
}

.validation-result.invalid {
  background: #fee2e2;
  border: 1px solid #ef4444;
}

.result-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.result-text {
  flex: 1;
}

.result-text p {
  margin: 0;
  font-size: 14px;
}

.result-details {
  margin-top: 8px;
  font-size: 13px;
  opacity: 0.9;
}

.result-details p {
  margin: 2px 0;
}

.help-section {
  margin-top: 32px;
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
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.version-explanations {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.version-explain h4 {
  color: #374151;
  margin: 0 0 6px 0;
  font-size: 16px;
  font-weight: 600;
}

.version-explain p {
  color: #6b7280;
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

.usage-tips h4 {
  color: #374151;
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
}

.usage-tips ul {
  margin: 0;
  padding-left: 20px;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.6;
}

.usage-tips li {
  margin-bottom: 4px;
}

@media (max-width: 768px) {
  .format-selector {
    grid-template-columns: 1fr;
  }
  
  .results-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .results-actions {
    justify-content: center;
  }
  
  .uuid-item {
    flex-direction: column;
    gap: 8px;
    align-items: stretch;
  }
  
  .validation-input {
    flex-direction: column;
  }
  
  .help-content {
    grid-template-columns: 1fr;
  }
}
</style>