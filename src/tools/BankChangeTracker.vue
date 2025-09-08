<template>
    <div class="bank-change-tracker">
      <div class="tracker-header">
        <h2>酒店银行信息变更记录</h2>
        <button v-if="showExport" class="export-btn upload-btn export-btn no-print" @click="exportToPDF" style="display: inline-block;">
          导出PDF
        </button>
      </div>
      
      <div class="upload-area">
        <p>请上传包含酒店银行变更信息的Excel文件(.xlsx)</p>
        <button class="upload-btn" @click="triggerFileInput">选择文件</button>
        <input type="file" ref="fileInput" accept=".xlsx" @change="handleFileSelect" style="display: none;"/>
        <p v-if="fileName" class="file-name">已选择文件: {{ fileName }}</p>
        
        <div v-if="error" class="error-message">{{ error }}</div>
        <div v-if="success" class="success-message">{{ success }}</div>
        
        <div class="format-info">
          <div><span class="info-icon">i</span> 支持两种变更信息格式：</div>
          <div>1. 对象格式: {"oldInfo": {"bank_name": "旧值"}, "newInfo": {"bank_name": "新值"}}</div>
          <div>2. 数组格式: [{"Field":"bank_name", "FieldName":"银行名称", "OldValue":"旧值", "NewValue":"新值"}]</div>
        </div>
      </div>
      
      <div v-if="showSheetSelector" class="sheet-selector">
        <label for="sheetSelect">选择工作表: </label>
        <select id="sheetSelect" v-model="selectedSheet" @change="changeSheet">
          <option v-for="sheet in sheetNames" :key="sheet" :value="sheet">
            {{ sheet }}
          </option>
        </select>
      </div>
      
      <div v-if="showExportOptions" class="export-options">
        <label>
          <input type="checkbox" v-model="includeFilters" /> 包含当前筛选结果
        </label>
        <label>
          <input type="checkbox" v-model="includeTimestamp" /> 包含导出时间戳
        </label>
      </div>
      
      <div v-if="showFilters" class="filter-container">
        <input type="text" v-model="hotelFilter" placeholder="筛选酒店名称..." />
        <input type="text" v-model="changeFilter" placeholder="筛选变更字段..." />
      </div>
      
      <div v-if="loading" class="loading">
        <p>正在处理数据，请稍候...</p>
      </div>
      
      <div class="table-container">
        <table v-if="filteredData.length > 0">
          <thead>
            <tr>
              <th v-for="header in headers" :key="header">{{ header }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in filteredData" :key="index">
              <td v-for="header in headers" :key="header">
                <template v-if="isChangeColumn(header)">
                  <div class="change-details" v-html="formatChangeDetails(item[header])"></div>
                </template>
                <template v-else>
                  {{ item[header] || '' }}
                </template>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-else-if="!loading" class="no-data">
          <p>尚未上传或解析任何数据</p>
          <div class="no-data-icon">📋</div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import * as XLSX from 'xlsx';
  import html2pdf from 'html2pdf.js';
  
  export default {
    name: 'BankChangeTracker',
    
    // 工具配置元数据
    toolConfig: {
      id: 'bank-change-tracker',
      name: '银行变更记录',
      description: '解析酒店银行信息变更记录的Excel文件',
      category: 'data',
      icon: '🏦',
      version: '1.0.0',
      author: '工具箱团队',
      tags: ['Excel', '银行', '变更记录', '解析']
    },
  
    data() {
      return {
        loading: false,
        fileName: '',
        error: '',
        success: '',
        workbook: null,
        sheetNames: [],
        selectedSheet: '',
        headers: [],
        rawData: [],
        hotelFilter: '',
        changeFilter: '',
        includeFilters: true,
        includeTimestamp: true,
        showSheetSelector: false,
        showFilters: false,
        showExport: false,
        showExportOptions: false
      };
    },
  
    computed: {
      filteredData() {
        if (!this.rawData.length) return [];
        
        const hotelKeyword = this.hotelFilter.toLowerCase();
        const changeKeyword = this.changeFilter.toLowerCase();
        
        return this.rawData.filter(item => {
          // 酒店名称筛选
          let hotelMatch = false;
          if (!hotelKeyword) hotelMatch = true;
          
          for (const [key, value] of Object.entries(item)) {
            if (key.toLowerCase().includes('酒店') || key.toLowerCase().includes('name')) {
              const cellValue = String(value || '').toLowerCase();
              if (cellValue.includes(hotelKeyword)) {
                hotelMatch = true;
                break;
              }
            }
          }
          
          // 变更信息筛选
          let changeMatch = false;
          if (!changeKeyword) changeMatch = true;
          
          for (const [key, value] of Object.entries(item)) {
            if (this.isChangeColumn(key)) {
              const changeText = this.formatChangeDetails(value, true).toLowerCase();
              if (changeText.includes(changeKeyword)) {
                changeMatch = true;
                break;
              }
            }
          }
          
          return hotelMatch && changeMatch;
        });
      }
    },
  
    methods: {
      triggerFileInput() {
        this.$refs.fileInput.click();
      },
  
      async handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
  
        this.resetState();
        this.fileName = file.name;
        this.loading = true;
  
        try {
          const data = await this.readFileAsArrayBuffer(file);
          this.workbook = XLSX.read(data, { type: 'array' });
          this.sheetNames = this.workbook.SheetNames;
          this.selectedSheet = this.sheetNames[0];
          this.showSheetSelector = true;
          await this.processSheet(this.selectedSheet);
        } catch (error) {
          this.error = `文件解析错误: ${error.message}`;
          console.error(error);
        } finally {
          this.loading = false;
        }
      },
  
      async changeSheet() {
        if (this.workbook && this.selectedSheet) {
          this.loading = true;
          try {
            await this.processSheet(this.selectedSheet);
          } catch (error) {
            this.error = `工作表处理错误: ${error.message}`;
          } finally {
            this.loading = false;
          }
        }
      },
  
      async processSheet(sheetName) {
        const sheet = this.workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        
        if (!Array.isArray(jsonData) || jsonData.length === 0) {
          throw new Error('工作表没有数据或数据格式不正确');
        }
  
        this.rawData = jsonData;
        this.headers = Object.keys(jsonData[0]);
        this.success = `成功加载 ${jsonData.length} 条记录`;
        this.showFilters = true;
        this.showExport = true;
        this.showExportOptions = true;
      },
  
      readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = e => resolve(e.target.result);
          reader.onerror = reject;
          reader.readAsArrayBuffer(file);
        });
      },
  
      isChangeColumn(header) {
        return header.includes('更改信息') || header.includes('变更详情') || header.includes('变更信息');
      },
  
      formatChangeDetails(changeData, textOnly = false) {
        if (!changeData) return textOnly ? '无变更信息' : '<div class="change-details">无变更信息</div>';
        
        try {
          let changes;
          if (typeof changeData === 'string') {
            try {
              const jsonString = changeData.replace(/\\"/g, '"');
              changes = JSON.parse(jsonString);
            } catch (e) {
              return textOnly ? changeData : `<div class="change-details">${changeData}</div>`;
            }
          } else if (typeof changeData === 'object') {
            changes = changeData;
          } else {
            return textOnly ? '无变更信息' : '<div class="change-details">无变更信息</div>';
          }
  
          let html = '';
          let text = '';
          
          if (Array.isArray(changes)) {
            changes.forEach(change => {
              const oldValue = change.OldValue !== undefined ? String(change.OldValue) : '';
              const newValue = change.NewValue !== undefined ? String(change.NewValue) : '';
              
              if (oldValue || newValue) {
                const changeText = this.generateChangeText(change.FieldName || change.Field, oldValue, newValue);
                html += `<div>${changeText}</div>`;
                text += changeText + '; ';
              }
            });
          } else if (typeof changes === 'object') {
            const fields = [
              { key: 'bank_name', label: '银行名称' },
              { key: 'bank_account', label: '银行卡号' },
              { key: 'bank_swift_code', label: 'SWIFT Code' },
              { key: 'beneficiary_account_name', label: '收款人账户名' },
              { key: 'bank_address', label: '银行地址' },
              { key: 'return_comm_date', label: 'Bank Code' },
              { key: 'legal_type', label: '公司类型' },
              { key: 'post_code', label: '邮政编码' }
            ];
            
            const newInfo = changes.newInfo || changes.new || {};
            const oldInfo = changes.oldInfo || changes.old || {};
            
            fields.forEach(field => {
              const newValue = newInfo[field.key];
              const oldValue = oldInfo[field.key];
              
              if (newValue !== undefined || oldValue !== undefined) {
                const changeText = this.generateChangeText(field.label, oldValue, newValue);
                html += `<div>${changeText}</div>`;
                text += changeText + '; ';
              }
            });
          }
  
          if (textOnly) {
            return text || '无变更信息';
          }
          
          return html ? `<div class="change-details">${html}</div>` : '<div class="change-details">无变更信息</div>';
        } catch (e) {
          console.error('变更信息解析错误:', e);
          return textOnly ? '解析错误' : `<span class="json-error">无法解析变更信息</span>`;
        }
      },
  
      generateChangeText(label, oldValue, newValue) {
        oldValue = oldValue !== undefined && oldValue !== null ? String(oldValue) : '';
        newValue = newValue !== undefined && newValue !== null ? String(newValue) : '';
        
        if (!oldValue && !newValue) return '';
        
        let text = `<strong>${label}:</strong> `;
        
        if (oldValue && newValue && oldValue !== newValue) {
          text += `<span class="old-value">${oldValue}</span> <span class="arrow">→</span> <span class="new-value">${newValue}</span>`;
        } else if (!oldValue && newValue) {
          text += `<span class="new-value">${newValue}</span> <em>(新增)</em>`;
        } else if (oldValue && !newValue) {
          text += `<span class="old-value">${oldValue}</span> <em>(已删除)</em>`;
        } else {
          text += `<span>${newValue || oldValue}</span>`;
        }
        
        return text;
      },
  
      async exportToPDF() {
        if (this.filteredData.length === 0) {
          this.error = '没有数据可导出';
          return;
        }
  
        this.loading = true;
  
        try {
          // 创建PDF内容
          const pdfContent = document.createElement('div');
          pdfContent.style.padding = '20px';
          pdfContent.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  
          // 添加标题
          const title = document.createElement('h2');
          title.textContent = '酒店银行信息变更记录';
          title.style.color = '#2c3e50';
          title.style.borderBottom = '2px solid #ecf0f1';
          title.style.paddingBottom = '10px';
          title.style.marginTop = '0';
          pdfContent.appendChild(title);
  
          // 添加时间戳
          if (this.includeTimestamp) {
            const timestamp = document.createElement('p');
            timestamp.textContent = '导出时间: ' + new Date().toLocaleString('zh-CN');
            timestamp.style.color = '#7f8c8d';
            timestamp.style.marginBottom = '20px';
            pdfContent.appendChild(timestamp);
          }
  
          // 添加筛选条件
          if (this.includeFilters && (this.hotelFilter || this.changeFilter)) {
            const filterInfo = document.createElement('p');
            let filterText = '当前筛选条件: ';
            if (this.hotelFilter) filterText += `酒店名称包含"${this.hotelFilter}"`;
            if (this.hotelFilter && this.changeFilter) filterText += ', ';
            if (this.changeFilter) filterText += `变更字段包含"${this.changeFilter}"`;
            
            filterInfo.textContent = filterText;
            filterInfo.style.color = '#7f8c8d';
            filterInfo.style.marginBottom = '20px';
            filterInfo.style.fontStyle = 'italic';
            pdfContent.appendChild(filterInfo);
          }
  
          // 创建表格
          const table = document.createElement('table');
          table.style.width = '100%';
          table.style.borderCollapse = 'collapse';
          table.style.marginTop = '20px';
  
          // 表头
          const thead = document.createElement('thead');
          const headerRow = document.createElement('tr');
          this.headers.forEach(header => {
            const th = document.createElement('th');
            th.textContent = header;
            th.style.border = '1px solid #ddd';
            th.style.padding = '8px';
            th.style.backgroundColor = '#2c3e50';
            th.style.color = 'white';
            th.style.textAlign = 'left';
            headerRow.appendChild(th);
          });
          thead.appendChild(headerRow);
          table.appendChild(thead);
  
          // 表格内容
          const tbody = document.createElement('tbody');
          this.filteredData.forEach(item => {
            const row = document.createElement('tr');
            row.style.borderBottom = '1px solid #ddd';
  
            this.headers.forEach(header => {
              const td = document.createElement('td');
              td.style.border = '1px solid #ddd';
              td.style.padding = '8px';
              
              if (this.isChangeColumn(header)) {
                td.innerHTML = this.formatChangeDetails(item[header]);
              } else {
                td.textContent = item[header] || '';
              }
              
              row.appendChild(td);
            });
            
            tbody.appendChild(row);
          });
          table.appendChild(tbody);
          pdfContent.appendChild(table);
  
          // PDF选项
          const options = {
            margin: [10, 15, 10, 15],
            filename: `酒店银行信息变更记录_${new Date().toISOString().slice(0, 10)}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
          };
  
          // 生成PDF
          await html2pdf().from(pdfContent).set(options).save();
          this.success = 'PDF导出成功';
        } catch (error) {
          this.error = `PDF导出失败: ${error.message}`;
          console.error(error);
        } finally {
          this.loading = false;
        }
      },
  
      resetState() {
        this.error = '';
        this.success = '';
        this.fileName = '';
        this.rawData = [];
        this.headers = [];
        this.hotelFilter = '';
        this.changeFilter = '';
        this.showSheetSelector = false;
        this.showFilters = false;
        this.showExport = false;
        this.showExportOptions = false;
      }
    }
  };
  </script>

  <style>
  .bank-change-tracker {
    max-width: 100%;
    padding: 20px;
  }
  
  .tracker-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
    border-bottom: 2px solid #ecf0f1;
    padding-bottom: 15px;
  }
  
  .tracker-header h2 {
    color: #2c3e50;
    margin: 0;
    font-weight: 600;
  }
  
  .upload-area {
    background: #f9f9f9;
    border: 2px dashed #bdc3c7;
    padding: 30px;
    text-align: center;
    margin-bottom: 25px;
    border-radius: 8px;
    transition: all 0.3s ease;
  }
  
  .upload-area:hover {
    border-color: #3498db;
    background-color: #f0f8ff;
  }
  
  .upload-btn {
    background: #3498db;
    color: white;
    padding: 12px 20px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 500;
    transition: background 0.3s ease;
    margin: 0 5px;
  }
  
  .upload-btn:hover {
    background: #2980b9;
  }
  
  .export-btn {
    background: #27ae60;
  }
 .export-btn:hover {
    background: #219653;
  }

.file-name {
  margin-top: 15px;
  font-weight: 500;
  color: #2c3e50;
}

.error-message {
  color: #e74c3c;
  margin: 15px 0;
  padding: 10px;
  background-color: #fdedec;
  border-radius: 5px;
  border-left: 4px solid #e74c3c;
}

.success-message {
  color: #27ae60;
  margin: 15px 0;
  padding: 10px;
  background-color: #eafaf1;
  border-radius: 5px;
  border-left: 4px solid #27ae60;
}

.format-info {
  margin-top: 15px;
  font-size: 14px;
  color: #7f8c8d;
  background-color: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  border-left: 4px solid #3498db;
}

.info-icon {
  display: inline-block;
  width: 20px;
  height: 20px;
  background-color: #3498db;
  color: white;
  text-align: center;
  border-radius: 50%;
  margin-right: 8px;
  font-weight: bold;
  line-height: 20px;
  font-size: 12px;
}

.sheet-selector {
  margin: 15px 0;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.sheet-selector label {
  font-weight: 500;
  margin-right: 10px;
}

.sheet-selector select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
}

.export-options {
  margin: 15px 0;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.export-options label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.filter-container {
  margin: 15px 0;
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.filter-container input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 200px;
  font-size: 14px;
}

.loading {
  text-align: center;
  margin: 25px 0;
  padding: 20px;
  color: #7f8c8d;
}

.table-container {
  overflow-x: auto;
  margin-top: 20px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

table {
  border-collapse: collapse;
  width: 100%;
  font-size: 14px;
}

th, td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: left;
  vertical-align: top;
}

th {
  background-color: #2c3e50;
  color: white;
  font-weight: 600;
  position: sticky;
  top: 0;
}

tr:nth-child(even) {
  background-color: #f9f9f9;
}

tr:hover {
  background-color: #f1f8ff;
}

.change-details {
  padding: 8px;
  background-color: #f8f9fa;
  border-radius: 6px;
  font-size: 13px;
  line-height: 1.5;
}

.old-value {
  color: #e74c3c;
  text-decoration: line-through;
  background-color: #fdedec;
  padding: 2px 4px;
  border-radius: 3px;
  margin: 2px 0;
  display: inline-block;
}

.new-value {
  color: #27ae60;
  font-weight: bold;
  background-color: #eafaf1;
  padding: 2px 4px;
  border-radius: 3px;
  margin: 2px 0;
  display: inline-block;
}

.arrow {
  color: #7f8c8d;
  margin: 0 8px;
  font-weight: bold;
}

.json-error {
  color: #e74c3c;
  font-style: italic;
  background-color: #fdedec;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
}

.no-data {
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
  font-style: italic;
}

.no-data-icon {
  font-size: 48px;
  margin-top: 10px;
  opacity: 0.5;
}
</style>
  