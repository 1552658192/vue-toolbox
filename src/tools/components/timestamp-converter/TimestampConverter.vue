<template>
  <div class="timestamp-converter">
    <h2 class="tool-title">时间戳转换工具</h2>
    
    <div class="current-time-section">
      <div class="current-time-card">
        <h3>当前时间</h3>
        <div class="time-display">
          <div class="time-item">
            <span class="label">当前时间戳（秒）：</span>
            <span class="value">{{ currentTimestampSeconds }}</span>
            <button @click="copyToClipboard(currentTimestampSeconds)" class="copy-small-btn">复制</button>
          </div>
          <div class="time-item">
            <span class="label">当前时间戳（毫秒）：</span>
            <span class="value">{{ currentTimestampMillis }}</span>
            <button @click="copyToClipboard(currentTimestampMillis)" class="copy-small-btn">复制</button>
          </div>
          <div class="time-item">
            <span class="label">当前时间：</span>
            <span class="value">{{ currentDateTimeString }}</span>
            <button @click="copyToClipboard(currentDateTimeString)" class="copy-small-btn">复制</button>
          </div>
        </div>
      </div>
    </div>

    <div class="converter-container">
      <div class="timestamp-to-date-section">
        <div class="section-header">
          <h3>时间戳转日期时间</h3>
        </div>
        <div class="input-group">
          <input
            v-model="inputTimestamp"
            type="text"
            placeholder="输入时间戳（支持秒或毫秒）"
            class="timestamp-input"
            @input="convertTimestampToDate"
          />
          <div class="unit-selector">
            <label>
              <input v-model="timestampUnit" value="seconds" type="radio" />
              秒
            </label>
            <label>
              <input v-model="timestampUnit" value="milliseconds" type="radio" />
              毫秒
            </label>
          </div>
        </div>
        <div class="result-section">
          <div class="result-item">
            <span class="label">本地时间：</span>
            <span class="value">{{ convertedLocalTime }}</span>
          </div>
          <div class="result-item">
            <span class="label">UTC时间：</span>
            <span class="value">{{ convertedUtcTime }}</span>
          </div>
          <div class="result-item">
            <span class="label">ISO字符串：</span>
            <span class="value">{{ convertedIsoString }}</span>
          </div>
        </div>
      </div>

      <div class="date-to-timestamp-section">
        <div class="section-header">
          <h3>日期时间转时间戳</h3>
        </div>
        <div class="input-group">
          <input
            v-model="inputDateTime"
            type="datetime-local"
            class="datetime-input"
            @input="convertDateToTimestamp"
          />
          <button @click="setCurrentDateTime" class="current-btn">当前时间</button>
        </div>
        <div class="result-section">
          <div class="result-item">
            <span class="label">时间戳（秒）：</span>
            <span class="value">{{ convertedTimestampSeconds }}</span>
            <button @click="copyToClipboard(convertedTimestampSeconds)" class="copy-small-btn">复制</button>
          </div>
          <div class="result-item">
            <span class="label">时间戳（毫秒）：</span>
            <span class="value">{{ convertedTimestampMillis }}</span>
            <button @click="copyToClipboard(convertedTimestampMillis)" class="copy-small-btn">复制</button>
          </div>
        </div>
      </div>
    </div>

    <div class="quick-actions-section">
      <div class="quick-actions-card">
        <h3>快捷操作</h3>
        <div class="quick-buttons">
          <button @click="loadQuickTimestamp('1hour')" class="quick-btn">1小时后</button>
          <button @click="loadQuickTimestamp('1day')" class="quick-btn">1天后</button>
          <button @click="loadQuickTimestamp('1week')" class="quick-btn">1周后</button>
          <button @click="loadQuickTimestamp('1month')" class="quick-btn">1月后</button>
          <button @click="loadQuickTimestamp('-1hour')" class="quick-btn">1小时前</button>
          <button @click="loadQuickTimestamp('-1day')" class="quick-btn">1天前</button>
          <button @click="loadQuickTimestamp('-1week')" class="quick-btn">1周前</button>
          <button @click="loadQuickTimestamp('-1month')" class="quick-btn">1月前</button>
        </div>
      </div>
    </div>

    <div v-if="statusMessage" class="status-message" :class="statusType">
      {{ statusMessage }}
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'

export default {
  name: 'TimestampConverter',
  setup() {
    const currentTimestampSeconds = ref(0)
    const currentTimestampMillis = ref(0)
    const currentDateTimeString = ref('')
    
    const inputTimestamp = ref('')
    const timestampUnit = ref('seconds')
    const convertedLocalTime = ref('')
    const convertedUtcTime = ref('')
    const convertedIsoString = ref('')
    
    const inputDateTime = ref('')
    const convertedTimestampSeconds = ref('')
    const convertedTimestampMillis = ref('')
    
    const statusMessage = ref('')
    const statusType = ref('')
    
    let timeInterval = null

    const updateCurrentTime = () => {
      const now = new Date()
      currentTimestampSeconds.value = Math.floor(now.getTime() / 1000)
      currentTimestampMillis.value = now.getTime()
      currentDateTimeString.value = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }

    const convertTimestampToDate = () => {
      if (!inputTimestamp.value) {
        convertedLocalTime.value = ''
        convertedUtcTime.value = ''
        convertedIsoString.value = ''
        return
      }

      try {
        let timestamp = parseInt(inputTimestamp.value)
        if (isNaN(timestamp)) {
          throw new Error('无效的时间戳')
        }

        // 根据选择的单位进行转换
        if (timestampUnit.value === 'seconds') {
          timestamp = timestamp * 1000
        }

        const date = new Date(timestamp)
        
        if (isNaN(date.getTime())) {
          throw new Error('无效的时间戳')
        }

        convertedLocalTime.value = date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
        
        convertedUtcTime.value = date.toUTCString()
        convertedIsoString.value = date.toISOString()
        
        statusMessage.value = ''
      } catch (error) {
        convertedLocalTime.value = ''
        convertedUtcTime.value = ''
        convertedIsoString.value = ''
        statusMessage.value = `转换失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const convertDateToTimestamp = () => {
      if (!inputDateTime.value) {
        convertedTimestampSeconds.value = ''
        convertedTimestampMillis.value = ''
        return
      }

      try {
        const date = new Date(inputDateTime.value)
        
        if (isNaN(date.getTime())) {
          throw new Error('无效的日期时间')
        }

        const timestamp = date.getTime()
        convertedTimestampSeconds.value = Math.floor(timestamp / 1000).toString()
        convertedTimestampMillis.value = timestamp.toString()
        
        statusMessage.value = ''
      } catch (error) {
        convertedTimestampSeconds.value = ''
        convertedTimestampMillis.value = ''
        statusMessage.value = `转换失败: ${error.message}`
        statusType.value = 'error'
      }
    }

    const setCurrentDateTime = () => {
      const now = new Date()
      // 格式化为 datetime-local 需要的格式
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      
      inputDateTime.value = `${year}-${month}-${day}T${hours}:${minutes}`
      convertDateToTimestamp()
    }

    const loadQuickTimestamp = (timeOffset) => {
      const now = new Date()
      let targetDate = new Date(now)

      switch (timeOffset) {
        case '1hour':
          targetDate.setHours(targetDate.getHours() + 1)
          break
        case '1day':
          targetDate.setDate(targetDate.getDate() + 1)
          break
        case '1week':
          targetDate.setDate(targetDate.getDate() + 7)
          break
        case '1month':
          targetDate.setMonth(targetDate.getMonth() + 1)
          break
        case '-1hour':
          targetDate.setHours(targetDate.getHours() - 1)
          break
        case '-1day':
          targetDate.setDate(targetDate.getDate() - 1)
          break
        case '-1week':
          targetDate.setDate(targetDate.getDate() - 7)
          break
        case '-1month':
          targetDate.setMonth(targetDate.getMonth() - 1)
          break
      }

      const timestamp = Math.floor(targetDate.getTime() / 1000)
      inputTimestamp.value = timestamp.toString()
      timestampUnit.value = 'seconds'
      convertTimestampToDate()
    }

    const copyToClipboard = async (text) => {
      try {
        await navigator.clipboard.writeText(text.toString())
        statusMessage.value = '已复制到剪贴板'
        statusType.value = 'success'
        setTimeout(() => {
          statusMessage.value = ''
        }, 2000)
      } catch (error) {
        statusMessage.value = '复制失败'
        statusType.value = 'error'
      }
    }

    onMounted(() => {
      updateCurrentTime()
      timeInterval = setInterval(updateCurrentTime, 1000)
    })

    onUnmounted(() => {
      if (timeInterval) {
        clearInterval(timeInterval)
      }
    })

    return {
      currentTimestampSeconds,
      currentTimestampMillis,
      currentDateTimeString,
      inputTimestamp,
      timestampUnit,
      convertedLocalTime,
      convertedUtcTime,
      convertedIsoString,
      inputDateTime,
      convertedTimestampSeconds,
      convertedTimestampMillis,
      statusMessage,
      statusType,
      convertTimestampToDate,
      convertDateToTimestamp,
      setCurrentDateTime,
      loadQuickTimestamp,
      copyToClipboard
    }
  }
}
</script>

<style scoped>
.timestamp-converter {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.tool-title {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.current-time-section {
  margin-bottom: 30px;
}

.current-time-card, .quick-actions-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.current-time-card h3, .quick-actions-card h3 {
  margin: 0 0 15px 0;
  color: #495057;
  text-align: center;
}

.time-display {
  display: grid;
  gap: 10px;
}

.time-item, .result-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background-color: white;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.label {
  font-weight: 500;
  color: #495057;
  min-width: 120px;
}

.value {
  flex: 1;
  font-family: 'Consolas', 'Monaco', monospace;
  color: #007bff;
  font-weight: 500;
}

.copy-small-btn {
  background-color: #6c757d;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
}

.copy-small-btn:hover {
  background-color: #5a6268;
}

.converter-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

.timestamp-to-date-section, .date-to-timestamp-section {
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.section-header {
  margin-bottom: 15px;
}

.section-header h3 {
  margin: 0;
  color: #495057;
}

.input-group {
  margin-bottom: 20px;
}

.timestamp-input, .datetime-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 10px;
}

.timestamp-input:focus, .datetime-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.unit-selector {
  display: flex;
  gap: 15px;
}

.unit-selector label {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  font-size: 14px;
}

.current-btn {
  background-color: #17a2b8;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-top: 10px;
}

.current-btn:hover {
  background-color: #138496;
}

.result-section {
  display: grid;
  gap: 8px;
}

.quick-actions-section {
  margin-bottom: 20px;
}

.quick-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 10px;
}

.quick-btn {
  background-color: #ffc107;
  color: #212529;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: background-color 0.2s;
}

.quick-btn:hover {
  background-color: #e0a800;
}

.status-message {
  text-align: center;
  padding: 10px;
  border-radius: 4px;
  font-weight: 500;
  margin-top: 15px;
}

.status-message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

@media (max-width: 768px) {
  .converter-container {
    grid-template-columns: 1fr;
  }
  
  .quick-buttons {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .time-item, .result-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .label {
    min-width: auto;
  }
}
</style>