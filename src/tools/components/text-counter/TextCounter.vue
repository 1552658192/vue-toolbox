<template>
  <div class="text-counter">
    <div class="tool-header">
      <h2>文本计数器</h2>
      <p>统计文本的字符数、词数、句数、段落数等信息</p>
    </div>

    <div class="tool-content">
      <!-- 文本输入区域 -->
      <div class="form-group">
        <label>输入文本</label>
        <div class="input-section">
          <textarea 
            v-model="inputText" 
            placeholder="请输入或粘贴要统计的文本内容..."
            class="text-input"
            rows="10"
            @input="updateStats"
          ></textarea>
          <div class="input-actions">
            <button @click="pasteText" class="action-btn">
              📋 粘贴文本
            </button>
            <button @click="clearText" class="action-btn">
              🗑️ 清空
            </button>
            <button @click="loadSampleText" class="action-btn">
              📝 加载示例
            </button>
          </div>
        </div>
      </div>

      <!-- 统计结果 -->
      <div v-if="stats" class="stats-section">
        <h3>统计结果</h3>
        
        <!-- 基本统计 -->
        <div class="stats-grid">
          <div class="stat-card basic">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <h4>基本统计</h4>
              <div class="stat-list">
                <div class="stat-item">
                  <span class="stat-label">总字符数:</span>
                  <span class="stat-value">{{ stats.totalChars.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">字符数(不含空格):</span>
                  <span class="stat-value">{{ stats.charsNoSpaces.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">单词数:</span>
                  <span class="stat-value">{{ stats.words.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">句子数:</span>
                  <span class="stat-value">{{ stats.sentences.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">段落数:</span>
                  <span class="stat-value">{{ stats.paragraphs.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">行数:</span>
                  <span class="stat-value">{{ stats.lines.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="stat-card reading">
            <div class="stat-icon">📖</div>
            <div class="stat-info">
              <h4>阅读统计</h4>
              <div class="stat-list">
                <div class="stat-item">
                  <span class="stat-label">预计阅读时间:</span>
                  <span class="stat-value">{{ stats.readingTime }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">预计说话时间:</span>
                  <span class="stat-value">{{ stats.speakingTime }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">平均词长:</span>
                  <span class="stat-value">{{ stats.avgWordLength }} 字符</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">平均句长:</span>
                  <span class="stat-value">{{ stats.avgSentenceLength }} 词</span>
                </div>
              </div>
            </div>
          </div>

          <div class="stat-card details">
            <div class="stat-icon">🔍</div>
            <div class="stat-info">
              <h4>详细统计</h4>
              <div class="stat-list">
                <div class="stat-item">
                  <span class="stat-label">空格数:</span>
                  <span class="stat-value">{{ stats.spaces.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">标点符号:</span>
                  <span class="stat-value">{{ stats.punctuation.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">数字:</span>
                  <span class="stat-value">{{ stats.numbers.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">中文字符:</span>
                  <span class="stat-value">{{ stats.chineseChars.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">英文字符:</span>
                  <span class="stat-value">{{ stats.englishChars.toLocaleString() }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">大写字母:</span>
                  <span class="stat-value">{{ stats.upperCase.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 字符频率分析 -->
        <div class="frequency-section">
          <h4>字符频率分析</h4>
          <div class="frequency-tabs">
            <button 
              @click="activeTab = 'chars'" 
              class="tab-btn"
              :class="{ active: activeTab === 'chars' }"
            >
              字符频率
            </button>
            <button 
              @click="activeTab = 'words'" 
              class="tab-btn"
              :class="{ active: activeTab === 'words' }"
            >
              单词频率
            </button>
          </div>
          
          <div class="frequency-content">
            <div v-if="activeTab === 'chars'" class="frequency-list">
              <div 
                v-for="(item, index) in topChars" 
                :key="index" 
                class="frequency-item"
              >
                <span class="freq-char">{{ item.char === ' ' ? '空格' : item.char }}</span>
                <span class="freq-count">{{ item.count }}</span>
                <div class="freq-bar">
                  <div 
                    class="freq-bar-fill" 
                    :style="{ width: (item.count / topChars[0]?.count * 100) + '%' }"
                  ></div>
                </div>
                <span class="freq-percent">{{ ((item.count / stats.totalChars) * 100).toFixed(1) }}%</span>
              </div>
            </div>
            
            <div v-if="activeTab === 'words'" class="frequency-list">
              <div 
                v-for="(item, index) in topWords" 
                :key="index" 
                class="frequency-item"
              >
                <span class="freq-word">{{ item.word }}</span>
                <span class="freq-count">{{ item.count }}</span>
                <div class="freq-bar">
                  <div 
                    class="freq-bar-fill" 
                    :style="{ width: (item.count / topWords[0]?.count * 100) + '%' }"
                  ></div>
                </div>
                <span class="freq-percent">{{ ((item.count / stats.words) * 100).toFixed(1) }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 导出功能 -->
        <div class="export-section">
          <div class="export-actions">
            <button @click="copyStats" class="export-btn">
              📋 复制统计结果
            </button>
            <button @click="exportStats" class="export-btn">
              📄 导出报告
            </button>
            <button @click="exportCSV" class="export-btn">
              📊 导出CSV
            </button>
          </div>
        </div>
      </div>

      <!-- 实时显示区域（当输入为空时） -->
      <div v-if="!inputText.trim()" class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>开始输入文本</h3>
        <p>在上方输入框中粘贴或输入文本，实时查看统计结果</p>
        <div class="features-grid">
          <div class="feature-item">
            <span class="feature-icon">📊</span>
            <span class="feature-text">基本统计</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">📖</span>
            <span class="feature-text">阅读时间</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🔍</span>
            <span class="feature-text">详细分析</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">📈</span>
            <span class="feature-text">频率统计</span>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="help-section">
        <h3>功能说明</h3>
        <div class="help-content">
          <div class="help-grid">
            <div class="help-item">
              <h4>基本统计:</h4>
              <ul>
                <li><strong>总字符数:</strong> 包含所有字符（空格、标点等）</li>
                <li><strong>字符数(不含空格):</strong> 不包含空格的字符总数</li>
                <li><strong>单词数:</strong> 以空格分隔的单词数量</li>
                <li><strong>句子数:</strong> 以句号、问号、感叹号结尾的句子</li>
                <li><strong>段落数:</strong> 以空行分隔的段落数量</li>
              </ul>
            </div>
            <div class="help-item">
              <h4>阅读统计:</h4>
              <ul>
                <li><strong>阅读时间:</strong> 按平均每分钟200词计算</li>
                <li><strong>说话时间:</strong> 按平均每分钟150词计算</li>
                <li><strong>平均词长:</strong> 所有单词的平均字符数</li>
                <li><strong>平均句长:</strong> 每个句子的平均单词数</li>
              </ul>
            </div>
            <div class="help-item">
              <h4>使用场景:</h4>
              <ul>
                <li>文章字数统计</li>
                <li>演讲稿时间估算</li>
                <li>文本复杂度分析</li>
                <li>内容质量检查</li>
                <li>SEO文本优化</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'TextCounter',
  setup() {
    const inputText = ref('')
    const activeTab = ref('chars')

    // 文本统计
    const stats = computed(() => {
      const text = inputText.value
      if (!text.trim()) return null

      // 基本统计
      const totalChars = text.length
      const charsNoSpaces = text.replace(/\s/g, '').length
      const spaces = text.match(/\s/g)?.length || 0
      const lines = text.split('\n').length
      
      // 单词统计
      const words = text.trim() ? text.trim().split(/\s+/).length : 0
      
      // 句子统计（以 . ! ? 结尾）
      const sentences = text.match(/[.!?]+/g)?.length || 0
      
      // 段落统计（以空行分隔）
      const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length
      
      // 标点符号
      const punctuation = text.match(/[.,;:!?'"(){}[\]]/g)?.length || 0
      
      // 数字
      const numbers = text.match(/\d/g)?.length || 0
      
      // 中文字符
      const chineseChars = text.match(/[\u4e00-\u9fff]/g)?.length || 0
      
      // 英文字符
      const englishChars = text.match(/[a-zA-Z]/g)?.length || 0
      
      // 大写字母
      const upperCase = text.match(/[A-Z]/g)?.length || 0
      
      // 阅读时间估算（每分钟200词）
      const readingMinutes = Math.ceil(words / 200)
      const readingTime = readingMinutes === 1 ? '1 分钟' : `${readingMinutes} 分钟`
      
      // 说话时间估算（每分钟150词）
      const speakingMinutes = Math.ceil(words / 150)
      const speakingTime = speakingMinutes === 1 ? '1 分钟' : `${speakingMinutes} 分钟`
      
      // 平均词长
      const totalWordChars = text.match(/\S+/g)?.join('').length || 0
      const avgWordLength = words > 0 ? (totalWordChars / words).toFixed(1) : 0
      
      // 平均句长
      const avgSentenceLength = sentences > 0 ? (words / sentences).toFixed(1) : 0

      return {
        totalChars,
        charsNoSpaces,
        words,
        sentences,
        paragraphs,
        lines,
        spaces,
        punctuation,
        numbers,
        chineseChars,
        englishChars,
        upperCase,
        readingTime,
        speakingTime,
        avgWordLength,
        avgSentenceLength
      }
    })

    // 字符频率统计
    const topChars = computed(() => {
      if (!inputText.value.trim()) return []
      
      const charMap = {}
      for (const char of inputText.value) {
        charMap[char] = (charMap[char] || 0) + 1
      }
      
      return Object.entries(charMap)
        .map(([char, count]) => ({ char, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
    })

    // 单词频率统计
    const topWords = computed(() => {
      if (!inputText.value.trim()) return []
      
      const words = inputText.value.toLowerCase()
        .replace(/[^\w\s\u4e00-\u9fff]/g, '')
        .split(/\s+/)
        .filter(word => word.length > 1)
      
      const wordMap = {}
      for (const word of words) {
        wordMap[word] = (wordMap[word] || 0) + 1
      }
      
      return Object.entries(wordMap)
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
    })

    // 更新统计
    const updateStats = () => {
      // 统计会自动更新因为使用了computed
    }

    // 粘贴文本
    const pasteText = async () => {
      try {
        const text = await navigator.clipboard.readText()
        inputText.value = text
        showNotification('文本已粘贴！', 'success')
      } catch (error) {
        showNotification('粘贴失败，请手动粘贴文本', 'error')
      }
    }

    // 清空文本
    const clearText = () => {
      inputText.value = ''
      showNotification('文本已清空', 'info')
    }

    // 加载示例文本
    const loadSampleText = () => {
      const sampleText = `这是一个文本统计工具的示例文本。

本工具可以统计文本的各种信息，包括：
1. 基本统计：字符数、单词数、句子数、段落数等
2. 阅读统计：预计阅读时间和说话时间
3. 详细统计：空格、标点符号、数字、中英文字符等
4. 频率分析：字符和单词的出现频率

This tool supports both Chinese and English text analysis. It can count characters, words, sentences, and paragraphs. It also provides reading time estimation and frequency analysis.

使用场景包括：文章字数统计、演讲稿时间估算、文本复杂度分析、内容质量检查、SEO文本优化等。

希望这个工具能够帮助您更好地分析和了解文本内容！`

      inputText.value = sampleText
      showNotification('示例文本已加载', 'success')
    }

    // 复制统计结果
    const copyStats = () => {
      if (!stats.value) return

      const result = `文本统计结果

基本统计：
- 总字符数: ${stats.value.totalChars.toLocaleString()}
- 字符数(不含空格): ${stats.value.charsNoSpaces.toLocaleString()}
- 单词数: ${stats.value.words.toLocaleString()}
- 句子数: ${stats.value.sentences.toLocaleString()}
- 段落数: ${stats.value.paragraphs.toLocaleString()}
- 行数: ${stats.value.lines.toLocaleString()}

阅读统计：
- 预计阅读时间: ${stats.value.readingTime}
- 预计说话时间: ${stats.value.speakingTime}
- 平均词长: ${stats.value.avgWordLength} 字符
- 平均句长: ${stats.value.avgSentenceLength} 词

详细统计：
- 空格数: ${stats.value.spaces.toLocaleString()}
- 标点符号: ${stats.value.punctuation.toLocaleString()}
- 数字: ${stats.value.numbers.toLocaleString()}
- 中文字符: ${stats.value.chineseChars.toLocaleString()}
- 英文字符: ${stats.value.englishChars.toLocaleString()}
- 大写字母: ${stats.value.upperCase.toLocaleString()}

统计时间: ${new Date().toLocaleString()}`

      navigator.clipboard.writeText(result).then(() => {
        showNotification('统计结果已复制到剪贴板！', 'success')
      }).catch(() => {
        const textArea = document.createElement('textarea')
        textArea.value = result
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        showNotification('统计结果已复制到剪贴板！', 'success')
      })
    }

    // 导出统计报告
    const exportStats = () => {
      if (!stats.value) return

      const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')
      const filename = `text-stats-${timestamp}.txt`
      
      let content = `文本统计报告
生成时间: ${new Date().toLocaleString()}
${'='.repeat(50)}

原文本:
${inputText.value}

${'='.repeat(50)}

基本统计：
- 总字符数: ${stats.value.totalChars.toLocaleString()}
- 字符数(不含空格): ${stats.value.charsNoSpaces.toLocaleString()}
- 单词数: ${stats.value.words.toLocaleString()}
- 句子数: ${stats.value.sentences.toLocaleString()}
- 段落数: ${stats.value.paragraphs.toLocaleString()}
- 行数: ${stats.value.lines.toLocaleString()}

阅读统计：
- 预计阅读时间: ${stats.value.readingTime}
- 预计说话时间: ${stats.value.speakingTime}
- 平均词长: ${stats.value.avgWordLength} 字符
- 平均句长: ${stats.value.avgSentenceLength} 词

详细统计：
- 空格数: ${stats.value.spaces.toLocaleString()}
- 标点符号: ${stats.value.punctuation.toLocaleString()}
- 数字: ${stats.value.numbers.toLocaleString()}
- 中文字符: ${stats.value.chineseChars.toLocaleString()}
- 英文字符: ${stats.value.englishChars.toLocaleString()}
- 大写字母: ${stats.value.upperCase.toLocaleString()}

字符频率统计 (前10位):
${topChars.value.map((item, index) => 
  `${index + 1}. '${item.char === ' ' ? '空格' : item.char}': ${item.count} 次 (${((item.count / stats.value.totalChars) * 100).toFixed(1)}%)`
).join('\n')}

单词频率统计 (前10位):
${topWords.value.map((item, index) => 
  `${index + 1}. '${item.word}': ${item.count} 次 (${((item.count / stats.value.words) * 100).toFixed(1)}%)`
).join('\n')}`

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showNotification('统计报告已导出！', 'success')
    }

    // 导出CSV格式
    const exportCSV = () => {
      if (!stats.value) return

      const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')
      const filename = `text-stats-${timestamp}.csv`
      
      let csvContent = 'Category,Item,Value\n'
      csvContent += `Basic,Total Characters,${stats.value.totalChars}\n`
      csvContent += `Basic,Characters (No Spaces),${stats.value.charsNoSpaces}\n`
      csvContent += `Basic,Words,${stats.value.words}\n`
      csvContent += `Basic,Sentences,${stats.value.sentences}\n`
      csvContent += `Basic,Paragraphs,${stats.value.paragraphs}\n`
      csvContent += `Basic,Lines,${stats.value.lines}\n`
      csvContent += `Reading,Reading Time,${stats.value.readingTime}\n`
      csvContent += `Reading,Speaking Time,${stats.value.speakingTime}\n`
      csvContent += `Reading,Average Word Length,${stats.value.avgWordLength}\n`
      csvContent += `Reading,Average Sentence Length,${stats.value.avgSentenceLength}\n`
      csvContent += `Detail,Spaces,${stats.value.spaces}\n`
      csvContent += `Detail,Punctuation,${stats.value.punctuation}\n`
      csvContent += `Detail,Numbers,${stats.value.numbers}\n`
      csvContent += `Detail,Chinese Characters,${stats.value.chineseChars}\n`
      csvContent += `Detail,English Characters,${stats.value.englishChars}\n`
      csvContent += `Detail,Upper Case,${stats.value.upperCase}\n`
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showNotification('CSV文件已导出！', 'success')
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
      activeTab,
      stats,
      topChars,
      topWords,
      updateStats,
      pasteText,
      clearText,
      loadSampleText,
      copyStats,
      exportStats,
      exportCSV
    }
  }
}
</script>

<style scoped>
.text-counter {
  max-width: 1200px;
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

.text-input {
  width: 100%;
  padding: 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  line-height: 1.6;
  resize: vertical;
  min-height: 200px;
}

.text-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.input-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e5e7eb;
}

.stats-section {
  margin-top: 32px;
}

.stats-section h3 {
  color: #374151;
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 600;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: #f8fafc;
  border-radius: 8px;
  padding: 20px;
  border-left: 4px solid #3b82f6;
}

.stat-card.basic {
  border-left-color: #3b82f6;
}

.stat-card.reading {
  border-left-color: #10b981;
}

.stat-card.details {
  border-left-color: #f59e0b;
}

.stat-card h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px 0;
  color: #374151;
  font-size: 16px;
  font-weight: 600;
}

.stat-icon {
  font-size: 20px;
}

.stat-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #e5e7eb;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  color: #6b7280;
  font-size: 14px;
}

.stat-value {
  color: #374151;
  font-weight: 600;
  font-size: 14px;
}

.frequency-section {
  margin-bottom: 32px;
  background: #f9fafb;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e5e7eb;
}

.frequency-section h4 {
  margin: 0 0 16px 0;
  color: #374151;
  font-size: 16px;
  font-weight: 600;
}

.frequency-tabs {
  display: flex;
  gap: 2px;
  margin-bottom: 16px;
  background: #e5e7eb;
  border-radius: 6px;
  padding: 2px;
}

.tab-btn {
  flex: 1;
  background: transparent;
  color: #6b7280;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.tab-btn.active {
  background: #3b82f6;
  color: white;
}

.frequency-content {
  background: white;
  border-radius: 6px;
  padding: 16px;
}

.frequency-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.frequency-item {
  display: grid;
  grid-template-columns: auto auto 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
}

.frequency-item:last-child {
  border-bottom: none;
}

.freq-char,
.freq-word {
  font-family: monospace;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  min-width: 60px;
}

.freq-count {
  font-weight: 600;
  color: #6b7280;
  font-size: 13px;
  min-width: 40px;
  text-align: right;
}

.freq-bar {
  background: #e5e7eb;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  min-width: 100px;
}

.freq-bar-fill {
  background: #3b82f6;
  height: 100%;
  transition: width 0.3s ease;
}

.freq-percent {
  font-size: 12px;
  color: #6b7280;
  min-width: 40px;
  text-align: right;
}

.export-section {
  background: #f0f9ff;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #bae6fd;
}

.export-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.export-btn {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.export-btn:hover {
  background: #2563eb;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state h3 {
  color: #374151;
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
}

.empty-state p {
  margin: 0 0 24px 0;
  font-size: 16px;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
  max-width: 500px;
  margin: 0 auto;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.feature-icon {
  font-size: 24px;
}

.feature-text {
  font-size: 14px;
  font-weight: 500;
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

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .frequency-item {
    grid-template-columns: 1fr auto;
    gap: 8px;
  }
  
  .freq-bar {
    grid-column: 1 / -1;
    margin: 4px 0;
  }
  
  .export-actions {
    flex-direction: column;
  }
  
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .help-grid {
    grid-template-columns: 1fr;
  }
}
</style>