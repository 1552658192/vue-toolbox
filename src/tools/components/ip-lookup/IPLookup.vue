<template>
  <div class="ip-lookup">
    <div class="tool-header">
      <h2>IP地址查询</h2>
      <p>查询IP地址的地理位置、ISP信息和网络详情</p>
    </div>

    <div class="tool-content">
      <!-- IP输入区域 -->
      <div class="form-group">
        <label>IP地址或域名</label>
        <div class="input-section">
          <div class="input-row">
            <input 
              v-model="inputValue" 
              type="text" 
              placeholder="输入IP地址或域名，如: 8.8.8.8 或 google.com"
              class="ip-input"
              @keyup.enter="lookupIP"
            >
            <button @click="lookupIP" class="lookup-btn" :disabled="!inputValue.trim() || loading">
              <span v-if="loading" class="loading-spinner">🔄</span>
              <span v-else class="btn-icon">🔍</span>
              {{ loading ? '查询中...' : '查询' }}
            </button>
          </div>
          <div class="quick-actions">
            <button @click="getMyIP" class="quick-btn" :disabled="loading">
              🌐 查询我的IP
            </button>
            <button @click="inputValue = '8.8.8.8'" class="quick-btn">
              📝 Google DNS
            </button>
            <button @click="inputValue = '1.1.1.1'" class="quick-btn">
              📝 Cloudflare DNS
            </button>
            <button @click="inputValue = 'github.com'" class="quick-btn">
              📝 GitHub
            </button>
          </div>
        </div>
      </div>

      <!-- 查询结果 -->
      <div v-if="lookupResult" class="result-section">
        <div class="result-header">
          <div class="result-title">
            <h3>查询结果</h3>
            <div class="result-meta">
              <span class="query-ip">{{ lookupResult.query || inputValue }}</span>
              <span class="query-time">查询时间: {{ formatTime(lookupResult.timestamp) }}</span>
            </div>
          </div>
          <div class="result-actions">
            <button @click="copyResult" class="action-btn">
              📋 复制结果
            </button>
            <button @click="exportResult" class="action-btn">
              📄 导出JSON
            </button>
          </div>
        </div>

        <!-- 基本信息 -->
        <div class="info-section">
          <div class="info-grid">
            <div class="info-card">
              <div class="card-header">
                <span class="card-icon">🌍</span>
                <h4>地理位置</h4>
              </div>
              <div class="info-list">
                <div class="info-item">
                  <span class="info-label">国家:</span>
                  <span class="info-value">
                    {{ lookupResult.country || 'N/A' }}
                    <span v-if="lookupResult.countryCode" class="country-flag">
                      {{ getCountryFlag(lookupResult.countryCode) }}
                    </span>
                  </span>
                </div>
                <div class="info-item">
                  <span class="info-label">地区:</span>
                  <span class="info-value">{{ lookupResult.regionName || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">城市:</span>
                  <span class="info-value">{{ lookupResult.city || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">邮编:</span>
                  <span class="info-value">{{ lookupResult.zip || 'N/A' }}</span>
                </div>
                <div v-if="lookupResult.lat && lookupResult.lon" class="info-item">
                  <span class="info-label">坐标:</span>
                  <span class="info-value coordinates">
                    {{ lookupResult.lat }}, {{ lookupResult.lon }}
                    <button @click="openMap" class="map-btn" title="在地图中查看">🗺️</button>
                  </span>
                </div>
              </div>
            </div>

            <div class="info-card">
              <div class="card-header">
                <span class="card-icon">🏢</span>
                <h4>网络信息</h4>
              </div>
              <div class="info-list">
                <div class="info-item">
                  <span class="info-label">ISP:</span>
                  <span class="info-value">{{ lookupResult.isp || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">组织:</span>
                  <span class="info-value">{{ lookupResult.org || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">AS号:</span>
                  <span class="info-value">{{ lookupResult.as || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">时区:</span>
                  <span class="info-value">{{ lookupResult.timezone || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">代理:</span>
                  <span class="info-value" :class="{ 'proxy-detected': lookupResult.proxy }">
                    {{ lookupResult.proxy ? '是' : '否' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 详细技术信息 -->
        <div class="tech-section">
          <h4>技术详情</h4>
          <div class="tech-grid">
            <div class="tech-item">
              <span class="tech-label">IP版本:</span>
              <span class="tech-value">{{ getIPVersion(lookupResult.query) }}</span>
            </div>
            <div class="tech-item">
              <span class="tech-label">IP类型:</span>
              <span class="tech-value">{{ getIPType(lookupResult.query) }}</span>
            </div>
            <div class="tech-item">
              <span class="tech-label">反向DNS:</span>
              <span class="tech-value">{{ lookupResult.reverse || 'N/A' }}</span>
            </div>
            <div class="tech-item">
              <span class="tech-label">移动网络:</span>
              <span class="tech-value">{{ lookupResult.mobile ? '是' : '否' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 错误信息 -->
      <div v-if="error" class="error-section">
        <div class="error-content">
          <span class="error-icon">❌</span>
          <div class="error-text">
            <h4>查询失败</h4>
            <p>{{ error }}</p>
          </div>
        </div>
      </div>

      <!-- 查询历史 -->
      <div v-if="queryHistory.length > 0" class="history-section">
        <div class="history-header">
          <h3>查询历史</h3>
          <button @click="clearHistory" class="clear-history-btn">
            🗑️ 清空历史
          </button>
        </div>
        <div class="history-list">
          <div 
            v-for="(item, index) in queryHistory" 
            :key="index" 
            class="history-item"
            @click="selectHistoryItem(item)"
          >
            <div class="history-info">
              <span class="history-ip">{{ item.input }}</span>
              <span class="history-location">
                {{ item.result?.city || 'N/A' }}, {{ item.result?.country || 'N/A' }}
              </span>
            </div>
            <div class="history-meta">
              <span class="history-time">{{ formatTime(item.timestamp) }}</span>
              <button @click.stop="removeHistoryItem(index)" class="remove-btn">×</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 工具说明 -->
      <div class="help-section">
        <h3>使用说明</h3>
        <div class="help-content">
          <div class="help-grid">
            <div class="help-item">
              <h4>支持的查询类型:</h4>
              <ul>
                <li><strong>IPv4地址:</strong> 如 192.168.1.1</li>
                <li><strong>IPv6地址:</strong> 如 2001:4860:4860::8888</li>
                <li><strong>域名:</strong> 如 google.com</li>
                <li><strong>子域名:</strong> 如 www.github.com</li>
              </ul>
            </div>
            <div class="help-item">
              <h4>查询信息包括:</h4>
              <ul>
                <li>地理位置（国家、城市、坐标）</li>
                <li>网络服务提供商（ISP）信息</li>
                <li>组织和AS（自治系统）信息</li>
                <li>代理和移动网络检测</li>
              </ul>
            </div>
          </div>
          
          <div class="privacy-notice">
            <h4>隐私说明:</h4>
            <p>本工具使用第三方API进行IP查询，查询的IP地址可能会被记录。请勿查询敏感或私密的IP地址。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'

export default {
  name: 'IPLookup',
  setup() {
    const inputValue = ref('')
    const loading = ref(false)
    const lookupResult = ref(null)
    const error = ref('')
    const queryHistory = ref([])

    // 从localStorage加载历史记录
    onMounted(() => {
      const saved = localStorage.getItem('ip-lookup-history')
      if (saved) {
        try {
          queryHistory.value = JSON.parse(saved)
        } catch (e) {
          console.error('Failed to load history:', e)
        }
      }
    })

    // 保存历史记录到localStorage
    const saveHistory = () => {
      localStorage.setItem('ip-lookup-history', JSON.stringify(queryHistory.value))
    }

    // 查询IP地址
    const lookupIP = async () => {
      const input = inputValue.value.trim()
      if (!input) return

      loading.value = true
      error.value = ''
      lookupResult.value = null

      try {
        // 使用免费的ip-api.com服务
        const response = await fetch(`http://ip-api.com/json/${encodeURIComponent(input)}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query,proxy,mobile,reverse`)
        const data = await response.json()

        if (data.status === 'success') {
          const result = {
            ...data,
            timestamp: Date.now()
          }
          
          lookupResult.value = result
          
          // 添加到历史记录
          const historyItem = {
            input: input,
            result: result,
            timestamp: Date.now()
          }
          
          // 避免重复记录
          const existingIndex = queryHistory.value.findIndex(item => item.input === input)
          if (existingIndex !== -1) {
            queryHistory.value.splice(existingIndex, 1)
          }
          
          queryHistory.value.unshift(historyItem)
          
          // 限制历史记录数量
          if (queryHistory.value.length > 20) {
            queryHistory.value = queryHistory.value.slice(0, 20)
          }
          
          saveHistory()
          
        } else {
          error.value = data.message || '查询失败，请检查输入的IP地址或域名'
        }
      } catch (err) {
        console.error('Lookup error:', err)
        error.value = '网络请求失败，请检查网络连接或稍后重试'
      } finally {
        loading.value = false
      }
    }

    // 获取我的IP地址
    const getMyIP = async () => {
      loading.value = true
      error.value = ''
      
      try {
        const response = await fetch('http://ip-api.com/json?fields=query')
        const data = await response.json()
        
        if (data.query) {
          inputValue.value = data.query
          await lookupIP()
        } else {
          error.value = '无法获取您的IP地址'
        }
      } catch (err) {
        console.error('Get my IP error:', err)
        error.value = '获取IP地址失败'
      } finally {
        loading.value = false
      }
    }

    // 获取IP版本
    const getIPVersion = (ip) => {
      if (!ip) return 'N/A'
      return ip.includes(':') ? 'IPv6' : 'IPv4'
    }

    // 获取IP类型
    const getIPType = (ip) => {
      if (!ip) return 'N/A'
      
      if (ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
        return '私有地址'
      } else if (ip.startsWith('127.')) {
        return '本地地址'
      } else {
        return '公有地址'
      }
    }

    // 获取国家旗帜
    const getCountryFlag = (countryCode) => {
      if (!countryCode) return ''
      
      // 将国家代码转换为旗帜emoji
      const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map(char => 127397 + char.charCodeAt())
      
      return String.fromCodePoint(...codePoints)
    }

    // 格式化时间
    const formatTime = (timestamp) => {
      return new Date(timestamp).toLocaleString()
    }

    // 在地图中打开
    const openMap = () => {
      if (lookupResult.value?.lat && lookupResult.value?.lon) {
        const { lat, lon } = lookupResult.value
        const url = `https://www.google.com/maps?q=${lat},${lon}`
        window.open(url, '_blank')
      }
    }

    // 复制结果
    const copyResult = () => {
      if (!lookupResult.value) return
      
      const result = lookupResult.value
      const text = `IP查询结果
IP地址: ${result.query}
国家: ${result.country || 'N/A'}
地区: ${result.regionName || 'N/A'}  
城市: ${result.city || 'N/A'}
ISP: ${result.isp || 'N/A'}
组织: ${result.org || 'N/A'}
坐标: ${result.lat || 'N/A'}, ${result.lon || 'N/A'}
时区: ${result.timezone || 'N/A'}
查询时间: ${formatTime(result.timestamp)}`

      navigator.clipboard.writeText(text).then(() => {
        showNotification('查询结果已复制到剪贴板！', 'success')
      }).catch(() => {
        const textArea = document.createElement('textarea')
        textArea.value = text
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('查询结果已复制到剪贴板！', 'success')
      })
    }

    // 导出结果为JSON
    const exportResult = () => {
      if (!lookupResult.value) return

      const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')
      const filename = `ip-lookup-${lookupResult.value.query}-${timestamp}.json`
      
      const exportData = {
        query: inputValue.value,
        result: lookupResult.value,
        exportTime: new Date().toISOString()
      }
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
        type: 'application/json;charset=utf-8' 
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showNotification('查询结果已导出！', 'success')
    }

    // 选择历史记录项
    const selectHistoryItem = (item) => {
      inputValue.value = item.input
      lookupResult.value = item.result
      error.value = ''
    }

    // 删除历史记录项
    const removeHistoryItem = (index) => {
      queryHistory.value.splice(index, 1)
      saveHistory()
    }

    // 清空历史记录
    const clearHistory = () => {
      queryHistory.value = []
      saveHistory()
      showNotification('历史记录已清空', 'info')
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
      inputValue,
      loading,
      lookupResult,
      error,
      queryHistory,
      lookupIP,
      getMyIP,
      getIPVersion,
      getIPType,
      getCountryFlag,
      formatTime,
      openMap,
      copyResult,
      exportResult,
      selectHistoryItem,
      removeHistoryItem,
      clearHistory
    }
  }
}
</script>

<style scoped>
.ip-lookup {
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

.input-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-row {
  display: flex;
  gap: 12px;
  align-items: stretch;
}

.ip-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;
  font-family: monospace;
}

.ip-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.lookup-btn {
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
  transition: all 0.2s;
  white-space: nowrap;
}

.lookup-btn:hover:not(:disabled) {
  background: #2563eb;
}

.lookup-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.quick-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  white-space: nowrap;
}

.quick-btn:hover:not(:disabled) {
  background: #e5e7eb;
}

.quick-btn:disabled {
  opacity: 0.5;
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
  align-items: flex-start;
  margin-bottom: 24px;
  gap: 16px;
}

.result-title h3 {
  margin: 0 0 8px 0;
  color: #374151;
  font-size: 18px;
  font-weight: 600;
}

.result-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.query-ip {
  font-family: monospace;
  font-size: 16px;
  font-weight: 600;
  color: #3b82f6;
}

.query-time {
  font-size: 12px;
  color: #6b7280;
}

.result-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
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
  white-space: nowrap;
}

.action-btn:hover {
  background: #374151;
}

.info-section {
  margin-bottom: 24px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
}

.info-card {
  background: #f8fafc;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e2e8f0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.card-icon {
  font-size: 20px;
}

.card-header h4 {
  margin: 0;
  color: #374151;
  font-size: 16px;
  font-weight: 600;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #6b7280;
  min-width: 60px;
}

.info-value {
  color: #374151;
  font-weight: 500;
  text-align: right;
  display: flex;
  align-items: center;
  gap: 6px;
}

.country-flag {
  font-size: 18px;
}

.coordinates {
  font-family: monospace;
  font-size: 13px;
}

.map-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.map-btn:hover {
  background: rgba(59, 130, 246, 0.1);
}

.proxy-detected {
  color: #ef4444 !important;
  font-weight: 600;
}

.tech-section {
  background: #f9fafb;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e5e7eb;
}

.tech-section h4 {
  margin: 0 0 16px 0;
  color: #374151;
  font-size: 16px;
  font-weight: 600;
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.tech-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.tech-label {
  font-weight: 500;
  color: #6b7280;
}

.tech-value {
  color: #374151;
  font-weight: 500;
  font-family: monospace;
  font-size: 13px;
}

.error-section {
  margin-top: 24px;
  padding: 20px;
  background: #fee2e2;
  border: 1px solid #ef4444;
  border-radius: 8px;
}

.error-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.error-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.error-text h4 {
  margin: 0 0 4px 0;
  color: #dc2626;
  font-size: 16px;
}

.error-text p {
  margin: 0;
  color: #7f1d1d;
  font-size: 14px;
}

.history-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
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

.clear-history-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.clear-history-btn:hover {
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

.history-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.history-ip {
  font-family: monospace;
  font-weight: 600;
  color: #374151;
}

.history-location {
  font-size: 12px;
  color: #6b7280;
}

.history-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.history-time {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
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

.privacy-notice {
  background: #fef3cd;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  padding: 16px;
}

.privacy-notice h4 {
  color: #92400e;
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.privacy-notice p {
  color: #78350f;
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .input-row {
    flex-direction: column;
  }
  
  .result-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .result-actions {
    justify-content: center;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .tech-grid {
    grid-template-columns: 1fr;
  }
  
  .help-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions {
    justify-content: center;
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