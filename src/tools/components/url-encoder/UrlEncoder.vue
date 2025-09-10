<template>
  <div class="url-encoder">
    <h2 class="tool-title">URL 编码解码工具</h2>
    
    <div class="encoder-container">
      <div class="input-section">
        <div class="section-header">
          <h3>输入URL或文本</h3>
          <button @click="clearInput" class="clear-btn">清空</button>
        </div>
        <textarea
          v-model="inputText"
          placeholder="请输入要编码或解码的URL或文本..."
          class="text-input"
          rows="6"
        ></textarea>
      </div>
      
      <div class="controls">
        <button @click="encodeUrl" class="encode-btn" :disabled="!inputText">
          URL 编码
        </button>
        <button @click="decodeUrl" class="decode-btn" :disabled="!inputText">
          URL 解码
        </button>
        <button @click="encodeComponent" class="component-btn" :disabled="!inputText">
          组件编码
        </button>
        <button @click="decodeComponent" class="component-decode-btn" :disabled="!inputText">
          组件解码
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
          rows="6"
          placeholder="编码/解码结果将显示在这里..."
        ></textarea>
      </div>
    </div>

    <div class="examples-section">
      <div class="examples-card">
        <h4>示例用法</h4>
        <div class="example-grid">
          <div class="example-item">
            <strong>原始文本：</strong>
            <code>hello world</code>
            <button @click="loadExample('hello world')" class="load-example-btn">加载</button>
          </div>
          <div class="example-item">
            <strong>中文示例：</strong>
            <code>你好世界</code>
            <button @click="loadExample('你好世界')" class="load-example-btn">加载</button>
          </div>
          <div class="example-item">
            <strong>URL示例：</strong>
            <code>https://example.com/search?q=hello world&type=all</code>
            <button @click="loadExample('https://example.com/search?q=hello world&type=all')" class="load-example-btn">加载</button>
          </div>
        </div>
      </div>
    </div>

    <div class="info-section">
      <div class="info-card">
        <h4>编码方式说明</h4>
        <ul>
          <li><strong>URL编码：</strong>使用 encodeURI()，适用于完整的URL，保留URL结构字符</li>
          <li><strong>URL解码：</strong>使用 decodeURI()，对应URL编码的逆操作</li>
          <li><strong>组件编码：</strong>使用 encodeURIComponent()，适用于URL参数值，编码所有特殊字符</li>
          <li><strong>组件解码：</strong>使用 decodeURIComponent()，对应组件编码的逆操作</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'UrlEncoder',
  setup() {
    const inputText = ref('')
    const outputText = ref('')
    const statusMessage = ref('')
    const statusType = ref('') // 'success' | 'error' | 'info'

    const encodeUrl = () => {
      try {
        outputText.value = encodeURI(inputText.value)
        statusMessage.value = 'URL编码成功'
        statusType.value = 'success'
      } catch (error) {
        outputText.value = ''
        statusMessage.value = `URL编码失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const decodeUrl = () => {
      try {
        outputText.value = decodeURI(inputText.value)
        statusMessage.value = 'URL解码成功'
        statusType.value = 'success'
      } catch (error) {
        outputText.value = ''
        statusMessage.value = `URL解码失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const encodeComponent = () => {
      try {
        outputText.value = encodeURIComponent(inputText.value)
        statusMessage.value = '组件编码成功'
        statusType.value = 'success'
      } catch (error) {
        outputText.value = ''
        statusMessage.value = `组件编码失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const decodeComponent = () => {
      try {
        outputText.value = decodeURIComponent(inputText.value)
        statusMessage.value = '组件解码成功'
        statusType.value = 'success'
      } catch (error) {
        outputText.value = ''
        statusMessage.value = `组件解码失败: ${error.message}`
        statusType.value = 'error'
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

    const loadExample = (example) => {
      inputText.value = example
      statusMessage.value = '示例已加载'
      statusType.value = 'info'
    }

    return {
      inputText,
      outputText,
      statusMessage,
      statusType,
      encodeUrl,
      decodeUrl,
      encodeComponent,
      decodeComponent,
      swapInputOutput,
      clearInput,
      copyResult,
      loadExample
    }
  }
}
</script>

<style scoped>
.url-encoder {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.tool-title {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.encoder-container {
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
  min-height: 120px;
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
  gap: 8px;
  margin: 15px 0;
  flex-wrap: wrap;
}

.encode-btn, .decode-btn, .component-btn, .component-decode-btn, .swap-btn, .clear-btn, .copy-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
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

.component-btn {
  background-color: #007bff;
  color: white;
}

.component-btn:hover:not(:disabled) {
  background-color: #0056b3;
}

.component-decode-btn {
  background-color: #6f42c1;
  color: white;
}

.component-decode-btn:hover:not(:disabled) {
  background-color: #5a32a3;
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

.encode-btn:disabled, .decode-btn:disabled, .component-btn:disabled, .component-decode-btn:disabled, .swap-btn:disabled, .copy-btn:disabled {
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

.examples-section, .info-section {
  margin-top: 20px;
}

.examples-card, .info-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.examples-card h4, .info-card h4 {
  margin: 0 0 15px 0;
  color: #495057;
}

.example-grid {
  display: grid;
  gap: 15px;
}

.example-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: white;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.example-item code {
  flex: 1;
  background-color: #f8f9fa;
  padding: 4px 8px;
  border-radius: 3px;
  font-size: 13px;
  word-break: break-all;
}

.load-example-btn {
  background-color: #ffc107;
  color: #212529;
  border: none;
  padding: 4px 12px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
  white-space: nowrap;
}

.load-example-btn:hover {
  background-color: #e0a800;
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
  .encoder-container {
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
  
  .example-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .load-example-btn {
    align-self: flex-end;
  }
}
</style>