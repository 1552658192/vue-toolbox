<template>
  <div class="json-formatter">
    <h2 class="tool-title">JSON 格式化工具</h2>
    
    <div class="formatter-container">
      <div class="input-section">
        <div class="section-header">
          <h3>输入 JSON</h3>
          <button @click="clearInput" class="clear-btn">清空</button>
        </div>
        <textarea
          v-model="inputJson"
          placeholder="请输入JSON字符串..."
          class="json-input"
          rows="12"
        ></textarea>
      </div>
      
      <div class="controls">
        <button @click="formatJson" class="format-btn" :disabled="!inputJson">
          格式化
        </button>
        <button @click="compressJson" class="compress-btn" :disabled="!inputJson">
          压缩
        </button>
        <button @click="validateJson" class="validate-btn" :disabled="!inputJson">
          验证
        </button>
      </div>
      
      <div class="output-section">
        <div class="section-header">
          <h3>输出结果</h3>
          <div class="output-actions">
            <span v-if="validationMessage" :class="['validation-status', isValid ? 'valid' : 'invalid']">
              {{ validationMessage }}
            </span>
            <button @click="copyResult" class="copy-btn" :disabled="!outputJson">
              复制
            </button>
          </div>
        </div>
        <textarea
          v-model="outputJson"
          readonly
          class="json-output"
          rows="12"
          placeholder="格式化后的JSON将显示在这里..."
        ></textarea>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'JsonFormatter',
  setup() {
    const inputJson = ref('')
    const outputJson = ref('')
    const validationMessage = ref('')
    const isValid = ref(false)

    const formatJson = () => {
      try {
        const parsed = JSON.parse(inputJson.value)
        outputJson.value = JSON.stringify(parsed, null, 2)
        validationMessage.value = 'JSON 有效'
        isValid.value = true
      } catch (error) {
        outputJson.value = ''
        validationMessage.value = `JSON 无效: ${error.message}`
        isValid.value = false
      }
    }

    const compressJson = () => {
      try {
        const parsed = JSON.parse(inputJson.value)
        outputJson.value = JSON.stringify(parsed)
        validationMessage.value = 'JSON 有效'
        isValid.value = true
      } catch (error) {
        outputJson.value = ''
        validationMessage.value = `JSON 无效: ${error.message}`
        isValid.value = false
      }
    }

    const validateJson = () => {
      try {
        JSON.parse(inputJson.value)
        validationMessage.value = 'JSON 格式有效 ✓'
        isValid.value = true
        outputJson.value = inputJson.value
      } catch (error) {
        validationMessage.value = `JSON 格式无效: ${error.message}`
        isValid.value = false
        outputJson.value = ''
      }
    }

    const clearInput = () => {
      inputJson.value = ''
      outputJson.value = ''
      validationMessage.value = ''
    }

    const copyResult = async () => {
      try {
        await navigator.clipboard.writeText(outputJson.value)
        // 简单的复制成功提示
        const originalMessage = validationMessage.value
        validationMessage.value = '已复制到剪贴板'
        setTimeout(() => {
          validationMessage.value = originalMessage
        }, 2000)
      } catch (error) {
        validationMessage.value = '复制失败'
      }
    }

    return {
      inputJson,
      outputJson,
      validationMessage,
      isValid,
      formatJson,
      compressJson,
      validateJson,
      clearInput,
      copyResult
    }
  }
}
</script>

<style scoped>
.json-formatter {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.tool-title {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.formatter-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.input-section, .output-section {
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.section-header h3 {
  margin: 0;
  color: #555;
}

.json-input, .json-output {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 12px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.4;
  resize: vertical;
  min-height: 200px;
}

.json-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.json-output {
  background-color: #f8f9fa;
  color: #333;
}

.controls {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  gap: 10px;
  margin: 10px 0;
}

.format-btn, .compress-btn, .validate-btn, .clear-btn, .copy-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.format-btn {
  background-color: #28a745;
  color: white;
}

.format-btn:hover:not(:disabled) {
  background-color: #218838;
}

.compress-btn {
  background-color: #ffc107;
  color: #212529;
}

.compress-btn:hover:not(:disabled) {
  background-color: #e0a800;
}

.validate-btn {
  background-color: #17a2b8;
  color: white;
}

.validate-btn:hover:not(:disabled) {
  background-color: #138496;
}

.clear-btn, .copy-btn {
  background-color: #6c757d;
  color: white;
  font-size: 12px;
  padding: 6px 12px;
}

.clear-btn:hover:not(:disabled), .copy-btn:hover:not(:disabled) {
  background-color: #5a6268;
}

.format-btn:disabled, .compress-btn:disabled, .validate-btn:disabled, .copy-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.output-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.validation-status {
  font-size: 14px;
  font-weight: 500;
}

.validation-status.valid {
  color: #28a745;
}

.validation-status.invalid {
  color: #dc3545;
}

@media (max-width: 768px) {
  .formatter-container {
    grid-template-columns: 1fr;
  }
  
  .controls {
    flex-wrap: wrap;
  }
}
</style>