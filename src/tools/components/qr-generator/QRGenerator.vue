<template>
  <div class="qr-generator">
    <div class="tool-header">
      <h2>二维码生成器</h2>
      <p>将文本或链接转换为二维码</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="form-group">
        <label>输入内容</label>
        <textarea 
          v-model="inputText" 
          placeholder="请输入要生成二维码的文本、链接或其他内容..."
          class="text-input"
          rows="4"
        ></textarea>
      </div>

      <!-- 快捷输入类型 -->
      <div class="form-group">
        <label>快捷输入</label>
        <div class="quick-types">
          <button @click="setQuickType('text')" class="type-btn" :class="{ active: currentType === 'text' }">
            📝 纯文本
          </button>
          <button @click="setQuickType('url')" class="type-btn" :class="{ active: currentType === 'url' }">
            🔗 网址
          </button>
          <button @click="setQuickType('email')" class="type-btn" :class="{ active: currentType === 'email' }">
            ✉️ 邮箱
          </button>
          <button @click="setQuickType('phone')" class="type-btn" :class="{ active: currentType === 'phone' }">
            📞 电话
          </button>
          <button @click="setQuickType('wifi')" class="type-btn" :class="{ active: currentType === 'wifi' }">
            📶 WiFi
          </button>
        </div>
      </div>

      <!-- WiFi 设置 (当选择WiFi类型时显示) -->
      <div v-if="currentType === 'wifi'" class="wifi-settings">
        <div class="wifi-form">
          <div class="form-row">
            <label>网络名称(SSID)</label>
            <input v-model="wifiSettings.ssid" type="text" placeholder="WiFi名称" class="wifi-input">
          </div>
          <div class="form-row">
            <label>密码</label>
            <input v-model="wifiSettings.password" type="text" placeholder="WiFi密码" class="wifi-input">
          </div>
          <div class="form-row">
            <label>加密类型</label>
            <select v-model="wifiSettings.security" class="wifi-select">
              <option value="WPA">WPA/WPA2</option>
              <option value="WEP">WEP</option>
              <option value="nopass">无密码</option>
            </select>
          </div>
          <div class="form-row">
            <label class="checkbox-label">
              <input v-model="wifiSettings.hidden" type="checkbox">
              隐藏网络
            </label>
          </div>
        </div>
      </div>

      <!-- 生成设置 -->
      <div class="settings-section">
        <div class="settings-grid">
          <div class="setting-item">
            <label>尺寸</label>
            <select v-model="qrSettings.size" class="setting-select">
              <option value="128">128x128</option>
              <option value="256">256x256</option>
              <option value="512">512x512</option>
              <option value="1024">1024x1024</option>
            </select>
          </div>
          
          <div class="setting-item">
            <label>错误纠正级别</label>
            <select v-model="qrSettings.errorCorrectionLevel" class="setting-select">
              <option value="L">低 (L) - 7%</option>
              <option value="M">中 (M) - 15%</option>
              <option value="Q">较高 (Q) - 25%</option>
              <option value="H">高 (H) - 30%</option>
            </select>
          </div>

          <div class="setting-item">
            <label>前景色</label>
            <input v-model="qrSettings.colorDark" type="color" class="color-input">
          </div>

          <div class="setting-item">
            <label>背景色</label>
            <input v-model="qrSettings.colorLight" type="color" class="color-input">
          </div>
        </div>
      </div>

      <!-- 生成按钮 -->
      <div class="form-group">
        <button @click="generateQR" class="generate-btn" :disabled="!inputText.trim()">
          <span class="btn-icon">📱</span>
          生成二维码
        </button>
      </div>

      <!-- 隐藏的canvas用于生成二维码 -->
      <canvas ref="qrCanvas" style="display: none;"></canvas>

      <!-- 生成结果 -->
      <div v-if="qrDataUrl" class="result-section">
        <div class="result-header">
          <label>生成的二维码</label>
          <div class="result-actions">
            <button @click="downloadQR" class="action-btn">
              💾 下载
            </button>
            <button @click="copyQRImage" class="action-btn">
              📋 复制图片
            </button>
          </div>
        </div>
        
        <div class="qr-display">
          <img :src="qrDataUrl" :alt="inputText" class="qr-image">
          <div class="qr-info">
            <p><strong>内容:</strong> {{ displayText }}</p>
            <p><strong>尺寸:</strong> {{ qrSettings.size }}x{{ qrSettings.size }}</p>
            <p><strong>纠错级别:</strong> {{ errorLevelText }}</p>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="help-section">
        <h3>使用说明</h3>
        <ul class="help-list">
          <li><strong>纯文本:</strong> 直接输入要分享的文字内容</li>
          <li><strong>网址:</strong> 输入完整的URL，如: https://www.example.com</li>
          <li><strong>邮箱:</strong> 输入邮箱地址，扫码后可直接发送邮件</li>
          <li><strong>电话:</strong> 输入电话号码，扫码后可直接拨打</li>
          <li><strong>WiFi:</strong> 生成WiFi连接信息，扫码后可直接连接</li>
          <li><strong>错误纠正:</strong> 级别越高，即使二维码部分损坏也能正常识别</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick } from 'vue'
import QRCode from 'qrcode'

export default {
  name: 'QRGenerator',
  setup() {
    const inputText = ref('')
    const currentType = ref('text')
    const qrDataUrl = ref('')
    const qrCanvas = ref(null)
    
    const wifiSettings = ref({
      ssid: '',
      password: '',
      security: 'WPA',
      hidden: false
    })
    
    const qrSettings = ref({
      size: '256',
      errorCorrectionLevel: 'M',
      colorDark: '#000000',
      colorLight: '#ffffff'
    })

    // 错误级别说明
    const errorLevelText = computed(() => {
      const levels = {
        'L': '低 (7%)',
        'M': '中 (15%)',
        'Q': '较高 (25%)',
        'H': '高 (30%)'
      }
      return levels[qrSettings.value.errorCorrectionLevel] || '中 (15%)'
    })

    // 显示文本（截断长文本）
    const displayText = computed(() => {
      const text = getQRContent()
      return text.length > 100 ? text.substring(0, 100) + '...' : text
    })

    // 设置快捷类型
    const setQuickType = (type) => {
      currentType.value = type
      
      // 根据类型设置示例内容
      switch (type) {
        case 'text':
          inputText.value = inputText.value || '这是一段示例文本'
          break
        case 'url':
          inputText.value = inputText.value || 'https://www.example.com'
          break
        case 'email':
          inputText.value = inputText.value || 'mailto:example@email.com?subject=Hello&body=Message'
          break
        case 'phone':
          inputText.value = inputText.value || 'tel:+86-138-0013-8000'
          break
        case 'wifi':
          // WiFi类型不需要在inputText中设置内容
          break
      }
    }

    // 获取二维码内容
    const getQRContent = () => {
      if (currentType.value === 'wifi') {
        const { ssid, password, security, hidden } = wifiSettings.value
        if (!ssid) return ''
        
        // WiFi QR格式: WIFI:T:WPA;S:MyNetwork;P:MyPass;H:false;;
        return `WIFI:T:${security};S:${ssid};P:${password};H:${hidden};;`
      }
      
      return inputText.value
    }

    // 生成二维码
    const generateQR = async () => {
      const content = getQRContent()
      if (!content.trim()) return

      try {
        const options = {
          width: parseInt(qrSettings.value.size),
          errorCorrectionLevel: qrSettings.value.errorCorrectionLevel,
          color: {
            dark: qrSettings.value.colorDark,
            light: qrSettings.value.colorLight
          },
          margin: 2
        }

        // 生成到canvas
        await nextTick()
        if (qrCanvas.value) {
          await QRCode.toCanvas(qrCanvas.value, content, options)
          qrDataUrl.value = qrCanvas.value.toDataURL('image/png')
        }

        showNotification('二维码生成成功！', 'success')
      } catch (error) {
        console.error('生成二维码失败:', error)
        showNotification('生成二维码失败，请检查输入内容', 'error')
      }
    }

    // 下载二维码
    const downloadQR = () => {
      if (!qrDataUrl.value) return

      const link = document.createElement('a')
      link.download = `qrcode-${Date.now()}.png`
      link.href = qrDataUrl.value
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      showNotification('二维码已保存到下载文件夹！', 'success')
    }

    // 复制二维码图片
    const copyQRImage = async () => {
      if (!qrCanvas.value) return

      try {
        qrCanvas.value.toBlob(async (blob) => {
          if (blob) {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ])
            showNotification('二维码图片已复制到剪贴板！', 'success')
          }
        }, 'image/png')
      } catch (error) {
        console.error('复制失败:', error)
        showNotification('复制失败，请手动保存图片', 'error')
      }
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
      inputText,
      currentType,
      qrDataUrl,
      qrCanvas,
      wifiSettings,
      qrSettings,
      errorLevelText,
      displayText,
      setQuickType,
      generateQR,
      downloadQR,
      copyQRImage
    }
  }
}
</script>

<style scoped>
.qr-generator {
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

.text-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  min-height: 100px;
}

.text-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.quick-types {
  display: flex;
  flex-wrap: wrap;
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

.wifi-settings {
  margin: 16px 0;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.wifi-form {
  display: grid;
  gap: 16px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wifi-input, .wifi-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.settings-section {
  margin: 24px 0;
  padding: 16px;
  background: #fafbfc;
  border-radius: 8px;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.setting-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.color-input {
  padding: 4px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  width: 60px;
  height: 40px;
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

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.result-actions {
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

.qr-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #f9fafb;
  border-radius: 8px;
}

.qr-image {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.qr-info {
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}

.qr-info p {
  margin: 4px 0;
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

.help-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.help-list li {
  padding: 8px 0;
  color: #6b7280;
  font-size: 14px;
  border-bottom: 1px solid #f3f4f6;
}

.help-list li:last-child {
  border-bottom: none;
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-types {
    justify-content: center;
  }
  
  .type-btn {
    flex: 1;
    min-width: 120px;
  }
  
  .result-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .result-actions {
    justify-content: center;
  }
}
</style>