<template>
  <div class="text-diff">
    <div class="tool-header">
      <h2>文本差异对比</h2>
      <p>比较两段文本的差异，高亮显示增删改内容</p>
    </div>

    <div class="tool-content">
      <!-- 对比选项 -->
      <div class="options-section">
        <div class="option-group">
          <label class="option-item">
            <input v-model="options.ignoreWhitespace" type="checkbox" @change="performDiff">
            <span>忽略空白字符</span>
          </label>
          <label class="option-item">
            <input v-model="options.ignoreCase" type="checkbox" @change="performDiff">
            <span>忽略大小写</span>
          </label>
          <label class="option-item">
            <input v-model="options.splitByWords" type="checkbox" @change="performDiff">
            <span>按单词比较</span>
          </label>
        </div>
        
        <div class="view-controls">
          <button @click="swapTexts" class="swap-btn" title="交换左右文本">
            ⇄ 交换
          </button>
          <button @click="clearTexts" class="clear-btn" title="清空所有文本">
            🗑️ 清空
          </button>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="input-section">
        <div class="input-panel">
          <div class="panel-header">
            <label>原文本 (左侧)</label>
            <div class="panel-actions">
              <button @click="loadSampleText('left')" class="sample-btn">加载示例</button>
              <button @click="pasteText('left')" class="paste-btn">粘贴</button>
            </div>
          </div>
          <textarea 
            v-model="leftText"
            @input="performDiff"
            placeholder="请输入原文本内容..."
            class="text-input left-input"
            rows="12"
          ></textarea>
          <div class="input-info">
            字符: {{ leftText.length }} | 行数: {{ getLineCount(leftText) }}
          </div>
        </div>

        <div class="input-panel">
          <div class="panel-header">
            <label>对比文本 (右侧)</label>
            <div class="panel-actions">
              <button @click="loadSampleText('right')" class="sample-btn">加载示例</button>
              <button @click="pasteText('right')" class="paste-btn">粘贴</button>
            </div>
          </div>
          <textarea 
            v-model="rightText"
            @input="performDiff"
            placeholder="请输入要对比的文本内容..."
            class="text-input right-input"
            rows="12"
          ></textarea>
          <div class="input-info">
            字符: {{ rightText.length }} | 行数: {{ getLineCount(rightText) }}
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div v-if="diffStats" class="stats-section">
        <div class="stats-grid">
          <div class="stat-item added">
            <span class="stat-number">{{ diffStats.added }}</span>
            <span class="stat-label">新增</span>
          </div>
          <div class="stat-item removed">
            <span class="stat-number">{{ diffStats.removed }}</span>
            <span class="stat-label">删除</span>
          </div>
          <div class="stat-item modified">
            <span class="stat-number">{{ diffStats.modified }}</span>
            <span class="stat-label">修改</span>
          </div>
          <div class="stat-item unchanged">
            <span class="stat-number">{{ diffStats.unchanged }}</span>
            <span class="stat-label">相同</span>
          </div>
        </div>
      </div>

      <!-- 差异显示 -->
      <div v-if="diffResult.length > 0" class="diff-section">
        <div class="diff-header">
          <h3>差异对比结果</h3>
          <div class="diff-actions">
            <button @click="exportDiff" class="export-btn">
              📄 导出结果
            </button>
            <button @click="copyDiff" class="copy-btn">
              📋 复制结果
            </button>
          </div>
        </div>

        <div class="diff-display">
          <div class="diff-content">
            <div class="diff-line" v-for="(line, index) in diffResult" :key="index">
              <div class="line-numbers">
                <span class="line-num left">{{ line.leftNum || '' }}</span>
                <span class="line-num right">{{ line.rightNum || '' }}</span>
              </div>
              <div class="line-content" :class="line.type">
                <span class="line-indicator">{{ getLineIndicator(line.type) }}</span>
                <span class="line-text" v-html="line.text"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 图例 -->
        <div class="legend">
          <div class="legend-item">
            <span class="legend-color added"></span>
            <span>新增内容</span>
          </div>
          <div class="legend-item">
            <span class="legend-color removed"></span>
            <span>删除内容</span>
          </div>
          <div class="legend-item">
            <span class="legend-color modified"></span>
            <span>修改内容</span>
          </div>
          <div class="legend-item">
            <span class="legend-color unchanged"></span>
            <span>相同内容</span>
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="help-section">
        <h3>使用说明</h3>
        <div class="help-content">
          <ul class="help-list">
            <li><strong>绿色背景:</strong> 新增的内容（右侧相对于左侧新增）</li>
            <li><strong>红色背景:</strong> 删除的内容（左侧相对于右侧删除）</li>
            <li><strong>蓝色背景:</strong> 修改的内容（内容有变更）</li>
            <li><strong>无背景:</strong> 相同的内容</li>
            <li><strong>忽略空白字符:</strong> 比较时忽略空格、制表符等空白字符</li>
            <li><strong>忽略大小写:</strong> 比较时不区分英文字母大小写</li>
            <li><strong>按单词比较:</strong> 以单词为单位进行比较，而非整行比较</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'TextDiff',
  setup() {
    const leftText = ref('')
    const rightText = ref('')
    const diffResult = ref([])
    
    const options = ref({
      ignoreWhitespace: false,
      ignoreCase: false,
      splitByWords: false
    })

    // 差异统计
    const diffStats = computed(() => {
      if (diffResult.value.length === 0) return null
      
      const stats = { added: 0, removed: 0, modified: 0, unchanged: 0 }
      diffResult.value.forEach(line => {
        stats[line.type] = (stats[line.type] || 0) + 1
      })
      
      return stats
    })

    // 获取行数
    const getLineCount = (text) => {
      return text ? text.split('\n').length : 0
    }

    // 预处理文本
    const preprocessText = (text) => {
      let processed = text
      
      if (options.value.ignoreWhitespace) {
        processed = processed.replace(/\s+/g, ' ').trim()
      }
      
      if (options.value.ignoreCase) {
        processed = processed.toLowerCase()
      }
      
      return processed
    }

    // 简单的文本差异算法 (类似Levenshtein)
    const performDiff = () => {
      if (!leftText.value && !rightText.value) {
        diffResult.value = []
        return
      }

      const left = preprocessText(leftText.value)
      const right = preprocessText(rightText.value)
      
      let leftLines, rightLines
      
      if (options.value.splitByWords) {
        leftLines = left.split(/\s+/).filter(w => w.length > 0)
        rightLines = right.split(/\s+/).filter(w => w.length > 0)
      } else {
        leftLines = left.split('\n')
        rightLines = right.split('\n')
      }

      const result = []
      let leftIndex = 0
      let rightIndex = 0
      
      while (leftIndex < leftLines.length || rightIndex < rightLines.length) {
        const leftLine = leftLines[leftIndex] || ''
        const rightLine = rightLines[rightIndex] || ''
        
        if (leftIndex >= leftLines.length) {
          // 右侧还有内容，标记为新增
          result.push({
            type: 'added',
            text: escapeHtml(rightLine),
            leftNum: null,
            rightNum: rightIndex + 1
          })
          rightIndex++
        } else if (rightIndex >= rightLines.length) {
          // 左侧还有内容，标记为删除
          result.push({
            type: 'removed',
            text: escapeHtml(leftLine),
            leftNum: leftIndex + 1,
            rightNum: null
          })
          leftIndex++
        } else if (leftLine === rightLine) {
          // 相同内容
          result.push({
            type: 'unchanged',
            text: escapeHtml(leftLine),
            leftNum: leftIndex + 1,
            rightNum: rightIndex + 1
          })
          leftIndex++
          rightIndex++
        } else {
          // 查找最佳匹配
          const leftInRight = rightLines.slice(rightIndex).indexOf(leftLine)
          const rightInLeft = leftLines.slice(leftIndex).indexOf(rightLine)
          
          if (leftInRight !== -1 && (rightInLeft === -1 || leftInRight < rightInLeft)) {
            // 左侧行在右侧找到了，中间的右侧行是新增的
            for (let i = 0; i < leftInRight; i++) {
              result.push({
                type: 'added',
                text: escapeHtml(rightLines[rightIndex + i]),
                leftNum: null,
                rightNum: rightIndex + i + 1
              })
            }
            rightIndex += leftInRight
          } else if (rightInLeft !== -1) {
            // 右侧行在左侧找到了，中间的左侧行是删除的
            for (let i = 0; i < rightInLeft; i++) {
              result.push({
                type: 'removed',
                text: escapeHtml(leftLines[leftIndex + i]),
                leftNum: leftIndex + i + 1,
                rightNum: null
              })
            }
            leftIndex += rightInLeft
          } else {
            // 都没找到，标记为修改
            result.push({
              type: 'modified',
              text: highlightDifferences(leftLine, rightLine),
              leftNum: leftIndex + 1,
              rightNum: rightIndex + 1
            })
            leftIndex++
            rightIndex++
          }
        }
      }
      
      diffResult.value = result
    }

    // 高亮单词级别的差异
    const highlightDifferences = (left, right) => {
      const leftWords = left.split(/(\s+)/)
      const rightWords = right.split(/(\s+)/)
      
      let result = '<div class="word-diff">'
      result += `<div class="old-text">旧: ${escapeHtml(left)}</div>`
      result += `<div class="new-text">新: ${escapeHtml(right)}</div>`
      result += '</div>'
      
      return result
    }

    // HTML转义
    const escapeHtml = (text) => {
      const div = document.createElement('div')
      div.textContent = text
      return div.innerHTML
    }

    // 获取行指示器
    const getLineIndicator = (type) => {
      const indicators = {
        'added': '+',
        'removed': '-',
        'modified': '~',
        'unchanged': ' '
      }
      return indicators[type] || ' '
    }

    // 交换文本
    const swapTexts = () => {
      const temp = leftText.value
      leftText.value = rightText.value
      rightText.value = temp
      performDiff()
    }

    // 清空文本
    const clearTexts = () => {
      leftText.value = ''
      rightText.value = ''
      diffResult.value = []
    }

    // 加载示例文本
    const loadSampleText = (side) => {
      const samples = {
        left: `Hello World!
This is the original text.
It contains multiple lines.
Some content will be changed.
And some will remain the same.`,
        right: `Hello Universe!
This is the modified text.
It contains multiple lines.
Some content has been updated.
And some will remain the same.
This is a new line added.`
      }
      
      if (side === 'left') {
        leftText.value = samples.left
      } else {
        rightText.value = samples.right
      }
      
      performDiff()
    }

    // 粘贴文本
    const pasteText = async (side) => {
      try {
        const text = await navigator.clipboard.readText()
        if (side === 'left') {
          leftText.value = text
        } else {
          rightText.value = text
        }
        performDiff()
        showNotification('文本已粘贴！', 'success')
      } catch (error) {
        showNotification('粘贴失败，请手动粘贴文本', 'error')
      }
    }

    // 复制差异结果
    const copyDiff = () => {
      if (diffResult.value.length === 0) return
      
      const diffText = diffResult.value.map(line => {
        const indicator = getLineIndicator(line.type)
        return `${indicator} ${line.text.replace(/<[^>]*>/g, '')}`
      }).join('\n')
      
      navigator.clipboard.writeText(diffText).then(() => {
        showNotification('差异结果已复制到剪贴板！', 'success')
      }).catch(() => {
        showNotification('复制失败', 'error')
      })
    }

    // 导出差异结果
    const exportDiff = () => {
      if (diffResult.value.length === 0) return
      
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')
      const filename = `text-diff-${timestamp}.txt`
      
      let content = `文本差异对比结果\n`
      content += `生成时间: ${new Date().toLocaleString()}\n`
      content += `配置: 忽略空白${options.value.ignoreWhitespace ? '✓' : '✗'} | `
      content += `忽略大小写${options.value.ignoreCase ? '✓' : '✗'} | `
      content += `按单词比较${options.value.splitByWords ? '✓' : '✗'}\n`
      content += `统计: +${diffStats.value?.added || 0} -${diffStats.value?.removed || 0} ~${diffStats.value?.modified || 0} =${diffStats.value?.unchanged || 0}\n`
      content += `${'='.repeat(60)}\n\n`
      
      diffResult.value.forEach((line, index) => {
        const indicator = getLineIndicator(line.type)
        const lineNums = `${(line.leftNum || '').toString().padStart(4)}:${(line.rightNum || '').toString().padStart(4)}`
        content += `${lineNums} ${indicator} ${line.text.replace(/<[^>]*>/g, '')}\n`
      })
      
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showNotification('差异结果已导出！', 'success')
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
      leftText,
      rightText,
      options,
      diffResult,
      diffStats,
      getLineCount,
      performDiff,
      getLineIndicator,
      swapTexts,
      clearTexts,
      loadSampleText,
      pasteText,
      copyDiff,
      exportDiff
    }
  }
}
</script>

<style scoped>
.text-diff {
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

.options-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.option-group {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
  color: #374151;
}

.option-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
}

.view-controls {
  display: flex;
  gap: 8px;
}

.swap-btn, .clear-btn {
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s;
}

.swap-btn:hover, .clear-btn:hover {
  background: #374151;
}

.input-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.input-panel {
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.panel-header label {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.panel-actions {
  display: flex;
  gap: 6px;
}

.sample-btn, .paste-btn {
  background: #e5e7eb;
  color: #374151;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s;
}

.sample-btn:hover, .paste-btn:hover {
  background: #d1d5db;
}

.text-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  resize: vertical;
  line-height: 1.5;
}

.text-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.left-input {
  border-left: 3px solid #ef4444;
}

.right-input {
  border-left: 3px solid #10b981;
}

.input-info {
  font-size: 12px;
  color: #6b7280;
  text-align: right;
  margin-top: 4px;
}

.stats-section {
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.stat-item {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  border: 1px solid #e5e7eb;
}

.stat-item.added { border-left: 4px solid #10b981; }
.stat-item.removed { border-left: 4px solid #ef4444; }
.stat-item.modified { border-left: 4px solid #3b82f6; }
.stat-item.unchanged { border-left: 4px solid #6b7280; }

.stat-number {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.diff-section {
  margin-bottom: 24px;
}

.diff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.diff-header h3 {
  margin: 0;
  color: #374151;
  font-size: 18px;
}

.diff-actions {
  display: flex;
  gap: 8px;
}

.export-btn, .copy-btn {
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.export-btn:hover, .copy-btn:hover {
  background: #4f46e5;
}

.diff-display {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.diff-content {
  max-height: 500px;
  overflow-y: auto;
}

.diff-line {
  display: flex;
  border-bottom: 1px solid #f3f4f6;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.4;
}

.diff-line:hover {
  background: #f9fafb;
}

.line-numbers {
  background: #f8fafc;
  border-right: 1px solid #e5e7eb;
  padding: 4px 8px;
  display: flex;
  flex-direction: column;
  min-width: 80px;
}

.line-num {
  font-size: 11px;
  color: #6b7280;
  text-align: right;
  line-height: 1.4;
}

.line-content {
  flex: 1;
  padding: 4px 12px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.line-content.added {
  background: #dcfce7;
  border-left: 2px solid #10b981;
}

.line-content.removed {
  background: #fee2e2;
  border-left: 2px solid #ef4444;
}

.line-content.modified {
  background: #dbeafe;
  border-left: 2px solid #3b82f6;
}

.line-indicator {
  font-weight: bold;
  width: 20px;
  flex-shrink: 0;
}

.line-content.added .line-indicator { color: #10b981; }
.line-content.removed .line-indicator { color: #ef4444; }
.line-content.modified .line-indicator { color: #3b82f6; }

.line-text {
  flex: 1;
  word-break: break-all;
}

.word-diff {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.old-text {
  color: #dc2626;
  text-decoration: line-through;
}

.new-text {
  color: #059669;
}

.legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.added { background: #10b981; }
.legend-color.removed { background: #ef4444; }
.legend-color.modified { background: #3b82f6; }
.legend-color.unchanged { background: #6b7280; }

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
  .options-section {
    flex-direction: column;
    gap: 16px;
  }
  
  .option-group {
    justify-content: center;
  }
  
  .input-section {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .diff-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .diff-actions {
    justify-content: center;
  }
  
  .legend {
    flex-wrap: wrap;
    gap: 12px;
  }
}
</style>