<template>
  <div class="regex-tester">
    <h2 class="tool-title">正则表达式测试工具</h2>
    
    <div class="tester-container">
      <div class="regex-input-section">
        <div class="section-header">
          <h3>正则表达式</h3>
          <div class="regex-actions">
            <button @click="clearRegex" class="clear-btn">清空</button>
          </div>
        </div>
        <div class="regex-input-wrapper">
          <span class="regex-delimiter">/</span>
          <input
            v-model="regexPattern"
            type="text"
            placeholder="输入正则表达式模式..."
            class="regex-input"
            @input="testRegex"
          />
          <span class="regex-delimiter">/</span>
          <input
            v-model="regexFlags"
            type="text"
            placeholder="flags"
            class="flags-input"
            maxlength="5"
            @input="testRegex"
          />
        </div>
        <div class="flags-helper">
          <span class="helper-text">常用标志：</span>
          <label v-for="flag in availableFlags" :key="flag.value">
            <input
              :value="flag.value"
              type="checkbox"
              :checked="regexFlags.includes(flag.value)"
              @change="toggleFlag(flag.value)"
            />
            {{ flag.label }}
          </label>
        </div>
      </div>

      <div class="test-text-section">
        <div class="section-header">
          <h3>测试文本</h3>
          <div class="text-actions">
            <button @click="loadSampleText" class="sample-btn">示例文本</button>
            <button @click="clearTestText" class="clear-btn">清空</button>
          </div>
        </div>
        <textarea
          v-model="testText"
          placeholder="输入要测试的文本..."
          class="test-text-input"
          rows="8"
          @input="testRegex"
        ></textarea>
      </div>
    </div>

    <div class="results-section">
      <div class="results-header">
        <h3>测试结果</h3>
        <div class="match-info">
          <span v-if="matchCount >= 0" :class="['match-count', matchCount > 0 ? 'has-matches' : 'no-matches']">
            {{ matchCount > 0 ? `找到 ${matchCount} 个匹配项` : '无匹配项' }}
          </span>
          <span v-if="errorMessage" class="error-message">{{ errorMessage }}</span>
        </div>
      </div>
      
      <div v-if="matchCount > 0" class="matches-container">
        <div class="highlighted-text">
          <h4>高亮显示</h4>
          <div class="text-display" v-html="highlightedText"></div>
        </div>
        
        <div class="matches-list">
          <h4>匹配详情</h4>
          <div class="match-item" v-for="(match, index) in matches" :key="index">
            <div class="match-header">
              <span class="match-index">匹配 {{ index + 1 }}</span>
              <span class="match-position">位置: {{ match.index }} - {{ match.index + match[0].length - 1 }}</span>
            </div>
            <div class="match-content">
              <div class="match-text">
                <strong>匹配文本:</strong> <code>{{ match[0] }}</code>
              </div>
              <div v-if="match.length > 1" class="capture-groups">
                <strong>捕获组:</strong>
                <ul>
                  <li v-for="(group, groupIndex) in match.slice(1)" :key="groupIndex">
                    组 {{ groupIndex + 1 }}: <code>{{ group || '(未匹配)' }}</code>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="quick-patterns-section">
      <div class="patterns-card">
        <h3>常用正则模式</h3>
        <div class="patterns-grid">
          <div class="pattern-item" v-for="pattern in commonPatterns" :key="pattern.name">
            <div class="pattern-info">
              <strong>{{ pattern.name }}</strong>
              <code>{{ pattern.regex }}</code>
              <span class="pattern-desc">{{ pattern.description }}</span>
            </div>
            <button @click="loadPattern(pattern)" class="load-pattern-btn">使用</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'RegexTester',
  setup() {
    const regexPattern = ref('')
    const regexFlags = ref('')
    const testText = ref('')
    const errorMessage = ref('')
    const matches = ref([])

    const availableFlags = [
      { value: 'g', label: 'g (全局)' },
      { value: 'i', label: 'i (忽略大小写)' },
      { value: 'm', label: 'm (多行)' },
      { value: 's', label: 's (单行)' },
      { value: 'u', label: 'u (Unicode)' }
    ]

    const commonPatterns = [
      {
        name: '邮箱地址',
        regex: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}',
        flags: 'g',
        description: '匹配常见的邮箱地址格式'
      },
      {
        name: '手机号码',
        regex: '1[3-9]\\d{9}',
        flags: 'g',
        description: '匹配中国大陆手机号'
      },
      {
        name: 'URL链接',
        regex: 'https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)',
        flags: 'g',
        description: '匹配HTTP/HTTPS链接'
      },
      {
        name: 'IP地址',
        regex: '(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)',
        flags: 'g',
        description: '匹配IPv4地址'
      },
      {
        name: '中文字符',
        regex: '[\\u4e00-\\u9fa5]+',
        flags: 'g',
        description: '匹配中文字符'
      },
      {
        name: '日期格式',
        regex: '\\d{4}-\\d{2}-\\d{2}',
        flags: 'g',
        description: '匹配YYYY-MM-DD格式日期'
      },
      {
        name: '数字',
        regex: '-?\\d+(\\.\\d+)?',
        flags: 'g',
        description: '匹配整数和小数'
      },
      {
        name: '十六进制颜色',
        regex: '#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})',
        flags: 'g',
        description: '匹配十六进制颜色代码'
      }
    ]

    const matchCount = computed(() => {
      return matches.value.length
    })

    const highlightedText = computed(() => {
      if (!testText.value || matches.value.length === 0) {
        return testText.value || ''
      }

      let result = testText.value
      let offset = 0

      // 按位置排序匹配项
      const sortedMatches = [...matches.value].sort((a, b) => a.index - b.index)

      sortedMatches.forEach((match) => {
        const start = match.index + offset
        const end = start + match[0].length
        const highlighted = `<mark class="regex-match">${match[0]}</mark>`
        result = result.slice(0, start) + highlighted + result.slice(end)
        offset += highlighted.length - match[0].length
      })

      return result.replace(/\n/g, '<br>')
    })

    const testRegex = () => {
      errorMessage.value = ''
      matches.value = []

      if (!regexPattern.value || !testText.value) {
        return
      }

      try {
        const regex = new RegExp(regexPattern.value, regexFlags.value)
        const allMatches = []
        
        if (regexFlags.value.includes('g')) {
          let match
          while ((match = regex.exec(testText.value)) !== null) {
            allMatches.push(match)
            // 防止无限循环
            if (match.index === regex.lastIndex) {
              regex.lastIndex++
            }
          }
        } else {
          const match = regex.exec(testText.value)
          if (match) {
            allMatches.push(match)
          }
        }

        matches.value = allMatches
      } catch (error) {
        errorMessage.value = `正则表达式错误: ${error.message}`
      }
    }

    const toggleFlag = (flag) => {
      if (regexFlags.value.includes(flag)) {
        regexFlags.value = regexFlags.value.replace(flag, '')
      } else {
        regexFlags.value += flag
      }
      testRegex()
    }

    const loadPattern = (pattern) => {
      regexPattern.value = pattern.regex
      regexFlags.value = pattern.flags || ''
      testRegex()
    }

    const loadSampleText = () => {
      testText.value = `Hello World! 
我的邮箱是 user@example.com 和 test.email+tag@domain.co.uk
手机号码：13812345678、15987654321
网站：https://www.example.com 和 http://test.org/path?param=value
IP地址：192.168.1.1、10.0.0.1
日期：2023-12-25、2024-01-01
颜色：#FF0000、#00ff00、#BLUE123（无效）
数字：123、-45.67、3.14159`
      testRegex()
    }

    const clearRegex = () => {
      regexPattern.value = ''
      regexFlags.value = ''
      matches.value = []
      errorMessage.value = ''
    }

    const clearTestText = () => {
      testText.value = ''
      matches.value = []
      errorMessage.value = ''
    }

    return {
      regexPattern,
      regexFlags,
      testText,
      errorMessage,
      matches,
      matchCount,
      highlightedText,
      availableFlags,
      commonPatterns,
      testRegex,
      toggleFlag,
      loadPattern,
      loadSampleText,
      clearRegex,
      clearTestText
    }
  }
}
</script>

<style scoped>
.regex-tester {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.tool-title {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.tester-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.regex-input-section, .test-text-section {
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-header h3 {
  margin: 0;
  color: #495057;
}

.regex-actions, .text-actions {
  display: flex;
  gap: 10px;
}

.clear-btn, .sample-btn {
  background-color: #6c757d;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.sample-btn {
  background-color: #17a2b8;
}

.clear-btn:hover, .sample-btn:hover {
  opacity: 0.8;
}

.regex-input-wrapper {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 0 8px;
  margin-bottom: 15px;
}

.regex-delimiter {
  color: #007bff;
  font-weight: bold;
  font-size: 18px;
}

.regex-input {
  flex: 1;
  border: none;
  padding: 10px 8px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
}

.flags-input {
  width: 50px;
  border: none;
  padding: 10px 4px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  text-align: center;
}

.regex-input:focus, .flags-input:focus {
  outline: none;
}

.regex-input-wrapper:focus-within {
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.flags-helper {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  font-size: 13px;
}

.helper-text {
  color: #6c757d;
  font-weight: 500;
}

.flags-helper label {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #495057;
}

.test-text-input {
  width: 100%;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 12px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.4;
  resize: vertical;
}

.test-text-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.results-section {
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.results-header h3 {
  margin: 0;
  color: #495057;
}

.match-info {
  display: flex;
  gap: 15px;
  align-items: center;
}

.match-count {
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 4px;
}

.match-count.has-matches {
  background-color: #d4edda;
  color: #155724;
}

.match-count.no-matches {
  background-color: #f8d7da;
  color: #721c24;
}

.error-message {
  color: #dc3545;
  font-weight: 500;
}

.matches-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.highlighted-text, .matches-list {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  padding: 15px;
}

.highlighted-text h4, .matches-list h4 {
  margin: 0 0 15px 0;
  color: #495057;
  font-size: 16px;
}

.text-display {
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

:deep(.regex-match) {
  background-color: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 2px;
  padding: 1px 2px;
}

.match-item {
  background-color: white;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  padding: 12px;
  margin-bottom: 10px;
}

.match-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
}

.match-index {
  font-weight: 600;
  color: #007bff;
}

.match-position {
  color: #6c757d;
}

.match-content {
  font-size: 14px;
}

.match-text {
  margin-bottom: 8px;
}

.match-text code {
  background-color: #f8f9fa;
  padding: 2px 6px;
  border-radius: 3px;
  border: 1px solid #e9ecef;
}

.capture-groups ul {
  margin: 5px 0 0 20px;
  padding: 0;
}

.capture-groups li {
  margin-bottom: 4px;
}

.patterns-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.patterns-card h3 {
  margin: 0 0 20px 0;
  color: #495057;
}

.patterns-grid {
  display: grid;
  gap: 15px;
}

.pattern-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: white;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  padding: 15px;
}

.pattern-info {
  flex: 1;
}

.pattern-info strong {
  display: block;
  color: #495057;
  margin-bottom: 5px;
}

.pattern-info code {
  display: block;
  background-color: #f8f9fa;
  padding: 4px 8px;
  border-radius: 3px;
  border: 1px solid #e9ecef;
  font-size: 13px;
  margin-bottom: 5px;
  word-break: break-all;
}

.pattern-desc {
  font-size: 13px;
  color: #6c757d;
}

.load-pattern-btn {
  background-color: #28a745;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-left: 15px;
}

.load-pattern-btn:hover {
  background-color: #218838;
}

@media (max-width: 768px) {
  .tester-container, .matches-container {
    grid-template-columns: 1fr;
  }
  
  .regex-input-wrapper {
    flex-wrap: wrap;
  }
  
  .flags-helper {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .pattern-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .load-pattern-btn {
    margin-left: 0;
    align-self: flex-end;
  }
}
</style>