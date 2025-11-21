<template>
  <div class="csv-parser">
    <!-- 工具头部 -->
    <div class="tool-header">
      <h2>📄 CSV编码解析器</h2>
      <p>智能检测并修复CSV文件编码，支持Excel转换，解决中文乱码问题</p>
    </div>

    <!-- 文件上传区域 -->
    <div class="upload-section">
      <div
        class="upload-zone"
        :class="{ 'drag-over': isDragOver }"
        @click="$refs.fileInput.click()"
        @dragover.prevent="isDragOver = true"
        @dragleave.prevent="isDragOver = false"
        @drop.prevent="handleFileDrop"
      >
        <div class="upload-icon">📁</div>
        <div class="upload-text">
          <p class="main-text">点击或拖拽文件到此处</p>
          <p class="sub-text">支持 CSV、XLS、XLSX 格式，最大 50MB</p>
        </div>
      </div>
      <input
        ref="fileInput"
        type="file"
        accept=".csv,.xls,.xlsx"
        @change="handleFileUpload"
        style="display: none"
      />
    </div>

    <!-- 加载进度 -->
    <div v-if="isLoading" class="loading-section">
      <div class="loading-spinner"></div>
      <p>{{ loadingText }}</p>
      <div v-if="uploadProgress > 0" class="progress-bar">
        <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
      </div>
    </div>

    <!-- 编码信息展示 -->
    <div v-if="fileInfo && !isLoading" class="file-info-section">
      <h3>📋 文件信息</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">文件名：</span>
          <span class="info-value">{{ fileInfo.name }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">文件大小：</span>
          <span class="info-value">{{ formatFileSize(fileInfo.size) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">原始格式：</span>
          <span class="info-value">{{ fileInfo.originalFormat }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">检测编码：</span>
          <span class="info-value" :class="{ 'encoding-warning': fileInfo.encoding !== 'UTF-8' }">
            {{ fileInfo.encoding }}
            <span v-if="fileInfo.confidence" class="confidence">({{ Math.round(fileInfo.confidence * 100) }}% 置信度)</span>
          </span>
        </div>
        <div class="info-item">
          <span class="info-label">分隔符：</span>
          <span class="info-value">{{ delimiterName }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">数据行数：</span>
          <span class="info-value">{{ fileInfo.rows }} 行</span>
        </div>
        <div class="info-item">
          <span class="info-label">列数：</span>
          <span class="info-value">{{ fileInfo.columns }} 列</span>
        </div>
      </div>

      <!-- 乱码警告 -->
      <div v-if="hasGarbledText" class="warning-box">
        <span class="warning-icon">⚠️</span>
        <div class="warning-content">
          <strong>检测到可能的乱码</strong>
          <p>系统已尝试自动修复，如果下方预览仍有乱码，请手动选择编码。</p>
        </div>
      </div>

      <!-- 手动编码选择（兜底方案） -->
      <div v-if="hasGarbledText || showEncodingSelector" class="encoding-selector">
        <label for="encoding-select">手动选择编码：</label>
        <select id="encoding-select" v-model="selectedEncoding" @change="reprocessWithEncoding">
          <option value="">自动检测</option>
          <optgroup label="中文编码">
            <option value="GB18030">GB18030 (推荐)</option>
            <option value="GBK">GBK</option>
            <option value="GB2312">GB2312</option>
            <option value="Big5">Big5 (繁体)</option>
          </optgroup>
          <optgroup label="Unicode">
            <option value="UTF-8">UTF-8</option>
            <option value="UTF-16LE">UTF-16LE</option>
            <option value="UTF-16BE">UTF-16BE</option>
          </optgroup>
          <optgroup label="其他">
            <option value="Shift_JIS">Shift_JIS (日文)</option>
            <option value="EUC-KR">EUC-KR (韩文)</option>
            <option value="ISO-8859-1">ISO-8859-1 (西欧)</option>
          </optgroup>
        </select>
        <button v-if="!showEncodingSelector" @click="showEncodingSelector = true" class="btn-secondary">
          更多编码选项
        </button>
      </div>
    </div>

    <!-- 数据预览 -->
    <div v-if="parsedData && parsedData.length > 0" class="preview-section">
      <div class="preview-header">
        <h3>🔍 数据预览</h3>
        <div class="export-controls">
          <div class="encoding-export-selector">
            <label for="export-encoding">导出编码：</label>
            <select id="export-encoding" v-model="exportEncoding">
              <option value="UTF-8">UTF-8 (推荐)</option>
              <option value="UTF-8-BOM">UTF-8 with BOM (Excel友好)</option>
              <option value="GBK">GBK</option>
              <option value="GB2312">GB2312</option>
              <option value="GB18030">GB18030</option>
              <option value="Big5">Big5 (繁体)</option>
              <option value="Shift_JIS">Shift_JIS (日文)</option>
            </select>
          </div>
          <div class="preview-actions">
            <button @click="exportCSV" class="btn-primary">
              <span class="btn-icon">⬇️</span> 导出 CSV
            </button>
            <button @click="exportExcel" class="btn-secondary">
              <span class="btn-icon">📊</span> 导出 Excel
            </button>
          </div>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th class="row-number">#</th>
              <th v-for="(col, index) in parsedData[0]" :key="index">
                列 {{ index + 1 }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, rowIndex) in previewData" :key="rowIndex">
              <td class="row-number">{{ rowIndex + 1 }}</td>
              <td v-for="(cell, colIndex) in row" :key="colIndex" :title="cell">
                {{ cell }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="parsedData.length > maxPreviewRows" class="preview-info">
        显示前 {{ maxPreviewRows }} 行，共 {{ parsedData.length }} 行数据
      </div>
    </div>

    <!-- 错误消息 -->
    <div v-if="errorMessage" class="error-message">
      <span class="error-icon">❌</span>
      <div class="error-content">
        <strong>错误</strong>
        <p>{{ errorMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import * as XLSX from 'xlsx'
import jschardet from 'jschardet'
import iconv from 'iconv-lite'
import { Buffer } from 'buffer'

// 加载 iconv-lite 的扩展编码支持
import 'iconv-lite/encodings'

// 确保全局 Buffer 可用
if (typeof window !== 'undefined') {
  window.Buffer = Buffer
}

export default {
  name: 'CsvParser',
  data() {
    return {
      // 上传状态
      isDragOver: false,
      isLoading: false,
      loadingText: '正在处理...',
      uploadProgress: 0,

      // 文件信息
      fileInfo: null,
      rawFileData: null,

      // 解析数据
      parsedData: null,
      detectedDelimiter: ',',

      // 编码相关
      selectedEncoding: '',
      exportEncoding: 'UTF-8-BOM',
      hasGarbledText: false,
      showEncodingSelector: false,

      // 预览设置
      maxPreviewRows: 100,

      // 错误处理
      errorMessage: ''
    }
  },
  computed: {
    previewData() {
      if (!this.parsedData) return []
      return this.parsedData.slice(0, this.maxPreviewRows)
    },
    delimiterName() {
      const names = {
        ',': '逗号 (,)',
        ';': '分号 (;)',
        '\t': '制表符 (Tab)',
        '|': '竖线 (|)'
      }
      return names[this.detectedDelimiter] || '未知'
    }
  },
  methods: {
    // 文件上传处理
    handleFileUpload(event) {
      const file = event.target.files[0]
      if (file) {
        this.processFile(file)
      }
    },

    handleFileDrop(event) {
      this.isDragOver = false
      const file = event.dataTransfer.files[0]
      if (file) {
        this.processFile(file)
      }
    },

    // 主处理流程
    async processFile(file) {
      this.resetState()

      // 验证文件
      if (!this.validateFile(file)) {
        return
      }

      this.isLoading = true
      this.loadingText = '正在读取文件...'
      this.uploadProgress = 10

      try {
        // 读取文件
        const arrayBuffer = await file.arrayBuffer()
        this.rawFileData = arrayBuffer
        this.uploadProgress = 30

        // 判断文件格式
        const format = this.detectFileFormat(file)
        this.loadingText = '正在分析文件格式...'
        this.uploadProgress = 40

        // 处理不同格式
        let csvText = ''
        if (format === 'csv') {
          csvText = await this.processCsvFile(arrayBuffer)
        } else if (format === 'excel') {
          csvText = await this.processExcelFile(arrayBuffer)
        }

        this.uploadProgress = 70
        this.loadingText = '正在解析数据...'

        // 解析 CSV
        await this.parseCSV(csvText)

        // 保存文件信息
        this.fileInfo = {
          name: file.name,
          size: file.size,
          originalFormat: format === 'excel' ? 'Excel (已转换为CSV)' : 'CSV',
          encoding: this.fileInfo?.encoding || 'UTF-8',
          confidence: this.fileInfo?.confidence || 1,
          rows: this.parsedData.length,
          columns: this.parsedData[0]?.length || 0
        }

        this.uploadProgress = 100
        this.loadingText = '处理完成！'

        setTimeout(() => {
          this.isLoading = false
        }, 300)

      } catch (error) {
        console.error('处理文件失败:', error)
        this.errorMessage = `处理文件失败: ${error.message}`
        this.isLoading = false
      }
    },

    // 文件验证
    validateFile(file) {
      const maxSize = 50 * 1024 * 1024 // 50MB

      if (file.size > maxSize) {
        this.errorMessage = '文件过大，最大支持 50MB'
        return false
      }

      const validExtensions = ['.csv', '.xls', '.xlsx']
      const fileName = file.name.toLowerCase()
      const isValid = validExtensions.some(ext => fileName.endsWith(ext))

      if (!isValid) {
        this.errorMessage = '不支持的文件格式，请上传 CSV、XLS 或 XLSX 文件'
        return false
      }

      return true
    },

    // 检测文件格式
    detectFileFormat(file) {
      const fileName = file.name.toLowerCase()
      if (fileName.endsWith('.csv')) {
        return 'csv'
      } else if (fileName.endsWith('.xls') || fileName.endsWith('.xlsx')) {
        return 'excel'
      }
      return 'unknown'
    },

    // 处理 CSV 文件（检测编码）
    async processCsvFile(arrayBuffer, forceEncoding = null) {
      const uint8Array = new Uint8Array(arrayBuffer)

      let encoding = forceEncoding
      let confidence = 1

      // 如果没有指定编码，自动检测
      if (!encoding) {
        this.loadingText = '正在检测文件编码...'
        const detected = jschardet.detect(uint8Array)
        encoding = detected.encoding
        confidence = detected.confidence

        console.log('检测到的编码:', detected)

        // 特殊处理：如果检测为 ascii 但置信度不高，尝试 GB18030
        if (encoding === 'ascii' && confidence < 0.9) {
          encoding = 'GB18030'
        }
      }

      // 保存编码信息
      this.fileInfo = {
        ...this.fileInfo,
        encoding: encoding,
        confidence: confidence
      }

      // 使用 TextDecoder 解码
      try {
        const decoder = new TextDecoder(encoding, { fatal: false })
        const text = decoder.decode(uint8Array)

        // 检查是否有乱码
        this.hasGarbledText = this.checkForGarbledText(text)

        return text
      } catch (error) {
        console.warn(`使用 ${encoding} 解码失败，尝试 UTF-8:`, error)
        const decoder = new TextDecoder('UTF-8', { fatal: false })
        return decoder.decode(uint8Array)
      }
    },

    // 处理 Excel 文件（转为 CSV）
    async processExcelFile(arrayBuffer) {
      this.loadingText = '正在转换 Excel 为 CSV...'

      const workbook = XLSX.read(arrayBuffer, {
        type: 'array',
        cellDates: false,
        cellFormula: false,
        cellStyles: false
      })

      // 读取第一个 sheet
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]

      // 转换为 CSV 文本
      const csvText = XLSX.utils.sheet_to_csv(worksheet, {
        FS: ',',  // 字段分隔符
        RS: '\n', // 行分隔符
        blankrows: false
      })

      // Excel 本身就是 UTF-8，不需要编码检测
      this.fileInfo = {
        ...this.fileInfo,
        encoding: 'UTF-8',
        confidence: 1
      }

      return csvText
    },

    // 检测分隔符
    detectDelimiter(text) {
      const delimiters = [',', ';', '\t', '|']
      const lines = text.split('\n').slice(0, 10) // 只检查前10行

      let maxCount = 0
      let bestDelimiter = ','

      for (const delimiter of delimiters) {
        let count = 0
        for (const line of lines) {
          count += (line.match(new RegExp(`\\${delimiter}`, 'g')) || []).length
        }

        if (count > maxCount) {
          maxCount = count
          bestDelimiter = delimiter
        }
      }

      return bestDelimiter
    },

    // 解析 CSV
    async parseCSV(csvText) {
      // 自动检测分隔符
      this.detectedDelimiter = this.detectDelimiter(csvText)

      // 使用 XLSX 库解析 CSV（更可靠）
      const workbook = XLSX.read(csvText, {
        type: 'string',
        raw: true,
        FS: this.detectedDelimiter
      })

      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]

      // 转换为数组
      this.parsedData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: '',
        blankrows: false
      })
    },

    // 检查乱码
    checkForGarbledText(text) {
      // 检查是否有大量问号或乱码字符
      const questionMarkRatio = (text.match(/\?/g) || []).length / text.length
      if (questionMarkRatio > 0.1) return true

      // 检查是否有大量替换字符
      const replacementChar = /�/g
      if (replacementChar.test(text)) return true

      // 检查是否有无效的 UTF-8 序列
      const invalidUtf8 = /[\uFFFD]/g
      if (invalidUtf8.test(text)) return true

      return false
    },

    // 手动重新处理（选择编码后）
    async reprocessWithEncoding() {
      if (!this.rawFileData || !this.selectedEncoding) return

      this.isLoading = true
      this.loadingText = `正在使用 ${this.selectedEncoding} 重新解析...`
      this.errorMessage = ''

      try {
        const csvText = await this.processCsvFile(this.rawFileData, this.selectedEncoding)
        await this.parseCSV(csvText)

        this.fileInfo.encoding = this.selectedEncoding
        this.fileInfo.confidence = 1
        this.hasGarbledText = this.checkForGarbledText(csvText)

        this.isLoading = false
      } catch (error) {
        console.error('重新处理失败:', error)
        this.errorMessage = `使用 ${this.selectedEncoding} 处理失败: ${error.message}`
        this.isLoading = false
      }
    },

    // 导出 CSV
    exportCSV() {
      if (!this.parsedData) return

      try {
        // 转换为 CSV 文本
        const csvContent = this.parsedData
          .map(row => row.map(cell => {
            // 如果单元格包含逗号或引号，需要用引号包裹
            const cellStr = String(cell || '')
            if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
              return `"${cellStr.replace(/"/g, '""')}"`
            }
            return cellStr
          }).join(','))
          .join('\n')

        let buffer
        let mimeType = 'text/csv;charset='

        // 根据选择的编码转换
        if (this.exportEncoding === 'UTF-8-BOM') {
          // UTF-8 with BOM（Excel 友好）
          const BOM = '\uFEFF'
          buffer = iconv.encode(BOM + csvContent, 'utf8')
          mimeType += 'utf-8'
        } else if (this.exportEncoding === 'UTF-8') {
          // UTF-8 without BOM
          buffer = iconv.encode(csvContent, 'utf8')
          mimeType += 'utf-8'
        } else {
          // 其他编码（GBK, GB2312, GB18030, Big5, Shift_JIS 等）
          buffer = iconv.encode(csvContent, this.exportEncoding)
          mimeType += this.exportEncoding.toLowerCase()
        }

        // 创建 Blob
        const blob = new Blob([buffer], { type: mimeType })

        // 下载
        const encodingSuffix = this.exportEncoding === 'UTF-8-BOM' ? 'UTF8' : this.exportEncoding
        const fileName = `${this.fileInfo.name.replace(/\.[^.]+$/, '')}_${encodingSuffix}_${Date.now()}.csv`
        this.downloadFile(blob, fileName)

      } catch (error) {
        console.error('导出 CSV 失败:', error)
        this.errorMessage = `导出失败: ${error.message}。请尝试其他编码格式。`
      }
    },

    // 导出 Excel
    exportExcel() {
      if (!this.parsedData) return

      const worksheet = XLSX.utils.aoa_to_sheet(this.parsedData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')

      const fileName = `${this.fileInfo.name.replace(/\.[^.]+$/, '')}_fixed_${Date.now()}.xlsx`
      XLSX.writeFile(workbook, fileName)
    },

    // 下载文件
    downloadFile(blob, fileName) {
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    },

    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },

    // 重置状态
    resetState() {
      this.errorMessage = ''
      this.fileInfo = null
      this.parsedData = null
      this.hasGarbledText = false
      this.showEncodingSelector = false
      this.selectedEncoding = ''
      this.uploadProgress = 0
    }
  }
}
</script>

<style scoped>
.csv-parser {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/* 工具头部 */
.tool-header {
  text-align: center;
  margin-bottom: 30px;
}

.tool-header h2 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 28px;
}

.tool-header p {
  color: #7f8c8d;
  font-size: 14px;
}

/* 上传区域 */
.upload-section {
  margin-bottom: 30px;
}

.upload-zone {
  border: 2px dashed #ddd;
  border-radius: 12px;
  padding: 50px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
}

.upload-zone:hover,
.upload-zone.drag-over {
  border-color: #3498db;
  background: #f0f8ff;
  transform: translateY(-2px);
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.upload-text .main-text {
  font-size: 16px;
  color: #2c3e50;
  margin-bottom: 8px;
  font-weight: 500;
}

.upload-text .sub-text {
  font-size: 13px;
  color: #95a5a6;
}

/* 加载状态 */
.loading-section {
  text-align: center;
  padding: 40px 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e0e0e0;
  border-top-color: #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-section p {
  color: #7f8c8d;
  margin-bottom: 16px;
}

.progress-bar {
  width: 100%;
  max-width: 400px;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  margin: 0 auto;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3498db, #2ecc71);
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* 文件信息 */
.file-info-section {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.file-info-section h3 {
  color: #2c3e50;
  margin-bottom: 16px;
  font-size: 18px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 6px;
}

.info-label {
  font-weight: 500;
  color: #7f8c8d;
  margin-right: 8px;
}

.info-value {
  color: #2c3e50;
}

.encoding-warning {
  color: #e67e22;
  font-weight: 600;
}

.confidence {
  font-size: 12px;
  color: #95a5a6;
}

/* 警告框 */
.warning-box {
  display: flex;
  align-items: flex-start;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
}

.warning-icon {
  font-size: 24px;
  margin-right: 12px;
}

.warning-content {
  flex: 1;
}

.warning-content strong {
  display: block;
  color: #856404;
  margin-bottom: 4px;
}

.warning-content p {
  color: #856404;
  font-size: 14px;
  margin: 0;
}

/* 编码选择器 */
.encoding-selector {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.encoding-selector label {
  font-weight: 500;
  color: #2c3e50;
}

.encoding-selector select {
  flex: 1;
  max-width: 300px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}

.encoding-selector select:focus {
  outline: none;
  border-color: #3498db;
}

/* 预览区域 */
.preview-section {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.preview-header {
  margin-bottom: 20px;
}

.preview-header h3 {
  color: #2c3e50;
  font-size: 18px;
  margin: 0 0 16px 0;
}

.export-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.encoding-export-selector {
  display: flex;
  align-items: center;
  gap: 12px;
}

.encoding-export-selector label {
  font-weight: 500;
  color: #2c3e50;
  white-space: nowrap;
}

.encoding-export-selector select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  background: white;
  min-width: 200px;
}

.encoding-export-selector select:focus {
  outline: none;
  border-color: #3498db;
}

.preview-actions {
  display: flex;
  gap: 12px;
}

/* 按钮 */
.btn-primary,
.btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
  transform: translateY(-1px);
}

.btn-secondary {
  background: #ecf0f1;
  color: #2c3e50;
}

.btn-secondary:hover {
  background: #d5dbdb;
}

.btn-icon {
  font-size: 16px;
}

/* 表格 */
.table-container {
  overflow-x: auto;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table thead {
  background: #f8f9fa;
  position: sticky;
  top: 0;
  z-index: 10;
}

.data-table th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #e0e0e0;
  white-space: nowrap;
}

.data-table td {
  padding: 10px 16px;
  border-bottom: 1px solid #f0f0f0;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.data-table tbody tr:hover {
  background: #f8f9fa;
}

.row-number {
  background: #f8f9fa;
  font-weight: 600;
  color: #7f8c8d;
  text-align: center;
  width: 60px;
}

.preview-info {
  margin-top: 16px;
  padding: 12px;
  background: #e8f4f8;
  border-radius: 6px;
  text-align: center;
  color: #2980b9;
  font-size: 14px;
}

/* 错误消息 */
.error-message {
  display: flex;
  align-items: flex-start;
  background: #fee;
  border: 1px solid #e74c3c;
  border-radius: 8px;
  padding: 16px;
  margin-top: 20px;
}

.error-icon {
  font-size: 24px;
  margin-right: 12px;
}

.error-content {
  flex: 1;
}

.error-content strong {
  display: block;
  color: #c0392b;
  margin-bottom: 4px;
}

.error-content p {
  color: #c0392b;
  font-size: 14px;
  margin: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .csv-parser {
    padding: 16px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .export-controls {
    flex-direction: column;
    align-items: flex-start;
  }

  .encoding-export-selector {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }

  .encoding-export-selector select {
    width: 100%;
    min-width: auto;
  }

  .preview-actions {
    width: 100%;
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
    justify-content: center;
  }

  .encoding-selector {
    flex-direction: column;
    align-items: flex-start;
  }

  .encoding-selector select {
    max-width: 100%;
  }
}
</style>
