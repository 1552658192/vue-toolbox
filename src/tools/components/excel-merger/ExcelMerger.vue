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
            <div class="match-row">
              <div class="column-selector">
                <label>主文件匹配列:</label>
                <select v-model="primaryColumn">
                  <option v-for="col in fileColumns[primaryFileIndex]" :key="col" :value="col">
                    {{ col }}
                  </option>
                </select>
              </div>

              <div class="match-type">
                <label>匹配方式:</label>
                <select v-model="matchType">
                  <option value="exact">完全相等</option>
                  <option value="contains">包含</option>
                  <option value="startsWith">开头匹配</option>
                  <option value="endsWith">结尾匹配</option>
                </select>
              </div>

              <div class="column-selector">
                <label>关联文件匹配列:</label>
                <select v-model="secondaryColumn">
                  <option v-for="col in fileColumns[secondaryFileIndex]" :key="col" :value="col">
                    {{ col }}
                  </option>
                </select>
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
      return (
        this.primaryFileIndex !== null &&
        this.secondaryFileIndex !== null &&
        this.primaryColumn &&
        this.secondaryColumn
      )
    },
    canMerge() {
      return this.canPreview && this.uploadedFiles.length >= 2
    }
  },
  methods: {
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
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target.result)
            const workbook = XLSX.read(data, { type: 'array' })
            const sheets = workbook.SheetNames
            const fileData = {
              name: file.name,
              size: file.size,
              sheets: sheets,
              selectedSheet: sheets[0],
              workbook: workbook,
              data: {}
            }

            // 读取所有工作表数据
            sheets.forEach(sheetName => {
              const worksheet = workbook.Sheets[sheetName]
              const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
              fileData.data[sheetName] = jsonData
            })

            resolve(fileData)
          } catch (error) {
            reject(error)
          }
        }
        reader.onerror = () => reject(new Error('文件读取失败'))
        reader.readAsArrayBuffer(file)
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
      this.resetPreview()
    },

    onSecondaryFileChange() {
      this.secondaryColumn = ''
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

      const primaryColumnIndex = primaryHeaders.indexOf(this.primaryColumn)
      const secondaryColumnIndex = secondaryHeaders.indexOf(this.secondaryColumn)

      if (primaryColumnIndex === -1 || secondaryColumnIndex === -1) {
        throw new Error('找不到指定的匹配列')
      }

      // 创建合并后的列头 - 新逻辑
      const headerResult = this.createMergedHeaders(primaryHeaders, secondaryHeaders, primaryFile.name, secondaryFile.name)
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

      console.log('次要文件映射调试:', {
        secondaryMapSize: secondaryMap.size,
        secondaryMapKeys: Array.from(secondaryMap.keys()).slice(0, 10), // 只显示前10个key
        totalSecondaryRows: secondaryData.length - 1,
        sampleMappingCounts: Array.from(secondaryMap.entries()).slice(0, 5).map(([key, items]) => ({
          key: key,
          matchCount: items.length
        }))
      })

      const mergedData = [mergedHeaders]
      const processedSecondaryKeys = new Set()
      const usedSecondaryIndices = new Set() // 实时追踪已使用的次要文件行索引
      let totalMatchedRows = 0  // 总的匹配生成行数
      let primaryRowsWithMatches = 0  // 主表中有匹配的行数
      let primaryRowsWithoutMatches = 0  // 主表中无匹配的行数

      // 处理主文件数据
      for (let i = 1; i < primaryData.length; i++) {
        const primaryRow = primaryData[i]
        const primaryKeyValue = primaryRow[primaryColumnIndex]

        if (i <= 3) { // 只打印前3行的详细信息，避免日志过多
          console.log(`处理主文件第${i}行, 匹配值: "${primaryKeyValue}"`)
        }

        if (primaryKeyValue === undefined || primaryKeyValue === null || primaryKeyValue === '') {
          // 主表匹配列为空的情况
          if (this.selectedJoinType === 'left' || this.selectedJoinType === 'outer') {
            mergedData.push(this.createMergedRow(primaryRow, null, mergedHeaders, primaryHeaders, secondaryHeaders))
            primaryRowsWithoutMatches++
            if (i <= 3) console.log(`  -> 添加空匹配主表行 (left/outer连接)`)
          } else {
            if (i <= 3) console.log(`  -> 跳过空匹配主表行 (inner/right连接)`)
          }
          continue
        }

        const normalizedKey = this.normalizeMatchValue(primaryKeyValue)
        const matchingSecondaryItems = this.findMatches(normalizedKey, secondaryMap)

        if (i <= 3) {
          console.log(`第${i}行匹配结果: 原值="${primaryKeyValue}", 标准化="${normalizedKey}", 匹配到${matchingSecondaryItems.length}条记录`)
          if (matchingSecondaryItems.length > 0) {
            console.log('匹配的记录:', matchingSecondaryItems.slice(0, 2)) // 只显示前2条
          }
        }

        if (matchingSecondaryItems.length > 0) {
          // 有匹配的情况
          primaryRowsWithMatches++
          matchingSecondaryItems.forEach((item, itemIndex) => {
            mergedData.push(this.createMergedRow(primaryRow, item.row, mergedHeaders, primaryHeaders, secondaryHeaders))
            totalMatchedRows++

            // 实时标记已使用的次要文件行索引
            usedSecondaryIndices.add(item.index)

            if (i <= 3 && itemIndex < 2) {
              console.log(`  -> 创建匹配合并行${mergedData.length - 1}: 主表第${i}行 + 关联表第${item.index}行，已标记次要文件行${item.index}为已使用`)
            }
          })
          processedSecondaryKeys.add(normalizedKey)
        } else {
          // 无匹配的情况
          if (this.selectedJoinType === 'left' || this.selectedJoinType === 'outer') {
            mergedData.push(this.createMergedRow(primaryRow, null, mergedHeaders, primaryHeaders, secondaryHeaders))
            primaryRowsWithoutMatches++
            if (i <= 3) console.log(`  -> 添加无匹配主表行 (left/outer连接)`)
          } else {
            if (i <= 3) console.log(`  -> 跳过无匹配主表行 (inner/right连接)`)
          }
        }
      }

      // 处理右连接和外连接中未匹配的次要文件数据
      let unprocessedSecondaryCount = 0

      if (this.selectedJoinType === 'right' || this.selectedJoinType === 'outer') {
        console.log('次要文件使用情况:', {
          totalSecondaryRows: secondaryData.length - 1,
          usedSecondaryIndices: usedSecondaryIndices.size,
          unusedCount: (secondaryData.length - 1) - usedSecondaryIndices.size,
          sampleUsedIndices: Array.from(usedSecondaryIndices).slice(0, 5)
        })

        // 添加未被使用的次要文件行
        for (let i = 1; i < secondaryData.length; i++) {
          if (!usedSecondaryIndices.has(i)) {
            const secondaryRow = secondaryData[i]
            mergedData.push(this.createMergedRow(null, secondaryRow, mergedHeaders, primaryHeaders, secondaryHeaders))
            unprocessedSecondaryCount++

            if (unprocessedSecondaryCount <= 3) {
              console.log(`添加未匹配的次要文件第${i}行`)
            }
          }
        }
      }

      // 强制检查结果合理性
      const actualTotal = mergedData.length - 1
      const expectedMax = primaryData.length - 1 + secondaryData.length - 1

      if (actualTotal === expectedMax) {
        console.error('🚨 检测到可能的重复数据问题!')
        console.error('实际结果行数等于两表行数之和，这在大多数情况下是错误的')
      }

      console.log('合并结果详细调试:', {
        joinType: this.selectedJoinType,
        primaryRows: primaryData.length - 1,
        secondaryRows: secondaryData.length - 1,
        primaryRowsWithMatches: primaryRowsWithMatches,
        primaryRowsWithoutMatches: primaryRowsWithoutMatches,
        totalMatchedRows: totalMatchedRows,
        unprocessedSecondaryRows: unprocessedSecondaryCount,
        totalResultRows: actualTotal,
        possibleDuplication: actualTotal === expectedMax,
        isPreview: isPreview
      })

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