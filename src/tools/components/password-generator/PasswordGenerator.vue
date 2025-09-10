<template>
  <div class="password-generator">
    <div class="tool-header">
      <h2>密码生成器</h2>
      <p>生成安全的随机密码</p>
    </div>

    <div class="tool-content">
      <!-- 密码长度 -->
      <div class="form-group">
        <label>密码长度: {{ length }}</label>
        <input 
          v-model.number="length" 
          type="range" 
          min="4" 
          max="128" 
          class="length-slider"
        >
        <div class="length-input">
          <input 
            v-model.number="length" 
            type="number" 
            min="4" 
            max="128"
            class="number-input"
          >
        </div>
      </div>

      <!-- 字符类型选择 -->
      <div class="form-group">
        <label>包含字符类型</label>
        <div class="checkbox-group">
          <label class="checkbox-item">
            <input v-model="options.uppercase" type="checkbox">
            <span>大写字母 (A-Z)</span>
          </label>
          <label class="checkbox-item">
            <input v-model="options.lowercase" type="checkbox">
            <span>小写字母 (a-z)</span>
          </label>
          <label class="checkbox-item">
            <input v-model="options.numbers" type="checkbox">
            <span>数字 (0-9)</span>
          </label>
          <label class="checkbox-item">
            <input v-model="options.symbols" type="checkbox">
            <span>特殊符号 (!@#$%^&*)</span>
          </label>
        </div>
      </div>

      <!-- 排除易混淆字符 -->
      <div class="form-group">
        <label class="checkbox-item">
          <input v-model="excludeAmbiguous" type="checkbox">
          <span>排除易混淆字符 (0oO1lI)</span>
        </label>
      </div>

      <!-- 生成按钮 -->
      <div class="form-group">
        <button @click="generatePassword" class="generate-btn" :disabled="!hasValidOptions">
          <span class="btn-icon">🔐</span>
          生成密码
        </button>
      </div>

      <!-- 生成的密码 -->
      <div v-if="generatedPassword" class="result-section">
        <label>生成的密码</label>
        <div class="password-result">
          <input 
            v-model="generatedPassword" 
            type="text" 
            readonly 
            class="password-input"
            :class="{ 'password-hidden': hidePassword }"
          >
          <div class="password-actions">
            <button @click="togglePasswordVisibility" class="action-btn" :title="hidePassword ? '显示密码' : '隐藏密码'">
              {{ hidePassword ? '👁️' : '🙈' }}
            </button>
            <button @click="copyPassword" class="action-btn" title="复制密码">
              📋
            </button>
          </div>
        </div>
      </div>

      <!-- 密码强度 -->
      <div v-if="generatedPassword" class="strength-section">
        <label>密码强度</label>
        <div class="strength-bar">
          <div class="strength-fill" :class="strength.level" :style="{ width: strength.percentage + '%' }"></div>
        </div>
        <div class="strength-info">
          <span class="strength-text" :class="strength.level">{{ strength.text }}</span>
          <span class="strength-score">评分: {{ strength.score }}/100</span>
        </div>
      </div>

      <!-- 多个密码生成 -->
      <div class="batch-section">
        <div class="batch-controls">
          <label>批量生成</label>
          <div class="batch-input-group">
            <input 
              v-model.number="batchCount" 
              type="number" 
              min="1" 
              max="50"
              placeholder="数量"
              class="batch-input"
            >
            <button @click="generateBatchPasswords" class="batch-btn" :disabled="!hasValidOptions">
              生成多个
            </button>
          </div>
        </div>
        
        <div v-if="batchPasswords.length > 0" class="batch-results">
          <div class="batch-header">
            <span>生成的密码列表</span>
            <button @click="copyAllPasswords" class="copy-all-btn">复制全部</button>
          </div>
          <div class="password-list">
            <div v-for="(pwd, index) in batchPasswords" :key="index" class="password-item">
              <span class="password-text">{{ pwd }}</span>
              <button @click="copyPassword(pwd)" class="copy-btn">复制</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'

export default {
  name: 'PasswordGenerator',
  setup() {
    const length = ref(16)
    const excludeAmbiguous = ref(true)
    const hidePassword = ref(false)
    const generatedPassword = ref('')
    const batchCount = ref(5)
    const batchPasswords = ref([])
    
    const options = ref({
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: false
    })

    // 字符集
    const charSets = {
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    }

    // 易混淆字符
    const ambiguousChars = '0oO1lI'

    // 检查是否有有效选项
    const hasValidOptions = computed(() => {
      return Object.values(options.value).some(option => option)
    })

    // 生成字符集
    const getCharacterSet = () => {
      let chars = ''
      
      if (options.value.uppercase) chars += charSets.uppercase
      if (options.value.lowercase) chars += charSets.lowercase  
      if (options.value.numbers) chars += charSets.numbers
      if (options.value.symbols) chars += charSets.symbols

      // 排除易混淆字符
      if (excludeAmbiguous.value) {
        chars = chars.split('').filter(char => !ambiguousChars.includes(char)).join('')
      }

      return chars
    }

    // 生成密码
    const generatePassword = () => {
      const chars = getCharacterSet()
      if (!chars) return

      let password = ''
      
      // 确保至少包含每种选中的字符类型
      const requiredChars = []
      if (options.value.uppercase) {
        const uppers = excludeAmbiguous.value 
          ? charSets.uppercase.split('').filter(c => !ambiguousChars.includes(c))
          : charSets.uppercase.split('')
        requiredChars.push(uppers[Math.floor(Math.random() * uppers.length)])
      }
      if (options.value.lowercase) {
        const lowers = excludeAmbiguous.value 
          ? charSets.lowercase.split('').filter(c => !ambiguousChars.includes(c))
          : charSets.lowercase.split('')
        requiredChars.push(lowers[Math.floor(Math.random() * lowers.length)])
      }
      if (options.value.numbers) {
        const nums = excludeAmbiguous.value 
          ? charSets.numbers.split('').filter(c => !ambiguousChars.includes(c))
          : charSets.numbers.split('')
        requiredChars.push(nums[Math.floor(Math.random() * nums.length)])
      }
      if (options.value.symbols) {
        const syms = charSets.symbols.split('')
        requiredChars.push(syms[Math.floor(Math.random() * syms.length)])
      }

      // 填充剩余长度
      for (let i = requiredChars.length; i < length.value; i++) {
        requiredChars.push(chars[Math.floor(Math.random() * chars.length)])
      }

      // 打乱顺序
      for (let i = requiredChars.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[requiredChars[i], requiredChars[j]] = [requiredChars[j], requiredChars[i]]
      }

      generatedPassword.value = requiredChars.join('')
    }

    // 密码强度评估
    const strength = computed(() => {
      if (!generatedPassword.value) return { level: 'weak', percentage: 0, text: '未生成', score: 0 }

      let score = 0
      const pwd = generatedPassword.value

      // 长度评分
      if (pwd.length >= 8) score += 25
      if (pwd.length >= 12) score += 25
      if (pwd.length >= 16) score += 15

      // 字符类型评分
      if (/[a-z]/.test(pwd)) score += 10
      if (/[A-Z]/.test(pwd)) score += 10
      if (/[0-9]/.test(pwd)) score += 10
      if (/[^a-zA-Z0-9]/.test(pwd)) score += 15

      let level = 'weak'
      let text = '弱'
      
      if (score >= 80) {
        level = 'very-strong'
        text = '非常强'
      } else if (score >= 60) {
        level = 'strong'  
        text = '强'
      } else if (score >= 40) {
        level = 'medium'
        text = '中等'
      }

      return { level, percentage: Math.min(score, 100), text, score: Math.min(score, 100) }
    })

    // 切换密码可见性
    const togglePasswordVisibility = () => {
      hidePassword.value = !hidePassword.value
    }

    // 复制密码
    const copyPassword = (password = generatedPassword.value) => {
      if (!password) return
      
      navigator.clipboard.writeText(password).then(() => {
        showNotification('密码已复制到剪贴板！', 'success')
      }).catch(() => {
        // 降级方案
        const textArea = document.createElement('textarea')
        textArea.value = password
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('密码已复制到剪贴板！', 'success')
      })
    }

    // 批量生成密码
    const generateBatchPasswords = () => {
      const passwords = []
      for (let i = 0; i < batchCount.value; i++) {
        const chars = getCharacterSet()
        if (!chars) continue

        let password = ''
        for (let j = 0; j < length.value; j++) {
          password += chars[Math.floor(Math.random() * chars.length)]
        }
        passwords.push(password)
      }
      batchPasswords.value = passwords
    }

    // 复制所有密码
    const copyAllPasswords = () => {
      const allPasswords = batchPasswords.value.join('\n')
      copyPassword(allPasswords)
    }

    // 通知函数
    const showNotification = (message, type = 'info') => {
      const notification = document.createElement('div')
      notification.textContent = message
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#3b82f6'};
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

    // 监听选项变化，自动重新生成密码
    watch([options, length, excludeAmbiguous], () => {
      if (generatedPassword.value && hasValidOptions.value) {
        generatePassword()
      }
    }, { deep: true })

    return {
      length,
      options,
      excludeAmbiguous,
      hidePassword,
      generatedPassword,
      batchCount,
      batchPasswords,
      hasValidOptions,
      strength,
      generatePassword,
      togglePasswordVisibility,
      copyPassword,
      generateBatchPasswords,
      copyAllPasswords
    }
  }
}
</script>

<style scoped>
.password-generator {
  max-width: 800px;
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

.length-slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #e5e7eb;
  outline: none;
  margin-bottom: 12px;
}

.length-input {
  display: flex;
  justify-content: center;
}

.number-input {
  width: 80px;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  text-align: center;
  font-size: 14px;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #374151;
}

.checkbox-item input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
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

.generate-btn:hover:not(:disabled) {
  background: #2563eb;
}

.generate-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.result-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.password-result {
  display: flex;
  gap: 8px;
  align-items: center;
}

.password-input {
  flex: 1;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-family: monospace;
  font-size: 14px;
  background: #f9fafb;
}

.password-input.password-hidden {
  -webkit-text-security: disc;
  text-security: disc;
}

.password-actions {
  display: flex;
  gap: 8px;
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

.strength-section {
  margin-top: 16px;
}

.strength-bar {
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.strength-fill.weak { background: #ef4444; }
.strength-fill.medium { background: #f59e0b; }
.strength-fill.strong { background: #10b981; }
.strength-fill.very-strong { background: #059669; }

.strength-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.strength-text.weak { color: #ef4444; }
.strength-text.medium { color: #f59e0b; }
.strength-text.strong { color: #10b981; }
.strength-text.very-strong { color: #059669; }

.batch-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.batch-controls {
  margin-bottom: 16px;
}

.batch-input-group {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 8px;
}

.batch-input {
  width: 120px;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.batch-btn {
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s;
}

.batch-btn:hover:not(:disabled) {
  background: #4f46e5;
}

.batch-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.batch-results {
  margin-top: 16px;
}

.batch-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.copy-all-btn {
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  font-weight: 500;
}

.copy-all-btn:hover {
  background: #059669;
}

.password-list {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  max-height: 300px;
  overflow-y: auto;
}

.password-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
  font-family: monospace;
  font-size: 14px;
}

.password-item:last-child {
  border-bottom: none;
}

.password-text {
  flex: 1;
  color: #374151;
}

.copy-btn {
  background: #8b5cf6;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
}

.copy-btn:hover {
  background: #7c3aed;
}
</style>