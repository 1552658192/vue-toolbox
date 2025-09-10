<template>
  <div class="base64-converter">
    <h2 class="tool-title">Base64 编码解码工具</h2>
    
    <div class="converter-container">
      <div class="input-section">
        <div class="section-header">
          <h3>输入文本</h3>
          <button @click="clearInput" class="clear-btn">清空</button>
        </div>
        <textarea
          v-model="inputText"
          placeholder="请输入要编码或解码的文本..."
          class="text-input"
          rows="8"
        ></textarea>
      </div>
      
      <div class="controls">
        <button @click="encodeToBase64" class="encode-btn" :disabled="!inputText">
          编码到 Base64
        </button>
        <button @click="decodeFromBase64" class="decode-btn" :disabled="!inputText">
          从 Base64 解码
        </button>
        <button @click="swapInputOutput" class="swap-btn" :disabled="!outputText">
          交换输入输出
        </button>
      </div>
      
      <div class="output-section">
        <div class="section-header">
          <h3>输出结果</h3>
          <div class="output-actions">
            <span v-if="statusMessage" :class="['status-message', statusType]">
              {{ statusMessage }}
            </span>
            <button @click="copyResult" class="copy-btn" :disabled="!outputText">
              复制
            </button>
          </div>
        </div>
        <textarea
          v-model="outputText"
          readonly
          class="text-output"
          rows="8"
          placeholder="编码/解码结果将显示在这里..."
        ></textarea>
      </div>
    </div>

    <div class="info-section">
      <div class="info-card">
        <h4>使用说明</h4>
        <ul>
          <li><strong>编码：</strong>将普通文本转换为Base64格式</li>
          <li><strong>解码：</strong>将Base64格式转换为普通文本</li>
          <li><strong>交换：</strong>将输出结果移动到输入框中继续操作</li>
          <li>支持中文和特殊字符的编码解码</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'Base64Converter',
  setup() {
    const inputText = ref('')
    const outputText = ref('')
    const statusMessage = ref('')
    const statusType = ref('') // 'success' | 'error' | 'info'

    const encodeToBase64 = () => {
      try {
        // 使用 TextEncoder 来正确处理 UTF-8 编码
        const encoder = new TextEncoder()
        const data = encoder.encode(inputText.value)
        const base64 = btoa(String.fromCharCode(...data))
        outputText.value = base64
        statusMessage.value = '编码成功'
        statusType.value = 'success'
      } catch (error) {
        outputText.value = ''
        statusMessage.value = `编码失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const decodeFromBase64 = () => {
      try {
        // 验证Base64格式
        if (!isValidBase64(inputText.value)) {
          throw new Error('无效的Base64格式')
        }
        
        const decoded = atob(inputText.value)
        // 使用 TextDecoder 来正确处理 UTF-8 解码
        const decoder = new TextDecoder('utf-8')
        const uint8Array = new Uint8Array(decoded.split('').map(char => char.charCodeAt(0)))
        outputText.value = decoder.decode(uint8Array)
        statusMessage.value = '解码成功'
        statusType.value = 'success'
      } catch (error) {
        outputText.value = ''
        statusMessage.value = `解码失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const isValidBase64 = (str) => {
      try {
        // 检查是否只包含Base64字符
        const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/
        if (!base64Regex.test(str)) {
          return false
        }
        // 尝试解码来验证
        atob(str)
        return true
      } catch {
        return false
      }
    }

    const swapInputOutput = () => {
      if (outputText.value) {
        const temp = inputText.value
        inputText.value = outputText.value
        outputText.value = temp
        statusMessage.value = '已交换输入输出'
        statusType.value = 'info'
      }
    }

    const clearInput = () => {
      inputText.value = ''
      outputText.value = ''
      statusMessage.value = ''
    }

    const copyResult = async () => {
      try {
        await navigator.clipboard.writeText(outputText.value)
        const originalMessage = statusMessage.value
        const originalType = statusType.value
        statusMessage.value = '已复制到剪贴板'
        statusType.value = 'success'
        setTimeout(() => {
          statusMessage.value = originalMessage
          statusType.value = originalType
        }, 2000)
      } catch (error) {
        statusMessage.value = '复制失败'
        statusType.value = 'error'
      }
    }

    return {
      inputText,
      outputText,
      statusMessage,
      statusType,
      encodeToBase64,
      decodeFromBase64,
      swapInputOutput,
      clearInput,
      copyResult
    }
  }
}
</script>

<style scoped>
.base64-converter {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.tool-title {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.converter-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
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

.text-input, .text-output {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 12px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.4;
  resize: vertical;
  min-height: 150px;
}

.text-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.text-output {
  background-color: #f8f9fa;
  color: #333;
}

.controls {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  gap: 10px;
  margin: 10px 0;
  flex-wrap: wrap;
}

.encode-btn, .decode-btn, .swap-btn, .clear-btn, .copy-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.encode-btn {
  background-color: #28a745;
  color: white;
}

.encode-btn:hover:not(:disabled) {
  background-color: #218838;
}

.decode-btn {
  background-color: #dc3545;
  color: white;
}

.decode-btn:hover:not(:disabled) {
  background-color: #c82333;
}

.swap-btn {
  background-color: #17a2b8;
  color: white;
}

.swap-btn:hover:not(:disabled) {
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

.encode-btn:disabled, .decode-btn:disabled, .swap-btn:disabled, .copy-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.output-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-message {
  font-size: 14px;
  font-weight: 500;
}

.status-message.success {
  color: #28a745;
}

.status-message.error {
  color: #dc3545;
}

.status-message.info {
  color: #17a2b8;
}

.info-section {
  margin-top: 20px;
}

.info-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.info-card h4 {
  margin: 0 0 15px 0;
  color: #495057;
}

.info-card ul {
  margin: 0;
  padding-left: 20px;
}

.info-card li {
  margin-bottom: 8px;
  color: #6c757d;
}

@media (max-width: 768px) {
  .converter-container {
    grid-template-columns: 1fr;
  }
  
  .controls {
    flex-direction: column;
    align-items: center;
  }
  
  .controls button {
    width: 100%;
    max-width: 200px;
  }
}
</style>