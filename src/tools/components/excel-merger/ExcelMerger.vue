<template>
  <div class="excel-merger">
    <div class="tool-header">
      <h2>Excel合并工具</h2>
      <p>上传多个Excel文件，选择匹配列和合并方式，一键合并数据</p>
    </div>

    <div class="upload-section">
      <h3>1. 上传Excel文件</h3>
      <div class="upload-area">
        <input
          type="file"
          ref="fileInput"
          @change="handleFileUpload"
          multiple
          accept=".xlsx,.xls"
          style="display: none"
        />
        <div
          class="upload-zone"
          @click="$refs.fileInput.click()"
          @dragover.prevent
          @drop="handleFileDrop"
          :class="{ 'drag-over': isDragOver }"
          @dragenter.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
        >
          <div class="upload-icon">📁</div>
          <p>点击或拖拽Excel文件到此处</p>
          <p class="upload-hint">支持.xlsx和.xls格式，可同时上传多个文件</p>
        </div>
      </div>

      <!-- 上传进度条 -->
      <div v-if="uploadProgress.length > 0" class="upload-progress-container">
        <div v-for="progress in uploadProgress" :key="progress.fileName" class="progress-item">
          <div class="progress-info">
            <span class="progress-filename">{{ progress.fileName }}</span>
            <span class="progress-percent">{{ progress.percent }}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: progress.percent + '%' }"></div>
          </div>
        </div>
      </div>

      <div v-if="uploadedFiles.length > 0" class="file-list">
        <h4>已上传文件 ({{ uploadedFiles.length }})</h4>
        <div v-for="(file, index) in uploadedFiles" :key="index" class="file-item">
          <div class="file-info">
            <span class="file-name">{{ file.name }}</span>
            <span class="file-size">{{ formatFileSize(file.size) }}</span>
            <span class="sheet-count">{{ file.sheets.length }}个工作表</span>
          </div>
          <div class="file-actions">
            <select v-model="file.selectedSheet" class="sheet-selector">
              <option v-for="sheetName in file.sheets" :key="sheetName" :value="sheetName">
                {{ sheetName }}
              </option>
            </select>
            <button @click="removeFile(index)" class="remove-btn">移除</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="uploadedFiles.length >= 2" class="merge-config-section">
      <h3>2. 配置合并设置</h3>

      <div class="join-config">
        <h4>选择连接方式</h4>
        <div class="join-types">
          <label v-for="joinType in joinTypes" :key="joinType.value" class="join-option">
            <input
              type="radio"
              v-model="selectedJoinType"
              :value="joinType.value"
            />
            <span class="join-label">{{ joinType.label }}</span>
            <span class="join-desc">{{ joinType.description }}</span>
          </label>
        </div>
      </div>

      <div class="merge-options">
        <h4>合并选项</h4>
        <div class="options-config">
          <label class="option-item">
            <input type="checkbox" v-model="keepOriginalColumns" />
            <span>保留原表所有列（包括匹配列）</span>
          </label>
          <label class="option-item">
            <input type="checkbox" v-model="addTablePrefix" :disabled="!keepOriginalColumns" />
            <span>为列名添加表名前缀标识</span>
          </label>
        </div>
      </div>

      <div class="column-mapping">
        <h4>配置列匹配</h4>
        <div v-if="fileColumns.length >= 2" class="mapping-config">
          <div class="primary-file">
            <label>主文件:</label>
            <select v-model="primaryFileIndex" @change="onPrimaryFileChange">
              <option v-for="(file, index) in uploadedFiles" :key="index" :value="index">
                {{ file.name }} - {{ file.selectedSheet }}
              </option>
            </select>
          </div>

          <div class="secondary-file">
            <label>关联文件:</label>
            <select v-model="secondaryFileIndex" @change="onSecondaryFileChange">
              <option v-for="(file, index) in uploadedFiles" :key="index" :value="index" :disabled="index === primaryFileIndex">
                {{ file.name }} - {{ file.selectedSheet }}
              </option>
            </select>
          </div>

          <div v-if="primaryFileIndex !== null && secondaryFileIndex !== null" class="column-match">
            <h5>智能匹配条件配置</h5>

            <!-- 智能匹配条件配置 -->
            <div class="vertical-match-builder">

              <!-- 上部：条件定义面板 -->
              <div class="conditions-panel">
                <div class="panel-header">
                  <h6>筛选条件定义</h6>
                  <button @click="addFilterCondition" class="add-condition-btn" :disabled="filterConditions.length >= 10">
                    ＋ 添加条件
                  </button>
                </div>

                <div class="conditions-list">
                  <div v-for="(condition, index) in filterConditions" :key="condition.id" class="condition-item">
                    <!-- 条件标识和名称 -->
                    <div class="condition-header">
                      <span class="condition-id">{{ condition.id }}</span>
                      <input
                        v-model="condition.name"
                        @change="onFilterConditionChange"
                        class="condition-name"
                        placeholder="条件描述"
                      />
                      <button
                        v-if="filterConditions.length > 1"
                        @click="removeFilterCondition(index)"
                        class="remove-condition-btn"
                        title="删除条件"
                      >
                        ✕
                      </button>
                    </div>

                    <!-- 条件配置 -->
                    <div class="condition-config">
                      <div class="config-row">
                        <label>主表列:</label>
                        <select v-model="condition.leftColumn" @change="onFilterConditionChange" class="column-select">
                          <option value="">请选择...</option>
                          <option v-for="col in fileColumns[primaryFileIndex]" :key="col" :value="col">
                            {{ col }}
                          </option>
                        </select>

                        <label>匹配方式:</label>
                        <select v-model="condition.matchType" @change="onFilterConditionChange" class="match-type-select">
                          <option value="exact">完全相等</option>
                          <option value="mainContainsSecondary">主表包含关联表</option>
                          <option value="startsWith">开头匹配</option>
                          <option value="endsWith">结尾匹配</option>
                        </select>

                        <label>关联表列:</label>
                        <select v-model="condition.rightColumn" @change="onFilterConditionChange" class="column-select">
                          <option value="">请选择...</option>
                          <option v-for="col in fileColumns[secondaryFileIndex]" :key="col" :value="col">
                            {{ col }}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 下部：逻辑表达式面板 -->
              <div class="logic-panel">
                <div class="panel-header">
                  <h6>逻辑表达式</h6>
                  <div class="expression-help">
                    <small>支持: AND, OR, ( ) 括号分组</small>
                  </div>
                </div>

                <div class="expression-builder">
                  <textarea
                    v-model="logicExpression"
                    @input="onLogicExpressionChange"
                    class="expression-input"
                    placeholder="例如: (A AND B) OR C"
                    rows="3"
                    ref="expressionInput"
                  ></textarea>

                  <!-- 快速操作按钮 -->
                  <div class="expression-shortcuts">
                    <button @click="insertIntoExpression(' AND ')" class="expr-btn">AND</button>
                    <button @click="insertIntoExpression(' OR ')" class="expr-btn">OR</button>
                    <button @click="insertIntoExpression('(')" class="expr-btn">(</button>
                    <button @click="insertIntoExpression(')')" class="expr-btn">)</button>
                  </div>

                  <!-- 可用条件标识 -->
                  <div class="available-conditions">
                    <small>可用条件:</small>
                    <span
                      v-for="condition in filterConditions"
                      :key="condition.id"
                      @click="insertIntoExpression(condition.id)"
                      class="condition-tag"
                      :class="{ 'incomplete': !condition.leftColumn || !condition.rightColumn }"
                      :title="condition.name"
                    >
                      {{ condition.id }}
                    </span>
                  </div>

                  <!-- 表达式验证状态 -->
                  <div v-if="expressionValidation" class="expression-validation">
                    <span :class="expressionValidation.isValid ? 'valid' : 'invalid'">
                      {{ expressionValidation.message }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="preview-section" v-if="canPreview">
        <h4>预览合并结果</h4>
        <div class="preview-controls">
          <button @click="generatePreview" class="preview-btn" :disabled="isGeneratingPreview">
            {{ isGeneratingPreview ? '生成预览中...' : '生成预览' }}
          </button>
          <span v-if="previewData && previewData.length > 0" class="preview-info">
            预览前{{ Math.min(10, previewData.length - 1) }}行，共{{ previewData.length - 1 }}行数据
          </span>
          <div v-if="mergeStatistics" class="merge-statistics">
            <span class="stat-item">主表: {{ mergeStatistics.primaryRows }}行</span>
            <span class="stat-item">关联表: {{ mergeStatistics.secondaryRows }}行</span>
            <span class="stat-item">匹配: {{ mergeStatistics.matchedRows }}行</span>
            <span class="stat-item"
                  :class="{ 'warning': mergeStatistics.totalResultRows > Math.max(mergeStatistics.primaryRows, mergeStatistics.secondaryRows) }">
              结果: {{ mergeStatistics.totalResultRows }}行
            </span>
            <span class="stat-item">{{ mergeStatistics.joinType }}连接</span>
          </div>
        </div>

        <div v-if="previewData && previewData.length > 0" class="preview-table-container">
          <table class="preview-table">
            <!-- 多级列头 -->
            <thead v-if="previewHeaderStructure">
              <!-- 一级列头：表标识 -->
              <tr class="header-level-1">
                <th
                  v-for="group in previewHeaderStructure.groups"
                  :key="group.name"
                  :colspan="group.columns.length"
                  class="table-group-header"
                >
                  {{ group.name }}
                </th>
              </tr>
              <!-- 二级列头：原列名 -->
              <tr class="header-level-2">
                <template v-for="group in previewHeaderStructure.groups" :key="group.name">
                  <th
                    v-for="col in group.columns"
                    :key="col.original"
                    class="column-header"
                  >
                    {{ col.original }}
                  </th>
                </template>
              </tr>
            </thead>
            <!-- 简单列头（非多级模式） -->
            <thead v-else>
              <tr>
                <th v-for="col in previewColumns" :key="col" class="column-header">{{ col }}</th>
              </tr>
            </thead>
            <!-- 数据行 -->
            <tbody>
              <tr v-for="(row, index) in previewData.slice(1, 11)" :key="index">
                <td v-for="(value, colIndex) in row" :key="colIndex">
                  {{ value || '' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="action-section">
        <button
          @click="performMerge"
          class="merge-btn"
          :disabled="!canMerge || isMerging"
        >
          {{ isMerging ? '合并中...' : '开始合并' }}
        </button>
      </div>
    </div>

    <div v-if="mergeResult" class="result-section">
      <h3>3. 下载合并结果</h3>
      <div class="result-info">
        <p>合并完成！共生成 {{ mergeResult.rowCount }} 行数据</p>
        <button @click="downloadResult" class="download-btn">
          下载合并后的Excel文件
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script>
import * as XLSX from 'xlsx'

export default {
  name: 'ExcelMerger',
  data() {
    return {
      uploadedFiles: [],
      isDragOver: false,
      fileColumns: [],
      primaryFileIndex: null,
      secondaryFileIndex: null,
      uploadProgress: [], // 上传进度跟踪

      // 新的分离式架构
      filterConditions: [
        {
          id: 'A',                 // 条件标识
          name: '条件A',           // 条件描述
          leftColumn: '',          // 主表列
          rightColumn: '',         // 关联表列
          matchType: 'exact'       // 匹配方式
        }
      ],
      logicExpression: 'A',        // 逻辑表达式

      // 兼容性：保留旧的单条件字段
      matchConditions: [],
      primaryColumn: '',
      secondaryColumn: '',
      matchType: 'exact',
      selectedJoinType: 'left',
      previewData: null,
      previewColumns: [],
      previewHeaderStructure: null, // 新增：多级列头结构
      mergeStatistics: null, // 新增：合并统计信息
      mergeResult: null,
      isGeneratingPreview: false,
      isMerging: false,
      errorMessage: '',
      keepOriginalColumns: true,
      addTablePrefix: true,
      joinTypes: [
        {
          value: 'left',
          label: '左连接',
          description: '保留主文件所有数据，匹配关联文件数据'
        },
        {
          value: 'inner',
          label: '内连接',
          description: '只保留两个文件都有匹配的数据'
        },
        {
          value: 'outer',
          label: '外连接',
          description: '保留两个文件的所有数据'
        },
        {
          value: 'right',
          label: '右连接',
          description: '保留关联文件所有数据，匹配主文件数据'
        }
      ]
    }
  },
  computed: {
    canPreview() {
      // 支持新的分离式架构
      if (this.filterConditions.length > 0 && this.filterConditions[0].leftColumn) {
        // 检查所有条件是否已配置
        const allConditionsValid = this.filterConditions.every(condition =>
          condition.leftColumn && condition.rightColumn
        )
        // 检查逻辑表达式是否有效
        const hasValidExpression = this.logicExpression && this.logicExpression.trim()

        return (
          this.primaryFileIndex !== null &&
          this.secondaryFileIndex !== null &&
          allConditionsValid &&
          hasValidExpression
        )
      }

      // 兼容旧模式
      return (
        this.primaryFileIndex !== null &&
        this.secondaryFileIndex !== null &&
        this.primaryColumn &&
        this.secondaryColumn
      )
    },

    canMerge() {
      return this.canPreview && this.uploadedFiles.length >= 2
    },

    // 获取有效的匹配条件（新架构）
    effectiveFilterConditions() {
      if (this.filterConditions.length > 0 && this.filterConditions[0].leftColumn) {
        return this.filterConditions
      }
      return []
    },

    // 获取有效的逻辑表达式
    effectiveLogicExpression() {
      if (this.logicExpression && this.logicExpression.trim()) {
        return this.logicExpression.trim()
      }
      // 如果没有表达式但有条件，默认用第一个条件ID
      if (this.filterConditions.length > 0) {
        return this.filterConditions[0].id
      }
      return ''
    },

    // 表达式验证
    expressionValidation() {
      const expression = this.logicExpression?.trim()
      if (!expression) {
        return { isValid: false, message: '请输入逻辑表达式' }
      }

      // 获取所有有效的条件ID
      const validIds = this.filterConditions
        .filter(c => c.leftColumn && c.rightColumn)
        .map(c => c.id)

      if (validIds.length === 0) {
        return { isValid: false, message: '请先配置筛选条件' }
      }

      try {
        // 简单的表达式验证
        const result = this.validateExpression(expression, validIds)
        return result
      } catch (error) {
        return { isValid: false, message: `表达式错误: ${error.message}` }
      }
    }
  },
  methods: {
    // 新的分离式架构方法
    addFilterCondition() {
      const newId = this.generateConditionId()
      this.filterConditions.push({
        id: newId,
        name: `条件${newId}`,
        leftColumn: '',
        rightColumn: '',
        matchType: 'exact'
      })
      this.updateLogicExpression()
    },

    removeFilterCondition(index) {
      if (this.filterConditions.length > 1) {
        const removedId = this.filterConditions[index].id
        this.filterConditions.splice(index, 1)
        // 从逻辑表达式中移除对应的条件ID
        this.removeConditionFromExpression(removedId)
        this.resetPreview()
      }
    },

    generateConditionId() {
      const usedIds = this.filterConditions.map(c => c.id)
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      for (let letter of letters) {
        if (!usedIds.includes(letter)) {
          return letter
        }
      }
      return `C${Date.now()}` // 超过26个条件时的备用方案
    },

    updateLogicExpression() {
      // 如果只有一个条件，直接使用该条件ID
      if (this.filterConditions.length === 1) {
        this.logicExpression = this.filterConditions[0].id
      }
      // 如果添加了新条件，且当前表达式只有一个条件，自动添加AND连接
      else if (this.filterConditions.length === 2 && this.logicExpression === this.filterConditions[0].id) {
        this.logicExpression = `${this.filterConditions[0].id} AND ${this.filterConditions[1].id}`
      }
    },

    removeConditionFromExpression(conditionId) {
      // 简单的字符串替换，移除条件ID
      // 这里可以后续升级为更智能的表达式解析
      let expression = this.logicExpression

      // 移除单独的条件ID
      expression = expression.replace(new RegExp(`\\b${conditionId}\\b`, 'g'), '')

      // 清理多余的AND/OR操作符
      expression = expression.replace(/\s+(AND|OR)\s+(AND|OR)\s+/g, ' $1 ')
      expression = expression.replace(/^\s*(AND|OR)\s+/, '')
      expression = expression.replace(/\s+(AND|OR)\s*$/, '')
      expression = expression.replace(/\(\s*\)/, '')
      expression = expression.trim()

      this.logicExpression = expression || (this.filterConditions.length > 0 ? this.filterConditions[0].id : '')
    },

    onFilterConditionChange() {
      this.resetPreview()
    },

    onLogicExpressionChange() {
      this.resetPreview()
    },

    // 插入内容到表达式
    insertIntoExpression(text) {
      const textarea = this.$refs.expressionInput || document.querySelector('.expression-input')
      if (textarea) {
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const before = this.logicExpression.substring(0, start)
        const after = this.logicExpression.substring(end)
        this.logicExpression = before + text + after

        // 恢复光标位置
        this.$nextTick(() => {
          textarea.focus()
          textarea.setSelectionRange(start + text.length, start + text.length)
        })
      } else {
        this.logicExpression += text
      }
      this.onLogicExpressionChange()
    },

    // 表达式验证方法
    validateExpression(expression, validIds) {
      // 移除所有空格
      const cleanExpr = expression.replace(/\s+/g, '')

      // 检查括号是否匹配
      let parenthesesCount = 0
      for (let char of cleanExpr) {
        if (char === '(') parenthesesCount++
        if (char === ')') parenthesesCount--
        if (parenthesesCount < 0) {
          throw new Error('括号不匹配')
        }
      }
      if (parenthesesCount !== 0) {
        throw new Error('括号不匹配')
      }

      // 先移除所有的 AND 和 OR 操作符，再提取条件ID
      let tempExpr = cleanExpr
        .replace(/AND/gi, '')
        .replace(/OR/gi, '')
        .replace(/[()]/g, '')

      // 提取剩余的单个字母作为条件ID
      const conditionPattern = /[A-Z]/g
      const usedIds = tempExpr.match(conditionPattern) || []
      const invalidIds = usedIds.filter(id => !validIds.includes(id))

      if (invalidIds.length > 0) {
        throw new Error(`未定义的条件: ${invalidIds.join(', ')}`)
      }

      // 验证基本语法结构（将表达式分词后验证）
      const tokens = cleanExpr.replace(/[()]/g, ' $& ').split(/\s+/).filter(t => t)

      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i]
        const prevToken = tokens[i - 1]
        const nextToken = tokens[i + 1]

        if (/^(AND|OR)$/i.test(token)) {
          // 操作符前后必须有条件或括号
          if (!prevToken || /^(AND|OR|\()$/i.test(prevToken)) {
            throw new Error(`操作符 ${token} 前缺少条件`)
          }
          if (!nextToken || /^(AND|OR|\))$/i.test(nextToken)) {
            throw new Error(`操作符 ${token} 后缺少条件`)
          }
        } else if (/^[A-Z]$/.test(token)) {
          // 条件ID后面不能直接跟另一个条件ID
          if (nextToken && /^[A-Z]$/.test(nextToken)) {
            throw new Error(`条件 ${token} 和 ${nextToken} 之间缺少操作符`)
          }
        }
      }

      return { isValid: true, message: '表达式有效' }
    },

    // 兼容旧方法
    addMatchCondition() {
      // 重定向到新方法
      this.addFilterCondition()
    },

    removeMatchCondition(index) {
      // 重定向到新方法
      this.removeFilterCondition(index)
    },

    onMatchConditionChange() {
      // 重定向到新方法
      this.onFilterConditionChange()
    },

    handleFileUpload(event) {
      const files = Array.from(event.target.files)
      this.processFiles(files)
    },

    handleFileDrop(event) {
      event.preventDefault()
      this.isDragOver = false
      const files = Array.from(event.dataTransfer.files)
      this.processFiles(files)
    },

    async processFiles(files) {
      for (const file of files) {
        if (this.isExcelFile(file)) {
          try {
            const fileData = await this.readExcelFile(file)
            this.uploadedFiles.push(fileData)
          } catch (error) {
            this.errorMessage = `读取文件 ${file.name} 失败: ${error.message}`
          }
        }
      }
      this.updateFileColumns()
    },

    isExcelFile(file) {
      const excelTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ]
      return excelTypes.includes(file.type) || /\.(xlsx|xls)$/i.test(file.name)
    },

    async readExcelFile(file) {
      return new Promise((resolve, reject) => {
        const isLargeFile = file.size > 1024 * 1024 * 20 // 20MB以上算大文件

        const reader = new FileReader()

        if (isLargeFile) {
          // 大文件显示进度条,从1%开始(避免0%看起来没反应)
          this.showProgress(file.name, 1)
        }

        // 模拟实时进度：即使没有onprogress事件，也要平滑推进
        let simulatedProgress = 1
        let progressInterval = null

        if (isLargeFile) {
          // 启动模拟进度定时器，每100ms增加一点
          progressInterval = setInterval(() => {
            if (simulatedProgress < 60) {
              // 前60%使用模拟进度缓慢增长
              simulatedProgress += Math.random() * 2 // 每次随机增加0-2%
              this.updateProgress(file.name, Math.min(Math.floor(simulatedProgress), 60))
            }
          }, 100)
        }

        // FileReader progress事件（真实进度）
        let lastProgressUpdate = 0
        reader.onprogress = (e) => {
          if (e.lengthComputable && isLargeFile) {
            const now = Date.now()
            // 节流更新,避免过于频繁
            if (now - lastProgressUpdate > 50) { // 减少节流时间到50ms，更流畅
              const realProgress = Math.round((e.loaded / e.total) * 70) // 文件读取占70%
              // 使用真实进度覆盖模拟进度
              if (realProgress > simulatedProgress) {
                simulatedProgress = realProgress
                this.updateProgress(file.name, Math.min(realProgress, 70))
              }
              lastProgressUpdate = now
            }
          }
        }

        reader.onload = async (e) => {
          try {
            // 清除模拟进度定时器
            if (progressInterval) {
              clearInterval(progressInterval)
            }

            if (isLargeFile) {
              // 文件读取完成,快速推进到70%
              await this.smoothProgress(file.name, simulatedProgress, 70, 200)

              // 开始解析,推进到85%
              await this.smoothProgress(file.name, 70, 85, 300)
            }

            const data = new Uint8Array(e.target.result)

            // 使用 requestIdleCallback 在空闲时解析,避免阻塞UI
            if (window.requestIdleCallback && isLargeFile) {
              window.requestIdleCallback(() => {
                this.parseExcelData(data, file, resolve, reject, isLargeFile)
              }, { timeout: 2000 })
            } else {
              // 使用 setTimeout 让出主线程
              setTimeout(() => {
                this.parseExcelData(data, file, resolve, reject, isLargeFile)
              }, 0)
            }
          } catch (error) {
            if (progressInterval) {
              clearInterval(progressInterval)
            }
            this.hideProgress(file.name)
            reject(error)
          }
        }

        reader.onerror = () => {
          if (progressInterval) {
            clearInterval(progressInterval)
          }
          this.hideProgress(file.name)
          reject(new Error('文件读取失败'))
        }

        reader.readAsArrayBuffer(file)
      })
    },

    async parseExcelData(data, file, resolve, reject, isLargeFile) {
      try {
        const fileName = file.name

        if (isLargeFile) {
          // 解析阶段: 85% -> 95%
          await this.smoothProgress(fileName, 85, 95, 500)
        }

        // 优化XLSX读取选项
        const workbook = XLSX.read(data, {
          type: 'array',
          cellDates: false,
          cellFormula: false,
          cellStyles: false,
          sheetStubs: false // 不读取空单元格
        })

        const sheets = workbook.SheetNames
        const fileData = {
          name: file.name,
          size: file.size,
          sheets: sheets,
          selectedSheet: sheets[0],
          workbook: workbook,
          data: {},
          isLazyLoad: file.size > 1024 * 1024 * 10 // 10MB以上延迟加载
        }

        if (fileData.isLazyLoad) {
          // 大文件只读取第一个工作表
          const firstSheet = sheets[0]
          const worksheet = workbook.Sheets[firstSheet]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: '', // 空单元格填充空字符串
            blankrows: false // 跳过空行
          })
          fileData.data[firstSheet] = jsonData

          if (isLargeFile) {
            // 完成: 95% -> 100%
            await this.smoothProgress(fileName, 95, 100, 300)
            setTimeout(() => {
              this.hideProgress(fileName)
            }, 500) // 让用户看到100%
          }
          console.log(`✅ 大文件延迟加载模式: ${file.name}, 仅读取 ${firstSheet}`)
        } else {
          // 小文件读取所有工作表
          sheets.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName]
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
              header: 1,
              defval: '',
              blankrows: false
            })
            fileData.data[sheetName] = jsonData
          })

          if (isLargeFile) {
            await this.smoothProgress(fileName, 95, 100, 200)
            setTimeout(() => {
              this.hideProgress(fileName)
            }, 500)
          }
        }

        resolve(fileData)
      } catch (error) {
        this.hideProgress(file.name)
        reject(error)
      }
    },

    // 延迟加载指定工作表
    async loadSheetData(file, sheetName) {
      if (file.data[sheetName]) {
        return // 已经加载过了
      }

      return new Promise((resolve) => {
        setTimeout(() => {
          const worksheet = file.workbook.Sheets[sheetName]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: '',
            blankrows: false
          })
          file.data[sheetName] = jsonData
          console.log(`✅ 延迟加载工作表: ${sheetName}`)
          resolve()
        }, 0)
      })
    },

    showProgress(fileName, percent) {
      const progressInfo = {
        fileName: fileName,
        percent: percent
      }

      // 将进度信息添加到数组
      const index = this.uploadProgress.findIndex(p => p.fileName === fileName)
      if (index >= 0) {
        this.uploadProgress[index] = progressInfo
      } else {
        this.uploadProgress.push(progressInfo)
      }
    },

    updateProgress(fileName, percent) {
      const index = this.uploadProgress.findIndex(p => p.fileName === fileName)
      if (index >= 0) {
        this.uploadProgress[index].percent = Math.min(Math.round(percent), 100)
      }
    },

    hideProgress(fileName) {
      const index = this.uploadProgress.findIndex(p => p.fileName === fileName)
      if (index >= 0) {
        this.uploadProgress.splice(index, 1)
      }
    },

    // 平滑过渡进度条 - 从start到end在duration毫秒内完成
    smoothProgress(fileName, start, end, duration) {
      return new Promise((resolve) => {
        const startTime = Date.now()
        const diff = end - start

        const animate = () => {
          const elapsed = Date.now() - startTime
          const progress = Math.min(elapsed / duration, 1) // 0-1

          // 使用缓动函数 easeOutQuad 让进度更自然
          const easeProgress = 1 - Math.pow(1 - progress, 2)
          const currentPercent = start + diff * easeProgress

          this.updateProgress(fileName, currentPercent)

          if (progress < 1) {
            requestAnimationFrame(animate)
          } else {
            resolve()
          }
        }

        requestAnimationFrame(animate)
      })
    },

    updateFileColumns() {
      this.fileColumns = this.uploadedFiles.map(file => {
        const sheetData = file.data[file.selectedSheet]
        if (sheetData && sheetData.length > 0) {
          return sheetData[0].filter(col => col !== undefined && col !== null && col !== '')
        }
        return []
      })
    },

    onPrimaryFileChange() {
      this.primaryColumn = ''
      // 清空多条件匹配配置
      this.matchConditions = [{
        leftColumn: '',
        rightColumn: '',
        matchType: 'exact',
        operator: null
      }]
      this.resetPreview()
    },

    onSecondaryFileChange() {
      this.secondaryColumn = ''
      // 清空多条件匹配配置
      this.matchConditions = [{
        leftColumn: '',
        rightColumn: '',
        matchType: 'exact',
        operator: null
      }]
      this.resetPreview()
    },

    onPrimaryColumnChange() {
      this.resetPreview()
    },

    onSecondaryColumnChange() {
      this.resetPreview()
    },

    resetPreview() {
      this.previewData = null
      this.previewColumns = []
      this.previewHeaderStructure = null
      this.mergeStatistics = null
      this.mergeResult = null
    },

    generatePreview() {
      if (!this.canPreview) return

      this.isGeneratingPreview = true
      this.errorMessage = ''

      try {
        const result = this.mergeData(true)
        this.previewData = result.data
        this.previewColumns = result.columns
        this.previewHeaderStructure = result.headerStructure
        this.mergeStatistics = result.statistics

        console.log('预览数据设置:', {
          dataLength: this.previewData?.length,
          columnsLength: this.previewColumns?.length,
          headerStructure: this.previewHeaderStructure,
          statistics: this.mergeStatistics
        })
      } catch (error) {
        this.errorMessage = `预览生成失败: ${error.message}`
        console.error('预览生成失败:', error)
      } finally {
        this.isGeneratingPreview = false
      }
    },

    async performMerge() {
      if (!this.canMerge) return

      this.isMerging = true
      this.errorMessage = ''

      try {
        const result = this.mergeData(false)
        this.mergeResult = {
          data: result.data,
          columns: result.columns,
          headerStructure: result.headerStructure,
          rowCount: result.data.length - 1 // 减去列头行
        }
      } catch (error) {
        this.errorMessage = `合并失败: ${error.message}`
        console.error('合并失败:', error)
      } finally {
        this.isMerging = false
      }
    },

    mergeData(isPreview = false) {
      const primaryFile = this.uploadedFiles[this.primaryFileIndex]
      const secondaryFile = this.uploadedFiles[this.secondaryFileIndex]

      const primaryData = this.getSheetData(primaryFile)
      const secondaryData = this.getSheetData(secondaryFile)

      if (!primaryData.length || !secondaryData.length) {
        throw new Error('数据文件为空')
      }

      const primaryHeaders = primaryData[0]
      const secondaryHeaders = secondaryData[0]

      // 新架构：使用分离式条件匹配
      if (this.effectiveFilterConditions.length > 0) {
        return this.mergeWithComplexConditions(primaryData, secondaryData, primaryHeaders, secondaryHeaders, primaryFile.name, secondaryFile.name, isPreview)
      }

      // 兼容旧架构：使用单一匹配条件
      if (!this.primaryColumn || !this.secondaryColumn) {
        throw new Error('请选择匹配列')
      }

      return this.mergeWithSimpleCondition(primaryData, secondaryData, primaryHeaders, secondaryHeaders, primaryFile.name, secondaryFile.name, isPreview)
    },

    // 新的复杂条件匹配方法
    mergeWithComplexConditions(primaryData, secondaryData, primaryHeaders, secondaryHeaders, primaryFileName, secondaryFileName, isPreview) {
      // 创建合并后的列头
      const headerResult = this.createMergedHeaders(primaryHeaders, secondaryHeaders, primaryFileName, secondaryFileName)
      const mergedHeaders = headerResult.flat
      const headerStructure = headerResult.structure

      // 为所有条件创建次要文件的查找映射
      const secondaryMaps = new Map()

      for (const condition of this.filterConditions) {
        if (!condition.rightColumn) continue

        const secondaryColumnIndex = secondaryHeaders.indexOf(condition.rightColumn)
        if (secondaryColumnIndex === -1) continue

        const conditionMap = new Map()
        for (let i = 1; i < secondaryData.length; i++) {
          const row = secondaryData[i]
          const keyValue = row[secondaryColumnIndex]
          if (keyValue !== undefined && keyValue !== null && keyValue !== '') {
            const key = this.normalizeMatchValue(keyValue)
            if (!conditionMap.has(key)) {
              conditionMap.set(key, [])
            }
            conditionMap.get(key).push({ row: row, index: i })
          }
        }

        secondaryMaps.set(condition.id, conditionMap)
      }

      const mergedData = [mergedHeaders]
      const usedSecondaryIndices = new Set()
      let totalMatchedRows = 0
      let primaryRowsWithMatches = 0
      let primaryRowsWithoutMatches = 0

      // 处理主文件数据
      for (let i = 1; i < primaryData.length; i++) {
        const primaryRow = primaryData[i]

        // 使用新的表达式匹配逻辑
        const matchingSecondaryItems = this.evaluateLogicExpressionForRow(
          this.effectiveLogicExpression,
          primaryRow,
          primaryHeaders,
          secondaryHeaders,
          secondaryMaps
        )

        if (matchingSecondaryItems.length > 0) {
          primaryRowsWithMatches++
          matchingSecondaryItems.forEach((item) => {
            mergedData.push(this.createMergedRow(primaryRow, item.row, mergedHeaders, primaryHeaders, secondaryHeaders))
            totalMatchedRows++
            usedSecondaryIndices.add(item.index)
          })
        } else {
          if (this.selectedJoinType === 'left' || this.selectedJoinType === 'outer') {
            mergedData.push(this.createMergedRow(primaryRow, null, mergedHeaders, primaryHeaders, secondaryHeaders))
            primaryRowsWithoutMatches++
          }
        }
      }

      // 处理右连接和外连接中未匹配的次要文件数据
      let unprocessedSecondaryCount = 0
      if (this.selectedJoinType === 'right' || this.selectedJoinType === 'outer') {
        for (let i = 1; i < secondaryData.length; i++) {
          if (!usedSecondaryIndices.has(i)) {
            const secondaryRow = secondaryData[i]
            mergedData.push(this.createMergedRow(null, secondaryRow, mergedHeaders, primaryHeaders, secondaryHeaders))
            unprocessedSecondaryCount++
          }
        }
      }

      return {
        data: isPreview ? mergedData.slice(0, 11) : mergedData,
        columns: mergedHeaders,
        headerStructure: headerStructure,
        statistics: {
          joinType: this.selectedJoinType,
          primaryRows: primaryData.length - 1,
          secondaryRows: secondaryData.length - 1,
          matchedRows: totalMatchedRows,
          primaryRowsWithMatches: primaryRowsWithMatches,
          primaryRowsWithoutMatches: primaryRowsWithoutMatches,
          unprocessedSecondaryRows: unprocessedSecondaryCount,
          totalResultRows: mergedData.length - 1
        }
      }
    },

    // 为单行计算表达式的方法
    evaluateLogicExpressionForRow(expression, primaryRow, primaryHeaders, secondaryHeaders, secondaryMaps) {
      if (!expression || !expression.trim()) {
        return []
      }

      try {
        let evaluatedExpression = expression.trim()
        const conditionResults = new Map() // 存储每个条件的匹配结果

        // 替换条件ID为实际的匹配结果
        for (const condition of this.filterConditions) {
          if (!condition.leftColumn || !condition.rightColumn) {
            evaluatedExpression = evaluatedExpression.replace(new RegExp(`\\b${condition.id}\\b`, 'g'), 'false')
            conditionResults.set(condition.id, [])
            continue
          }

          const primaryColumnIndex = primaryHeaders.indexOf(condition.leftColumn)
          if (primaryColumnIndex === -1) {
            evaluatedExpression = evaluatedExpression.replace(new RegExp(`\\b${condition.id}\\b`, 'g'), 'false')
            conditionResults.set(condition.id, [])
            continue
          }

          const primaryValue = primaryRow[primaryColumnIndex]
          if (primaryValue === undefined || primaryValue === null || primaryValue === '') {
            evaluatedExpression = evaluatedExpression.replace(new RegExp(`\\b${condition.id}\\b`, 'g'), 'false')
            conditionResults.set(condition.id, [])
            continue
          }

          const normalizedPrimaryValue = this.normalizeMatchValue(primaryValue)
          const conditionMap = secondaryMaps.get(condition.id)
          const matches = this.findMatchesByConditionMap(normalizedPrimaryValue, conditionMap, condition)

          // 存储每个条件的匹配结果
          conditionResults.set(condition.id, matches)

          // 替换条件ID为布尔值
          evaluatedExpression = evaluatedExpression.replace(
            new RegExp(`\\b${condition.id}\\b`, 'g'),
            matches.length > 0 ? 'true' : 'false'
          )
        }

        // 计算布尔表达式
        const result = this.evaluateBooleanExpression(evaluatedExpression)

        if (result) {
          // 如果表达式为真，需要根据表达式逻辑来组合匹配结果
          return this.combineMatchesByExpression(expression.trim(), conditionResults)
        }

        return []
      } catch (error) {
        console.error('表达式计算错误:', error)
        return []
      }
    },

    // 根据表达式逻辑组合匹配结果
    combineMatchesByExpression(expression, conditionResults) {
      // 简化处理：对于复杂表达式，返回所有条件的交集
      // 这是一个简化的实现，复杂的表达式解析需要更sophisticated的逻辑

      // 获取表达式中使用的所有条件ID
      const usedConditionIds = []
      for (const [conditionId, matches] of conditionResults) {
        if (expression.includes(conditionId) && matches.length > 0) {
          usedConditionIds.push(conditionId)
        }
      }

      if (usedConditionIds.length === 0) {
        return []
      }

      // 如果只有一个条件或者表达式只包含OR，返回所有匹配的记录
      if (usedConditionIds.length === 1 || expression.includes(' OR ')) {
        const allMatches = new Set()
        usedConditionIds.forEach(conditionId => {
          const matches = conditionResults.get(conditionId) || []
          matches.forEach(match => allMatches.add(match))
        })
        return Array.from(allMatches)
      }

      // 如果是AND逻辑，返回交集
      if (expression.includes(' AND ')) {
        let intersection = conditionResults.get(usedConditionIds[0]) || []

        for (let i = 1; i < usedConditionIds.length; i++) {
          const currentMatches = conditionResults.get(usedConditionIds[i]) || []
          intersection = intersection.filter(match1 =>
            currentMatches.some(match2 => match1.index === match2.index)
          )
        }

        return intersection
      }

      // 默认返回第一个条件的结果
      return conditionResults.get(usedConditionIds[0]) || []
    },

    // 根据条件在指定的映射中查找匹配
    findMatchesByConditionMap(normalizedPrimaryValue, conditionMap, condition) {
      if (!conditionMap) return []

      const matches = []
      for (const [mapKey, items] of conditionMap) {
        let isMatch = false

        switch (condition.matchType) {
          case 'exact':
            isMatch = mapKey === normalizedPrimaryValue
            break
          case 'mainContainsSecondary':
            isMatch = normalizedPrimaryValue.includes(mapKey)
            break
          case 'startsWith':
            isMatch = mapKey.startsWith(normalizedPrimaryValue)
            break
          case 'endsWith':
            isMatch = mapKey.endsWith(normalizedPrimaryValue)
            break
        }

        if (isMatch) {
          matches.push(...items)
        }
      }

      return matches
    },

    // 兼容旧的单一条件匹配方法
    mergeWithSimpleCondition(primaryData, secondaryData, primaryHeaders, secondaryHeaders, primaryFileName, secondaryFileName, isPreview) {
      const primaryColumnIndex = primaryHeaders.indexOf(this.primaryColumn)
      const secondaryColumnIndex = secondaryHeaders.indexOf(this.secondaryColumn)

      if (primaryColumnIndex === -1 || secondaryColumnIndex === -1) {
        throw new Error('找不到指定的匹配列')
      }

      // 创建合并后的列头
      const headerResult = this.createMergedHeaders(primaryHeaders, secondaryHeaders, primaryFileName, secondaryFileName)
      const mergedHeaders = headerResult.flat
      const headerStructure = headerResult.structure

      // 创建次要文件的查找映射
      const secondaryMap = new Map()
      for (let i = 1; i < secondaryData.length; i++) {
        const row = secondaryData[i]
        const keyValue = row[secondaryColumnIndex]
        if (keyValue !== undefined && keyValue !== null && keyValue !== '') {
          const key = this.normalizeMatchValue(keyValue)
          if (!secondaryMap.has(key)) {
            secondaryMap.set(key, [])
          }
          secondaryMap.get(key).push({ row: row, index: i })
        }
      }

      const mergedData = [mergedHeaders]
      const usedSecondaryIndices = new Set()
      let totalMatchedRows = 0
      let primaryRowsWithMatches = 0
      let primaryRowsWithoutMatches = 0

      // 处理主文件数据
      for (let i = 1; i < primaryData.length; i++) {
        const primaryRow = primaryData[i]
        const primaryKeyValue = primaryRow[primaryColumnIndex]

        if (primaryKeyValue === undefined || primaryKeyValue === null || primaryKeyValue === '') {
          if (this.selectedJoinType === 'left' || this.selectedJoinType === 'outer') {
            mergedData.push(this.createMergedRow(primaryRow, null, mergedHeaders, primaryHeaders, secondaryHeaders))
            primaryRowsWithoutMatches++
          }
          continue
        }

        const normalizedKey = this.normalizeMatchValue(primaryKeyValue)
        const matchingSecondaryItems = this.findMatches(normalizedKey, secondaryMap)

        if (matchingSecondaryItems.length > 0) {
          primaryRowsWithMatches++
          matchingSecondaryItems.forEach((item) => {
            mergedData.push(this.createMergedRow(primaryRow, item.row, mergedHeaders, primaryHeaders, secondaryHeaders))
            totalMatchedRows++
            usedSecondaryIndices.add(item.index)
          })
        } else {
          if (this.selectedJoinType === 'left' || this.selectedJoinType === 'outer') {
            mergedData.push(this.createMergedRow(primaryRow, null, mergedHeaders, primaryHeaders, secondaryHeaders))
            primaryRowsWithoutMatches++
          }
        }
      }

      // 处理右连接和外连接中未匹配的次要文件数据
      let unprocessedSecondaryCount = 0
      if (this.selectedJoinType === 'right' || this.selectedJoinType === 'outer') {
        for (let i = 1; i < secondaryData.length; i++) {
          if (!usedSecondaryIndices.has(i)) {
            const secondaryRow = secondaryData[i]
            mergedData.push(this.createMergedRow(null, secondaryRow, mergedHeaders, primaryHeaders, secondaryHeaders))
            unprocessedSecondaryCount++
          }
        }
      }

      return {
        data: isPreview ? mergedData.slice(0, 11) : mergedData,
        columns: mergedHeaders,
        headerStructure: headerStructure,
        statistics: {
          joinType: this.selectedJoinType,
          primaryRows: primaryData.length - 1,
          secondaryRows: secondaryData.length - 1,
          matchedRows: totalMatchedRows,
          primaryRowsWithMatches: primaryRowsWithMatches,
          primaryRowsWithoutMatches: primaryRowsWithoutMatches,
          unprocessedSecondaryRows: unprocessedSecondaryCount,
          totalResultRows: mergedData.length - 1
        }
      }
    },

    getSheetData(file) {
      return file.data[file.selectedSheet] || []
    },

    normalizeMatchValue(value) {
      return String(value).trim().toLowerCase()
    },

    calculateExpectedRows(primaryCount, secondaryCount, actualMatches) {
      switch (this.selectedJoinType) {
        case 'inner':
          return actualMatches
        case 'left':
          return Math.max(primaryCount, actualMatches)
        case 'right':
          return Math.max(secondaryCount, actualMatches)
        case 'outer':
          return primaryCount + secondaryCount - actualMatches
        default:
          return '未知'
      }
    },

    // 新的表达式解析和匹配方法
    evaluateLogicExpression(expression, primaryRow, secondaryMap, primaryHeaders, secondaryHeaders) {
      if (!expression || !expression.trim()) {
        return []
      }

      try {
        // 替换条件ID为实际的匹配结果
        let evaluatedExpression = expression.trim()

        for (const condition of this.filterConditions) {
          if (!condition.leftColumn || !condition.rightColumn) continue

          const primaryColumnIndex = primaryHeaders.indexOf(condition.leftColumn)
          const secondaryColumnIndex = secondaryHeaders.findIndex(h => h === condition.rightColumn)

          if (primaryColumnIndex === -1) continue

          const primaryValue = primaryRow[primaryColumnIndex]
          if (primaryValue === undefined || primaryValue === null || primaryValue === '') {
            // 主表值为空时，条件为false
            evaluatedExpression = evaluatedExpression.replace(new RegExp(`\\b${condition.id}\\b`, 'g'), 'false')
            continue
          }

          const normalizedPrimaryValue = this.normalizeMatchValue(primaryValue)
          const matches = this.findMatchesByCondition(normalizedPrimaryValue, secondaryMap, condition, secondaryColumnIndex)

          // 将条件ID替换为布尔值
          evaluatedExpression = evaluatedExpression.replace(
            new RegExp(`\\b${condition.id}\\b`, 'g'),
            matches.length > 0 ? 'true' : 'false'
          )
        }

        // 计算布尔表达式
        const result = this.evaluateBooleanExpression(evaluatedExpression)

        if (result) {
          // 如果表达式为真，收集所有匹配的记录
          return this.collectAllMatches(primaryRow, primaryHeaders, secondaryHeaders, secondaryMap)
        }

        return []
      } catch (error) {
        console.error('表达式计算错误:', error)
        return []
      }
    },

    // 根据单个条件查找匹配
    findMatchesByCondition(normalizedPrimaryValue, secondaryMap, condition, secondaryColumnIndex) {
      const matches = []

      for (const [mapKey, items] of secondaryMap) {
        let isMatch = false

        switch (condition.matchType) {
          case 'exact':
            isMatch = mapKey === normalizedPrimaryValue
            break
          case 'mainContainsSecondary':
            isMatch = normalizedPrimaryValue.includes(mapKey)
            break
          case 'startsWith':
            isMatch = mapKey.startsWith(normalizedPrimaryValue)
            break
          case 'endsWith':
            isMatch = mapKey.endsWith(normalizedPrimaryValue)
            break
        }

        if (isMatch) {
          matches.push(...items)
        }
      }

      return matches
    },

    // 收集所有满足条件的匹配记录
    collectAllMatches(primaryRow, primaryHeaders, secondaryHeaders, secondaryMap) {
      const allMatches = new Set()

      for (const condition of this.filterConditions) {
        if (!condition.leftColumn || !condition.rightColumn) continue

        const primaryColumnIndex = primaryHeaders.indexOf(condition.leftColumn)
        const secondaryColumnIndex = secondaryHeaders.findIndex(h => h === condition.rightColumn)

        if (primaryColumnIndex === -1) continue

        const primaryValue = primaryRow[primaryColumnIndex]
        if (primaryValue === undefined || primaryValue === null || primaryValue === '') continue

        const normalizedPrimaryValue = this.normalizeMatchValue(primaryValue)
        const matches = this.findMatchesByCondition(normalizedPrimaryValue, secondaryMap, condition, secondaryColumnIndex)

        matches.forEach(match => allMatches.add(match))
      }

      return Array.from(allMatches)
    },

    // 兼容旧的 findMatches 方法
    findMatches(normalizedKey, secondaryMap) {
      const matches = []

      for (const [mapKey, items] of secondaryMap) {
        let isMatch = false

        switch (this.matchType) {
          case 'exact':
            isMatch = mapKey === normalizedKey
            break
          case 'contains':
            isMatch = mapKey.includes(normalizedKey) || normalizedKey.includes(mapKey)
            break
          case 'startsWith':
            isMatch = mapKey.startsWith(normalizedKey)
            break
          case 'endsWith':
            isMatch = mapKey.endsWith(normalizedKey)
            break
        }

        if (isMatch) {
          matches.push(...items)
        }
      }

      return matches
    },

    // 简单的布尔表达式计算器
    evaluateBooleanExpression(expression) {
      try {
        // 安全的布尔表达式计算
        // 只允许 true, false, AND, OR, 括号
        const sanitized = expression
          .replace(/\bAND\b/gi, '&&')
          .replace(/\bOR\b/gi, '||')
          .replace(/[^\s\(\)&|truefals0-9]/g, '') // 移除非法字符

        // 检查处理后的表达式是否只包含允许的字符
        if (!/^[\s\(\)&|truefals0-9]*$/.test(sanitized)) {
          console.warn('表达式包含不安全字符:', sanitized)
          return false
        }

        // 使用 Function 构造器安全计算
        return new Function('return ' + sanitized)()
      } catch (error) {
        console.error('布尔表达式计算错误:', error)
        return false
      }
    },

    createMergedHeaders(primaryHeaders, secondaryHeaders, primaryFileName, secondaryFileName) {
      if (this.keepOriginalColumns) {
        // 创建多级列头结构
        const primaryTableName = this.getTableName(primaryFileName)
        const secondaryTableName = this.getTableName(secondaryFileName)

        const headerStructure = {
          groups: [
            {
              name: primaryTableName,
              columns: primaryHeaders.map(header => ({
                original: header,
                final: header // 在多级列头模式下，最终列名就是原列名
              }))
            },
            {
              name: secondaryTableName,
              columns: secondaryHeaders.map(header => ({
                original: header,
                final: header
              }))
            }
          ]
        }

        // 扁平化列名用于数据处理
        const flatHeaders = []
        headerStructure.groups.forEach(group => {
          group.columns.forEach(col => {
            flatHeaders.push(col.final)
          })
        })

        return {
          flat: flatHeaders,
          structure: headerStructure
        }
      } else {
        // 原逻辑：合并重复列
        const mergedHeaders = [...primaryHeaders]
        secondaryHeaders.forEach(header => {
          if (!mergedHeaders.includes(header)) {
            mergedHeaders.push(header)
          }
        })

        return {
          flat: mergedHeaders,
          structure: null
        }
      }
    },

    getTableName(fileName) {
      // 从文件名提取表名
      const name = fileName.replace(/\.(xlsx|xls)$/i, '')
      return name.length > 12 ? name.substring(0, 12) + '...' : name
    },

    createMergedRow(primaryRow, secondaryRow, mergedHeaders, primaryHeaders, secondaryHeaders) {
      const mergedRow = new Array(mergedHeaders.length).fill('')

      if (this.keepOriginalColumns) {
        // 保留原表所有列的模式
        let currentIndex = 0

        // 填充主表数据
        if (primaryRow) {
          primaryHeaders.forEach((header, index) => {
            mergedRow[currentIndex] = primaryRow[index] || ''
            currentIndex++
          })
        } else {
          currentIndex += primaryHeaders.length
        }

        // 填充次要表数据
        if (secondaryRow) {
          secondaryHeaders.forEach((header, index) => {
            mergedRow[currentIndex] = secondaryRow[index] || ''
            currentIndex++
          })
        }
      } else {
        // 原逻辑：合并重复列
        if (primaryRow) {
          primaryHeaders.forEach((header, index) => {
            const mergedIndex = mergedHeaders.indexOf(header)
            if (mergedIndex !== -1) {
              mergedRow[mergedIndex] = primaryRow[index] || ''
            }
          })
        }

        if (secondaryRow) {
          secondaryHeaders.forEach((header, index) => {
            const mergedIndex = mergedHeaders.indexOf(header)
            if (mergedIndex !== -1 && (mergedRow[mergedIndex] === '' || !primaryRow)) {
              mergedRow[mergedIndex] = secondaryRow[index] || ''
            }
          })
        }
      }

      return mergedRow
    },

    downloadResult() {
      if (!this.mergeResult) return

      try {
        let dataToWrite = this.mergeResult.data

        // 如果有多级列头结构，需要构造带有合并单元格的Excel
        if (this.mergeResult.headerStructure && this.keepOriginalColumns) {
          const ws = XLSX.utils.aoa_to_sheet([])

          // 添加一级列头（表标识）
          const groupRow = []
          this.mergeResult.headerStructure.groups.forEach(group => {
            groupRow.push(group.name)
            // 为合并单元格填充空值
            for (let i = 1; i < group.columns.length; i++) {
              groupRow.push('')
            }
          })

          // 添加二级列头（原列名）
          const columnRow = []
          this.mergeResult.headerStructure.groups.forEach(group => {
            group.columns.forEach(col => {
              columnRow.push(col.original)
            })
          })

          // 构建完整数据
          const fullData = [groupRow, columnRow, ...this.mergeResult.data.slice(1)]

          // 写入数据
          XLSX.utils.sheet_add_aoa(ws, fullData, { origin: 'A1' })

          // 添加合并单元格
          const merges = []
          let colStart = 0
          this.mergeResult.headerStructure.groups.forEach(group => {
            if (group.columns.length > 1) {
              merges.push({
                s: { r: 0, c: colStart },
                e: { r: 0, c: colStart + group.columns.length - 1 }
              })
            }
            colStart += group.columns.length
          })

          if (merges.length > 0) {
            ws['!merges'] = merges
          }

          const workbook = XLSX.utils.book_new()
          XLSX.utils.book_append_sheet(workbook, ws, '合并结果')

          const fileName = `Excel合并结果_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`
          XLSX.writeFile(workbook, fileName)
        } else {
          // 简单模式，直接导出
          const worksheet = XLSX.utils.aoa_to_sheet(this.mergeResult.data)
          const workbook = XLSX.utils.book_new()
          XLSX.utils.book_append_sheet(workbook, worksheet, '合并结果')

          const fileName = `Excel合并结果_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`
          XLSX.writeFile(workbook, fileName)
        }
      } catch (error) {
        this.errorMessage = `下载失败: ${error.message}`
        console.error('下载失败:', error)
      }
    },

    removeFile(index) {
      this.uploadedFiles.splice(index, 1)
      this.updateFileColumns()

      // 重置选择的文件索引
      if (this.primaryFileIndex === index) {
        this.primaryFileIndex = null
      } else if (this.primaryFileIndex > index) {
        this.primaryFileIndex--
      }

      if (this.secondaryFileIndex === index) {
        this.secondaryFileIndex = null
      } else if (this.secondaryFileIndex > index) {
        this.secondaryFileIndex--
      }

      this.resetPreview()
    },

    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }
  },

  watch: {
    uploadedFiles: {
      handler() {
        this.updateFileColumns()
      },
      deep: true
    },
    // 监听工作表切换,延迟加载
    'uploadedFiles'(newFiles, oldFiles) {
      newFiles.forEach((file, index) => {
        const oldFile = oldFiles[index]
        if (oldFile && file.selectedSheet !== oldFile.selectedSheet && file.isLazyLoad) {
          // 工作表切换了,且是大文件
          this.loadSheetData(file, file.selectedSheet).then(() => {
            this.updateFileColumns()
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.excel-merger {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.tool-header {
  text-align: center;
  margin-bottom: 30px;
}

.tool-header h2 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.tool-header p {
  color: #666;
  font-size: 14px;
}

.upload-section,
.merge-config-section,
.result-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.upload-section h3,
.merge-config-section h3,
.result-section h3 {
  color: #2c3e50;
  margin-bottom: 15px;
  border-bottom: 2px solid #3498db;
  padding-bottom: 5px;
}

.upload-zone {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
}

.upload-zone:hover,
.upload-zone.drag-over {
  border-color: #3498db;
  background: #f0f8ff;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.upload-zone p {
  margin: 5px 0;
  color: #666;
}

.upload-hint {
  font-size: 12px;
  color: #999;
}

.upload-progress-container {
  margin-top: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.2);
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.progress-item {
  margin-bottom: 20px;
  background: rgba(255, 255, 255, 0.95);
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.progress-item:last-child {
  margin-bottom: 0;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.progress-filename {
  font-size: 14px;
  color: #2c3e50;
  font-weight: 600;
  max-width: 70%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.progress-percent {
  font-size: 16px;
  color: #667eea;
  font-weight: 700;
  min-width: 45px;
  text-align: right;
  font-family: 'Courier New', monospace;
}

.progress-bar {
  height: 12px;
  background: #e9ecef;
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  position: relative;
  overflow: hidden;
  transition: width 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);
}

.progress-fill::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  animation: shimmer 1.2s infinite;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.3),
    transparent
  );
  border-radius: 20px 20px 0 0;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translateX(100%);
    opacity: 0;
  }
}

.file-list {
  margin-top: 20px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #eee;
  border-radius: 6px;
  margin-bottom: 8px;
  background: #f9f9f9;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.file-name {
  font-weight: 500;
  color: #2c3e50;
}

.file-size,
.sheet-count {
  font-size: 12px;
  color: #666;
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sheet-selector {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
}

.remove-btn {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.remove-btn:hover {
  background: #c0392b;
}

.join-config {
  margin-bottom: 25px;
}

.join-config h4 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.join-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.join-option {
  display: flex;
  flex-direction: column;
  padding: 12px;
  border: 2px solid #eee;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.join-option:hover {
  border-color: #3498db;
}

.join-option input[type="radio"] {
  margin-bottom: 5px;
}

.join-option input[type="radio"]:checked + .join-label {
  color: #3498db;
  font-weight: 500;
}

.join-label {
  font-weight: 500;
  margin-bottom: 3px;
}

.join-desc {
  font-size: 12px;
  color: #666;
}

.merge-options {
  margin-bottom: 25px;
}

.merge-options h4 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.options-config {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.option-item input[type="checkbox"] {
  margin: 0;
}

.option-item input[type="checkbox"]:disabled + span {
  color: #999;
}

.column-mapping h4 {
  color: #2c3e50;
  margin-bottom: 15px;
}

/* 多条件匹配构建器样式 */
.match-conditions-builder {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.condition-row {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.logic-operator {
  display: flex;
  align-items: center;
  min-width: 80px;
}

.operator-select {
  background: #3498db;
  color: white;
  border: 1px solid #2980b9;
  border-radius: 4px;
  padding: 6px 10px;
  font-weight: 500;
  font-size: 12px;
}

.condition-config {
  display: flex;
  align-items: flex-end;
  gap: 15px;
  flex: 1;
  flex-wrap: wrap;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 15px;
}

.column-selector {
  display: flex;
  flex-direction: column;
  min-width: 160px;
}

.column-selector label {
  margin-bottom: 5px;
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.column-select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  min-width: 160px;
}

.match-type-selector {
  display: flex;
  flex-direction: column;
  min-width: 140px;
}

.match-type-selector label {
  margin-bottom: 5px;
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.match-type-select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  min-width: 140px;
}

.condition-actions {
  display: flex;
  align-items: flex-end;
}

.remove-condition-btn {
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.remove-condition-btn:hover {
  background: #c0392b;
}

.add-condition-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid #e9ecef;
}

.add-condition-btn {
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.3s;
}

.add-condition-btn:hover:not(:disabled) {
  background: #219a52;
}

.add-condition-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.condition-limit-hint {
  font-size: 12px;
  color: #666;
  font-style: italic;
}

/* 上下布局架构样式 */
.vertical-match-builder {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 400px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.conditions-panel {
  background: white;
  border-radius: 6px;
  border: 1px solid #ddd;
  padding: 15px;
}

.logic-panel {
  background: white;
  border-radius: 6px;
  border: 1px solid #ddd;
  padding: 15px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.panel-header h6 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}

.expression-help {
  font-size: 11px;
  color: #666;
}

.conditions-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.condition-item {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 12px;
}

.condition-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.condition-id {
  background: #3498db;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  flex-shrink: 0;
}

.condition-name {
  flex: 1;
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
}

.condition-config {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 15px;
}

.config-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.config-row label {
  min-width: 70px;
  font-size: 12px;
  color: #666;
  font-weight: 500;
  white-space: nowrap;
}

.column-select, .match-type-select {
  flex: 1;
  min-width: 120px;
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
}

.remove-condition-btn {
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.remove-condition-btn:hover {
  background: #c0392b;
}

.add-condition-btn {
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
}

.add-condition-btn:hover:not(:disabled) {
  background: #219a52;
}

.add-condition-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.expression-builder {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.expression-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  font-family: 'Courier New', monospace;
  resize: vertical;
  min-height: 60px;
}

.expression-shortcuts {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.expr-btn {
  background: #95a5a6;
  color: white;
  border: none;
  border-radius: 3px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 500;
}

.expr-btn:hover {
  background: #7f8c8d;
}

.available-conditions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.available-conditions small {
  font-size: 11px;
  color: #666;
  margin-right: 5px;
}

.condition-tag {
  background: #3498db;
  color: white;
  padding: 3px 6px;
  border-radius: 3px;
  font-size: 11px;
  cursor: pointer;
  font-weight: bold;
}

.condition-tag:hover {
  background: #2980b9;
}

.condition-tag.incomplete {
  background: #bdc3c7;
  cursor: not-allowed;
}

.expression-validation {
  padding: 6px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.expression-validation .valid {
  color: #27ae60;
  background: #d5f4e6;
  border: 1px solid #27ae60;
}

.expression-validation .invalid {
  color: #e74c3c;
  background: #ffeaa7;
  border: 1px solid #e74c3c;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .vertical-match-builder {
    gap: 15px;
  }

  .config-row {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .config-row label {
    min-width: auto;
    margin-bottom: 3px;
  }

  .column-select, .match-type-select {
    min-width: auto;
    width: 100%;
  }
}
.legacy-match-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 15px;
  align-items: end;
  background: #fff8dc;
  border: 1px solid #f0e68c;
  border-radius: 6px;
  padding: 15px;
}

.legacy-match-row .column-selector {
  display: flex;
  flex-direction: column;
}

.legacy-match-row .match-type {
  display: flex;
  flex-direction: column;
  min-width: 120px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .condition-config {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .condition-row {
    flex-direction: column;
    align-items: stretch;
  }

  .logic-operator {
    justify-content: center;
  }

  .legacy-match-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}

.mapping-config {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.primary-file,
.secondary-file {
  display: flex;
  align-items: center;
  gap: 10px;
}

.primary-file label,
.secondary-file label {
  min-width: 80px;
  font-weight: 500;
}

.primary-file select,
.secondary-file select {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.column-match {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.match-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 15px;
  align-items: end;
}

.column-selector {
  display: flex;
  flex-direction: column;
}

.column-selector label {
  margin-bottom: 5px;
  font-size: 12px;
  color: #666;
}

.column-selector select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.match-type {
  display: flex;
  flex-direction: column;
  min-width: 120px;
}

.match-type label {
  margin-bottom: 5px;
  font-size: 12px;
  color: #666;
}

.match-type select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.preview-section {
  margin-top: 25px;
}

.preview-section h4 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.preview-controls {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.merge-statistics {
  display: flex;
  gap: 12px;
  font-size: 12px;
  flex-wrap: wrap;
}

.stat-item {
  background: #e8f4fd;
  color: #2c3e50;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #bde0ff;
  font-weight: 500;
}

.stat-item.warning {
  background: #fff3cd;
  color: #856404;
  border-color: #ffeaa7;
}

.preview-btn {
  background: #3498db;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
}

.preview-btn:hover:not(:disabled) {
  background: #2980b9;
}

.preview-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.preview-info {
  font-size: 12px;
  color: #666;
}

.preview-table-container {
  max-height: 400px;
  overflow: auto;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.preview-table th {
  padding: 8px;
  text-align: left;
  border: 1px solid #ddd;
  position: sticky;
  top: 0;
}

/* 一级列头样式 */
.table-group-header {
  background: #3498db !important;
  color: white;
  font-weight: bold;
  text-align: center;
  border: 1px solid #2980b9;
}

/* 二级列头样式 */
.header-level-2 .column-header {
  background: #ecf0f1 !important;
  color: #2c3e50;
  font-weight: 500;
  text-align: center;
  border: 1px solid #bdc3c7;
}

/* 简单模式列头样式 */
.preview-table thead:not(.preview-table thead[v-if="previewHeaderStructure"]) th {
  background: #f8f9fa;
}

.preview-table td {
  padding: 8px;
  border: 1px solid #eee;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-section {
  margin-top: 25px;
  text-align: center;
}

.merge-btn {
  background: #27ae60;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
}

.merge-btn:hover:not(:disabled) {
  background: #229954;
}

.merge-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.result-info {
  text-align: center;
}

.result-info p {
  margin-bottom: 15px;
  color: #27ae60;
  font-weight: 500;
}

.download-btn {
  background: #e67e22;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
}

.download-btn:hover {
  background: #d35400;
}

.error-message {
  background: #e74c3c;
  color: white;
  padding: 12px;
  border-radius: 6px;
  margin-top: 15px;
  text-align: center;
}

@media (max-width: 768px) {
  .match-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .file-item {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .file-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>