<template>
  <div class="hash-calculator">
    <div class="tool-header">
      <h2>哈希计算器</h2>
      <p>计算文本或文件的MD5、SHA1、SHA256等哈希值</p>
    </div>

    <div class="tool-content">
      <!-- 输入方式选择 -->
      <div class="form-group">
        <label>输入方式</label>
        <div class="input-type-selector">
          <button 
            @click="inputType = 'text'" 
            class="type-btn" 
            :class="{ active: inputType === 'text' }"
          >
            📝 文本输入
          </button>
          <button 
            @click="inputType = 'file'" 
            class="type-btn" 
            :class="{ active: inputType === 'file' }"
          >
            📁 文件上传
          </button>
        </div>
      </div>

      <!-- 文本输入 -->
      <div v-if="inputType === 'text'" class="form-group">
        <label>输入文本</label>
        <textarea 
          v-model="inputText" 
          placeholder="请输入要计算哈希值的文本内容..."
          class="text-input"
          rows="6"
          @input="calculateHashes"
        ></textarea>
      </div>

      <!-- 文件上传 -->
      <div v-if="inputType === 'file'" class="form-group">
        <label>选择文件</label>
        <div class="file-upload-area" @dragover.prevent @drop.prevent="handleFileDrop">
          <input 
            type="file" 
            ref="fileInput" 
            @change="handleFileSelect" 
            class="file-input" 
            id="fileInput"
          >
          <label for="fileInput" class="file-upload-label">
            <div class="upload-icon">📁</div>
            <div class="upload-text">
              <p>点击选择文件或拖放文件到此处</p>
              <p class="upload-hint">支持任何类型的文件</p>
            </div>
          </label>
        </div>
        
        <div v-if="selectedFile" class="file-info">
          <div class="file-details">
            <p><strong>文件名:</strong> {{ selectedFile.name }}</p>
            <p><strong>文件大小:</strong> {{ formatFileSize(selectedFile.size) }}</p>
            <p><strong>文件类型:</strong> {{ selectedFile.type || '未知' }}</p>
          </div>
          <button @click="clearFile" class="clear-file-btn">清除文件</button>
        </div>
      </div>

      <!-- 哈希算法选择 -->
      <div class="form-group">
        <label>哈希算法</label>
        <div class="algorithm-selector">
          <label v-for="algorithm in algorithms" :key="algorithm.name" class="algorithm-item">
            <input 
              v-model="selectedAlgorithms" 
              :value="algorithm.name" 
              type="checkbox"
              @change="calculateHashes"
            >
            <span class="algorithm-label">{{ algorithm.name }}</span>
            <span class="algorithm-desc">{{ algorithm.description }}</span>
          </label>
        </div>
      </div>

      <!-- 输出格式 -->
      <div class="form-group">
        <label>输出格式</label>
        <div class="format-selector">
          <label class="format-item">
            <input v-model="outputFormat" value="hex" type="radio" @change="calculateHashes">
            <span>十六进制 (小写)</span>
          </label>
          <label class="format-item">
            <input v-model="outputFormat" value="HEX" type="radio" @change="calculateHashes">
            <span>十六进制 (大写)</span>
          </label>
          <label class="format-item">
            <input v-model="outputFormat" value="base64" type="radio" @change="calculateHashes">
            <span>Base64</span>
          </label>
        </div>
      </div>

      <!-- 计算结果 -->
      <div v-if="hashResults.length > 0" class="results-section">
        <div class="results-header">
          <label>计算结果</label>
          <button @click="copyAllResults" class="copy-all-btn">复制全部</button>
        </div>
        
        <div class="hash-results">
          <div v-for="result in hashResults" :key="result.algorithm" class="hash-item">
            <div class="hash-info">
              <span class="hash-algorithm">{{ result.algorithm }}</span>
              <span v-if="result.time" class="hash-time">{{ result.time }}ms</span>
            </div>
            <div class="hash-value-container">
              <input 
                :value="result.hash" 
                readonly 
                class="hash-value"
                :title="result.hash"
              >
              <button @click="copyHash(result.hash, result.algorithm)" class="copy-btn">
                📋
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 哈希值验证 -->
      <div class="verification-section">
        <h3>哈希值验证</h3>
        <p>将已知的哈希值粘贴到下面进行对比验证</p>
        <div class="verification-input">
          <input 
            v-model="verificationHash" 
            type="text" 
            placeholder="粘贴要验证的哈希值..."
            class="verification-field"
          >
          <button @click="verifyHash" class="verify-btn" :disabled="!verificationHash.trim()">
            验证
          </button>
        </div>
        
        <div v-if="verificationResult" class="verification-result" :class="verificationResult.type">
          <div class="result-icon">
            {{ verificationResult.type === 'match' ? '✅' : '❌' }}
          </div>
          <div class="result-text">
            <p>{{ verificationResult.message }}</p>
            <p v-if="verificationResult.algorithm" class="result-detail">
              匹配算法: {{ verificationResult.algorithm }}
            </p>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="help-section">
        <h3>使用说明</h3>
        <div class="help-content">
          <div class="help-item">
            <h4>哈希算法说明:</h4>
            <ul>
              <li><strong>MD5:</strong> 128位哈希值，速度快但安全性较低</li>
              <li><strong>SHA-1:</strong> 160位哈希值，安全性一般</li>
              <li><strong>SHA-256:</strong> 256位哈希值，安全性高，推荐使用</li>
              <li><strong>SHA-512:</strong> 512位哈希值，最高安全性</li>
            </ul>
          </div>
          
          <div class="help-item">
            <h4>使用场景:</h4>
            <ul>
              <li>文件完整性验证</li>
              <li>密码存储（加盐哈希）</li>
              <li>数字签名</li>
              <li>数据唯一性校验</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, nextTick } from 'vue'

export default {
  name: 'HashCalculator',
  setup() {
    const inputType = ref('text')
    const inputText = ref('')
    const selectedFile = ref(null)
    const fileInput = ref(null)
    const outputFormat = ref('hex')
    const verificationHash = ref('')
    const verificationResult = ref(null)
    
    const selectedAlgorithms = ref(['MD5', 'SHA-1', 'SHA-256'])
    const hashResults = ref([])
    
    const algorithms = [
      { name: 'MD5', description: '128位，快速但不安全' },
      { name: 'SHA-1', description: '160位，安全性一般' },
      { name: 'SHA-256', description: '256位，高安全性' },
      { name: 'SHA-512', description: '512位，最高安全性' }
    ]

    // 文件处理
    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (file) {
        selectedFile.value = file
        calculateHashes()
      }
    }

    const handleFileDrop = (event) => {
      const files = event.dataTransfer.files
      if (files.length > 0) {
        selectedFile.value = files[0]
        calculateHashes()
      }
    }

    const clearFile = () => {
      selectedFile.value = null
      if (fileInput.value) {
        fileInput.value.value = ''
      }
      hashResults.value = []
    }

    // 格式化文件大小
    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    // 计算哈希值
    const calculateHashes = async () => {
      if (selectedAlgorithms.value.length === 0) return

      try {
        let data
        
        if (inputType.value === 'text') {
          if (!inputText.value) {
            hashResults.value = []
            return
          }
          data = new TextEncoder().encode(inputText.value)
        } else {
          if (!selectedFile.value) {
            hashResults.value = []
            return
          }
          data = await readFileAsArrayBuffer(selectedFile.value)
        }

        const results = []
        
        for (const algorithm of selectedAlgorithms.value) {
          const startTime = performance.now()
          const hash = await calculateHash(data, algorithm)
          const endTime = performance.now()
          
          results.push({
            algorithm,
            hash: formatHash(hash, outputFormat.value),
            time: Math.round(endTime - startTime)
          })
        }
        
        hashResults.value = results
        
      } catch (error) {
        console.error('计算哈希值失败:', error)
        showNotification('计算哈希值失败', 'error')
      }
    }

    // 读取文件为ArrayBuffer
    const readFileAsArrayBuffer = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsArrayBuffer(file)
      })
    }

    // 计算哈希值
    const calculateHash = async (data, algorithm) => {
      // 对于MD5，使用crypto-js库
      if (algorithm === 'MD5') {
        return await calculateMD5(data)
      }
      
      // 其他算法使用Web Crypto API
      const algorithmMap = {
        'SHA-1': 'SHA-1',
        'SHA-256': 'SHA-256',
        'SHA-512': 'SHA-512'
      }
      
      const hashAlgorithm = algorithmMap[algorithm]
      if (!hashAlgorithm) {
        throw new Error(`不支持的算法: ${algorithm}`)
      }
      
      const hashBuffer = await crypto.subtle.digest(hashAlgorithm, data)
      return hashBuffer
    }

    // MD5实现
    const calculateMD5 = async (data) => {
      try {
        const CryptoJS = await import('crypto-js')
        
        let hash
        if (data instanceof ArrayBuffer) {
          // 将ArrayBuffer转换为Uint8Array再处理
          const bytes = new Uint8Array(data)
          const wordArray = CryptoJS.lib.WordArray.create(Array.from(bytes))
          hash = CryptoJS.MD5(wordArray)
        } else if (data instanceof Uint8Array) {
          // 处理Uint8Array（来自TextEncoder）
          const wordArray = CryptoJS.lib.WordArray.create(Array.from(data))
          hash = CryptoJS.MD5(wordArray)
        } else if (typeof data === 'string') {
          // 直接处理字符串
          hash = CryptoJS.MD5(data)
        } else {
          throw new Error('不支持的数据类型: ' + typeof data)
        }
        
        // 转换为ArrayBuffer格式以保持一致性
        const hex = hash.toString(CryptoJS.enc.Hex)
        const bytes = new Uint8Array(hex.length / 2)
        for (let i = 0; i < hex.length; i += 2) {
          bytes[i / 2] = parseInt(hex.substr(i, 2), 16)
        }
        return bytes.buffer
      } catch (error) {
        console.error('MD5计算失败:', error)
        throw new Error('MD5计算失败: ' + error.message)
      }
    }

    // 格式化哈希值
    const formatHash = (hashBuffer, format) => {
      const bytes = new Uint8Array(hashBuffer)
      
      if (format === 'base64') {
        return btoa(String.fromCharCode(...bytes))
      }
      
      // 十六进制格式
      const hex = Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
      
      return format === 'HEX' ? hex.toUpperCase() : hex
    }

    // 复制单个哈希值
    const copyHash = (hash, algorithm) => {
      navigator.clipboard.writeText(hash).then(() => {
        showNotification(`${algorithm} 哈希值已复制！`, 'success')
      }).catch(() => {
        // 降级方案
        const textArea = document.createElement('textarea')
        textArea.value = hash
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification(`${algorithm} 哈希值已复制！`, 'success')
      })
    }

    // 复制所有结果
    const copyAllResults = () => {
      const allResults = hashResults.value
        .map(result => `${result.algorithm}: ${result.hash}`)
        .join('\n')
      
      navigator.clipboard.writeText(allResults).then(() => {
        showNotification('所有哈希值已复制！', 'success')
      }).catch(() => {
        const textArea = document.createElement('textarea')
        textArea.value = allResults
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('所有哈希值已复制！', 'success')
      })
    }

    // 验证哈希值
    const verifyHash = () => {
      const inputHash = verificationHash.value.trim().toLowerCase()
      if (!inputHash) return

      const matchedResult = hashResults.value.find(result => 
        result.hash.toLowerCase() === inputHash
      )

      if (matchedResult) {
        verificationResult.value = {
          type: 'match',
          message: '✅ 哈希值验证成功！',
          algorithm: matchedResult.algorithm
        }
      } else {
        verificationResult.value = {
          type: 'no-match',
          message: '❌ 哈希值不匹配，请检查输入内容是否正确'
        }
      }

      setTimeout(() => {
        verificationResult.value = null
      }, 5000)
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

    return {
      inputType,
      inputText,
      selectedFile,
      fileInput,
      algorithms,
      selectedAlgorithms,
      outputFormat,
      hashResults,
      verificationHash,
      verificationResult,
      handleFileSelect,
      handleFileDrop,
      clearFile,
      formatFileSize,
      calculateHashes,
      copyHash,
      copyAllResults,
      verifyHash
    }
  }
}
</script>

<style scoped>
.hash-calculator {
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
  margin-bottom: 8px;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.input-type-selector {
  display: flex;
  gap: 8px;
}

.type-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.type-btn:hover {
  background: #e5e7eb;
}

.type-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.text-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  font-family: monospace;
  resize: vertical;
  min-height: 120px;
}

.text-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.file-upload-area {
  position: relative;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  transition: border-color 0.2s;
}

.file-upload-area:hover {
  border-color: #3b82f6;
}

.file-input {
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.file-upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.upload-icon {
  font-size: 48px;
  opacity: 0.5;
}

.upload-text p {
  margin: 4px 0;
  color: #374151;
}

.upload-hint {
  font-size: 12px;
  color: #6b7280;
}

.file-info {
  margin-top: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-details p {
  margin: 4px 0;
  font-size: 14px;
  color: #374151;
}

.clear-file-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
}

.clear-file-btn:hover {
  background: #dc2626;
}

.algorithm-selector {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.algorithm-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.algorithm-item:hover {
  background: #f9fafb;
}

.algorithm-item input[type="checkbox"] {
  width: 18px;
  height: 18px;
}

.algorithm-label {
  font-weight: 600;
  color: #374151;
  min-width: 80px;
}

.algorithm-desc {
  color: #6b7280;
  font-size: 13px;
}

.format-selector {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.format-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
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
}

.copy-all-btn {
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
}

.copy-all-btn:hover {
  background: #059669;
}

.hash-results {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hash-item {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e5e7eb;
}

.hash-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.hash-algorithm {
  font-weight: 600;
  color: #374151;
}

.hash-time {
  font-size: 12px;
  color: #6b7280;
}

.hash-value-container {
  display: flex;
  gap: 8px;
  align-items: center;
}

.hash-value {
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
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  flex-shrink: 0;
}

.copy-btn:hover {
  background: #374151;
}

.verification-section {
  margin-top: 32px;
  padding: 24px;
  background: #f8fafc;
  border-radius: 8px;
}

.verification-section h3 {
  margin: 0 0 8px 0;
  color: #374151;
  font-size: 18px;
}

.verification-section p {
  margin: 0 0 16px 0;
  color: #6b7280;
  font-size: 14px;
}

.verification-input {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.verification-field {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-family: monospace;
  font-size: 14px;
}

.verify-btn {
  background: #8b5cf6;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  cursor: pointer;
  font-weight: 600;
}

.verify-btn:hover:not(:disabled) {
  background: #7c3aed;
}

.verify-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.verification-result {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  margin-top: 16px;
}

.verification-result.match {
  background: #d1fae5;
  border: 1px solid #10b981;
}

.verification-result.no-match {
  background: #fee2e2;
  border: 1px solid #ef4444;
}

.result-icon {
  font-size: 20px;
}

.result-text p {
  margin: 0;
  font-size: 14px;
}

.result-detail {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 4px !important;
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
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.help-item h4 {
  color: #374151;
  margin: 0 0 8px 0;
  font-size: 16px;
}

.help-item ul {
  margin: 0;
  padding-left: 20px;
}

.help-item li {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 4px;
}

@media (max-width: 768px) {
  .input-type-selector, .format-selector {
    flex-direction: column;
  }
  
  .file-info {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
  
  .verification-input {
    flex-direction: column;
  }
  
  .help-content {
    grid-template-columns: 1fr;
  }
}
</style>