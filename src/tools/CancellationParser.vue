<template>
    <div class="cancellation-parser">
      <div class="parser-header">
        <h2>Excel取消政策解析器</h2>
        <p class="description">上传Excel文件以解析酒店的取消政策</p>
      </div>
      
      <div class="upload-section">
        <div class="upload-box" @click="triggerFileInput" @dragover="handleDragOver" @drop="handleDrop">
          <div class="upload-icon">📊</div>
          <p class="upload-text">拖放Excel文件到这里或点击上传</p>
          <input type="file" ref="fileInput" accept=".xlsx,.xls" style="display: none;" @change="handleFileSelect">
          <button class="btn">选择文件</button>
        </div>
        <p class="upload-hint">
          支持Excel格式的取消政策数据 (.xlsx, .xls)
        </p>
        
        <div v-if="loading" class="loading">
          <div class="spinner"></div>
          <p>正在解析Excel文件...</p>
        </div>
      </div>
      
      <div v-if="showResults" class="result-section">
        <div class="summary">
          <div class="summary-content">
            已解析 <strong>{{ totalOrders }}</strong> 个订单，共 <strong>{{ totalPolicies }}</strong> 条取消政策
          </div>
          <div class="export-buttons">
            <button class="btn btn-export" @click="exportToExcel">导出为Excel</button>
            <button class="btn btn-json" @click="exportToJson">导出为JSON</button>
          </div>
        </div>
        
        <div class="result-table-container">
          <table class="result-table">
            <thead>
              <tr>
                <th class="order-id-column">订单ID</th>
                <th class="original-policy-column">取消政策（原数据）</th>
                <th class="parsed-policy-column">取消政策（解析后）</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in resultData" :key="index">
                <td class="order-id-cell"><strong>{{ item.orderId }}</strong></td>
                <td><div class="json-data" v-html="item.formattedJson"></div></td>
                <td><div class="policy-container" v-html="item.parsedPolicy"></div></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <div v-else-if="!loading" class="no-data">
        <p>尚未上传或解析任何取消政策数据</p>
        <div class="no-data-icon">📋</div>
      </div>
    </div>
  </template>
  
  <script>
  import * as XLSX from 'xlsx';
  
  export default {
    name: 'CancellationParser',
    
    // 工具配置元数据
    toolConfig: {
      id: 'cancellation-parser',
      name: '取消政策解析器',
      description: '解析Excel中的酒店取消政策数据',
      category: 'data',
      icon: '📊',
      version: '1.0.0',
      author: '工具箱团队',
      tags: ['Excel', '解析', '酒店', '取消政策']
    },
  
    setup() {
      return {
        // 配置也可以通过setup返回
      }
    },
  
    data() {
      return {
        loading: false,
        showResults: false,
        resultData: [],
        totalOrders: 0,
        totalPolicies: 0,
        exportData: []
      }
    },
  
    mounted() {
      // 确保XLSX库已加载
      if (typeof XLSX === 'undefined') {
        console.error('XLSX库加载失败');
      }
    },
  
    methods: {
      triggerFileInput() {
        this.$refs.fileInput.click();
      },
  
      handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
          this.readExcelFile(file);
        }
      },
  
      handleDragOver(event) {
        event.preventDefault();
        event.currentTarget.style.backgroundColor = '#e3f2fd';
      },
  
      handleDragLeave(event) {
        event.currentTarget.style.backgroundColor = '#f8fafc';
      },
  
      handleDrop(event) {
        event.preventDefault();
        event.currentTarget.style.backgroundColor = '#f8fafc';
        
        const file = event.dataTransfer.files[0];
        if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
          this.readExcelFile(file);
        } else {
          alert('请上传Excel文件 (.xlsx 或 .xls)');
        }
      },
  
      async readExcelFile(file) {
        this.loading = true;
        this.showResults = false;
        
        try {
          const data = await this.readFileAsArrayBuffer(file);
          const workbook = XLSX.read(data, { type: 'array' });
          this.parseExcelData(workbook);
        } catch (error) {
          console.error('解析Excel文件时出错:', error);
          alert('解析Excel文件时出错: ' + error.message);
        } finally {
          this.loading = false;
        }
      },
  
      readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = e => resolve(e.target.result);
          reader.onerror = reject;
          reader.readAsArrayBuffer(file);
        });
      },
  
      parseExcelData(workbook) {
        try {
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          this.processResults(jsonData);
        } catch (error) {
          throw new Error('解析Excel数据时出错: ' + error.message);
        }
      },
  
      processResults(data) {
        if (!data || data.length === 0) {
          this.resultData = [];
          this.showResults = false;
          return;
        }
  
        this.resultData = [];
        this.exportData = [];
        let policyCount = 0;
  
        data.forEach(row => {
          const orderId = row['订单ID'] || '未知订单ID';
          const originalPolicy = row['供应商取消政策'] || '';
          
          let parsedPolicy = '';
          let policyItems = 0;
          let parsedPolicyText = '';
  
          try {
            let policyData;
            if (typeof originalPolicy === 'string' && originalPolicy.trim().startsWith('[')) {
              policyData = JSON.parse(originalPolicy);
            } else if (Array.isArray(originalPolicy)) {
              policyData = originalPolicy;
            } else {
              throw new Error('无法解析取消政策格式');
            }
  
            parsedPolicy = this.parseCancellationPolicy(policyData);
            parsedPolicyText = this.getParsedPolicyText(policyData);
            policyItems = policyData.length;
  
            this.exportData.push({
              '订单ID': orderId,
              '原始取消政策': typeof originalPolicy === 'string' ? originalPolicy : JSON.stringify(originalPolicy),
              '解析后取消政策': parsedPolicyText,
              '政策数量': policyItems
            });
          } catch (e) {
            parsedPolicy = '<div class="no-data"><p>解析错误: ' + e.message + '</p></div>';
            
            this.exportData.push({
              '订单ID': orderId,
              '原始取消政策': String(originalPolicy),
              '解析后取消政策': '解析错误: ' + e.message,
              '政策数量': 0
            });
          }
  
          policyCount += policyItems;
  
          this.resultData.push({
            orderId,
            formattedJson: this.formatJsonForDisplay(originalPolicy),
            parsedPolicy
          });
        });
  
        this.totalOrders = data.length;
        this.totalPolicies = policyCount;
        this.showResults = true;
      },
  
      getParsedPolicyText(policyData) {
        if (!policyData || !Array.isArray(policyData) || policyData.length === 0) {
          return '无取消政策数据';
        }
  
        let result = '';
        
        policyData.forEach((policy, index) => {
          const Charge = policy.Charge;
          const fromdate = this.convertTimeZone(policy, policy.FromDate);
          const todate = this.convertTimeZone(policy, policy.ToDate);
          
          let timeZoneTag = '';
          if (index === 0) {
            timeZoneTag = this.timeZoneTag(policy).replace(/<[^>]*>/g, '');
          }
          
          if (timeZoneTag) {
            result += timeZoneTag + ' ';
          }
          
          if (Charge === "false" || Charge === false) {
            result += `${fromdate}前免费取消`;
          } else if ((Charge === "true" || Charge === true) && todate) {
            result += `${todate}到${fromdate}取消收费: ${policy.ChargeAmount || 0} ${policy.Currency || ''}`;
          } else {
            result += `${fromdate}前取消收费: ${policy.ChargeAmount || 0} ${policy.Currency || ''}`;
          }
          
          if (index < policyData.length - 1) {
            result += '; ';
          }
        });
        
        return result;
      },
  
      parseCancellationPolicy(policyData) {
        if (!policyData || !Array.isArray(policyData) || policyData.length === 0) {
          return '<div class="no-data"><p>无取消政策数据</p></div>';
        }
        
        let html = '';
        
        policyData.forEach((policy, index) => {
          const Charge = policy.Charge;
          const fromdate = this.convertTimeZone(policy, policy.FromDate);
          const todate = this.convertTimeZone(policy, policy.ToDate);
          
          let timeZoneTag = '';
          if (index === 0) {
            timeZoneTag = this.timeZoneTag(policy);
          }
          
          if (Charge === "false" || Charge === false) {
            html += `
              <div class="policy-card free-cancellation">
                ${timeZoneTag}
                <div class="policy-text">
                  <span class="policy-date">${fromdate}</span>前免费取消
                </div>
              </div>
            `;
          } else if ((Charge === "true" || Charge === true) && todate) {
            html += `
              <div class="policy-card paid-cancellation">
                ${timeZoneTag}
                <div class="policy-text">
                  <span class="policy-date">${todate}</span>到
                  <span class="policy-date">${fromdate}</span>取消收费:
                  <span class="policy-amount">${policy.ChargeAmount || 0}</span>
                  <span class="policy-currency">${policy.Currency || ''}</span>
                </div>
              </div>
            `;
          } else {
            html += `
              <div class="policy-card paid-cancellation">
                ${timeZoneTag}
                <div class="policy-text">
                  <span class="policy-date">${fromdate}</span>前取消收费:
                  <span class="policy-amount">${policy.ChargeAmount || 0}</span>
                  <span class="policy-currency">${policy.Currency || ''}</span>
                </div>
              </div>
            `;
          }
        });
        
        return html;
      },
  
      convertTimeZone(obj, time) {
        time = this.formatPolicyDateTime(time);
        if (!obj || !obj.hasOwnProperty("TimeZoneKind")) {
          return time;
        }
        
        const TimeZoneKind = obj.TimeZoneKind;
        switch (TimeZoneKind) {
          case 0:
            break;
          case 1:
            const TimeZone = obj.TimeZone;
            if (TimeZone != 0) {
              const dateObj = new Date(time + TimeZone);
              time = this.formatDate(dateObj);
            }
            break;
          case 2:
            break;
          default:
            break;
        }
        return time;
      },
  
      timeZoneTag(obj) {
        let tag = "";
        if (!obj || !obj.hasOwnProperty("TimeZoneKind")) {
          tag = "未知";
        } else {
          const TimeZoneKind = obj.TimeZoneKind;
          switch (TimeZoneKind) {
            case 0:
              tag = "";
              break;
            case 1:
              tag = "北京时间";
              break;
            case 2:
              tag = "酒店当地时间";
              break;
            default:
              break;
          }
        }
        if (tag !== "") {
          return `<span class='timezone-tag'>${tag}</span>`;
        }
        return "";
      },
  
      formatPolicyDateTime(dateTimeStr) {
        if (!dateTimeStr) return "未知时间";
        
        try {
          const date = new Date(dateTimeStr);
          if (!isNaN(date.getTime())) {
            return date.toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            });
          }
          return String(dateTimeStr);
        } catch (e) {
          return String(dateTimeStr);
        }
      },
  
      formatDate(date) {
        return date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        });
      },
  
      formatJsonForDisplay(jsonData) {
        if (typeof jsonData === 'string') {
          try {
            const parsed = JSON.parse(jsonData);
            return this.syntaxHighlight(JSON.stringify(parsed, null, 2));
          } catch (e) {
            return jsonData;
          }
        } else if (typeof jsonData === 'object') {
          return this.syntaxHighlight(JSON.stringify(jsonData, null, 2));
        }
        return jsonData;
      },
  
      syntaxHighlight(json) {
        if (typeof json !== 'string') {
          json = JSON.stringify(json, undefined, 2);
        }
        json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
          let cls = 'json-number';
          if (/^"/.test(match)) {
            if (/:$/.test(match)) {
              cls = 'json-key';
            } else {
              cls = 'json-string';
            }
          } else if (/true|false/.test(match)) {
            cls = 'json-boolean';
          } else if (/null/.test(match)) {
            cls = 'json-null';
          }
          return '<span class="' + cls + '">' + match + '</span>';
        });
      },
  
      exportToExcel() {
        if (this.exportData.length === 0) {
          alert('没有数据可导出');
          return;
        }
  
        try {
          const ws = XLSX.utils.json_to_sheet(this.exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, "取消政策解析结果");
          
          const fileName = `取消政策解析结果_${new Date().toISOString().slice(0, 10)}.xlsx`;
          XLSX.writeFile(wb, fileName);
          
          alert('导出成功！文件已下载');
        } catch (error) {
          alert('导出失败: ' + error.message);
          console.error(error);
        }
      },
  
      exportToJson() {
        if (this.exportData.length === 0) {
          alert('没有数据可导出');
          return;
        }
  
        try {
          const jsonString = JSON.stringify(this.exportData, null, 2);
          const blob = new Blob([jsonString], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          const fileName = `取消政策解析结果_${new Date().toISOString().slice(0, 10)}.json`;
          
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          
          setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }, 100);
          
          alert('导出成功！文件已下载');
        } catch (error) {
          alert('导出失败: ' + error.message);
          console.error(error);
        }
      }
    }
  }
  </script>
  <style scoped>
  .cancellation-parser {
    max-width: 100%;
    padding: 20px;
  }
  
  .parser-header {
    text-align: center;
    margin-bottom: 30px;
  }
  
  .parser-header h2 {
    color: #2c3e50;
    font-size: 24px;
    margin-bottom: 10px;
  }
  
  .description {
    color: #7f8c8d;
    font-size: 16px;
  }
  
  .upload-section {
    margin-bottom: 30px;
    text-align: center;
  }
  
  .upload-box {
    border: 2px dashed #3498db;
    border-radius: 8px;
    padding: 30px;
    text-align: center;
    transition: all 0.3s;
    background-color: #f8fafc;
    cursor: pointer;
    margin-bottom: 15px;
  }
  
  .upload-box:hover {
    background-color: #e8f4ff;
    border-color: #2980b9;
  }
  
  .upload-icon {
    font-size: 48px;
    color: #3498db;
    margin-bottom: 15px;
  }
  
  .upload-text {
    margin-bottom: 15px;
    color: #555;
  }
  
  .upload-hint {
    color: #7f8c8d;
    font-size: 14px;
  }
  
  .btn {
    background-color: #3498db;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 5px;
    cursor: pointer;
    font-size: 16px;
    transition: background-color 0.3s;
    margin: 5px;
  }
  
  .btn:hover {
    background-color: #2980b9;
  }
  
  .btn-export {
    background: linear-gradient(135deg, #27ae60, #2ecc71);
  }
  
  .btn-export:hover {
    background: linear-gradient(135deg, #229954, #27ae60);
  }
  
  .btn-json {
    background: linear-gradient(135deg, #e67e22, #f39c12);
  }
  
  .btn-json:hover {
    background: linear-gradient(135deg, #d35400, #e67e22);
  }
  
  .loading {
    text-align: center;
    padding: 20px;
    margin: 20px 0;
  }
  
  .spinner {
    border: 4px solid #f3f3f3;
    border-top: 4px solid #3498db;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin: 0 auto 15px;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .summary {
    background: linear-gradient(to right, #e3f2fd, #bbdefb);
    padding: 15px;
    border-radius: 8px;
    margin: 20px 0;
    font-size: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
  }
  
  .summary-content {
    flex: 1;
  }
  
  .summary strong {
    color: #1565c0;
  }
  
  .export-buttons {
    display: flex;
    gap: 10px;
  }
  
  .result-table-container {
    overflow-x: auto;
    margin-top: 20px;
  }
  
  .result-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  
  .result-table th, .result-table td {
    border: 1px solid #ddd;
    padding: 15px;
    text-align: left;
    vertical-align: top;
  }
  
  .result-table th {
    background-color: #f2f2f2;
    font-weight: bold;
    position: sticky;
    top: 0;
  }
  
  .result-table tr:nth-child(even) {
    background-color: #f9f9f9;
  }
  
  .result-table tr:hover {
    background-color: #f1f7fd;
  }
  
  .order-id-column {
    width: 120px;
  }
  
  .original-policy-column {
    width: 350px;
  }
  
  .parsed-policy-column {
    width: 450px;
  }
  
  .order-id-cell {
    font-weight: bold;
  }
  
  .json-data {
    font-family: 'Consolas', 'Monaco', monospace;
    background: linear-gradient(to bottom, #f8f9fa, #e9ecef);
    padding: 12px;
    border-radius: 8px;
    overflow-x: auto;
    max-height: 200px;
    overflow-y: auto;
    font-size: 13px;
    line-height: 1.5;
    border: 1px solid #e0e0e0;
  }
  
  .json-key {
    color: #8e44ad;
    font-weight: 600;
  }
  
  .json-string {
    color: #27ae60;
  }
  
  .json-number {
    color: #e67e22;
  }
  
  .json-boolean {
    color: #2980b9;
    font-weight: 600;
  }
  
  .policy-container {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .policy-card {
    background: white;
    border-radius: 10px;
    padding: 18px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
    border-left: 5px solid #3498db;
    transition: transform 0.2s;
  }
  
  .policy-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  }
  
  .free-cancellation {
    border-left-color: #2ecc71;
    background: linear-gradient(to right, #f0fff4, #ffffff);
  }
  
  .paid-cancellation {
    border-left-color: #e74c3c;
    background: linear-gradient(to right, #fff5f5, #ffffff);
  }
  
  .timezone-tag {
    display: inline-block;
    background: linear-gradient(135deg, #2ecc71, #27ae60);
    color: white;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12px;
    margin-bottom: 12px;
    font-weight: 500;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .policy-text {
    font-size: 15px;
    line-height: 1.6;
    margin: 8px 0;
    color: #2c3e50;
  }
  
  .policy-date {
    color: #7f8c8d;
    font-weight: 500;
    background-color: #f8f9fa;
    padding: 4px 8px;
    border-radius: 4px;
    display: inline-block;
    margin: 2px 0;
  }
  
  .policy-amount {
    font-weight: bold;
    color: #e74c3c;
    font-size: 16px;
    background-color: #fff5f5;
    padding: 4px 8px;
    border-radius: 4px;
    display: inline-block;
  }
  
  .policy-currency {
    font-weight: 500;
    color: #7d3c98;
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
  }
  
  @media (max-width: 768px) {
    .upload-box {
      padding: 20px;
    }
    
    .result-table {
      font-size: 14px;
    }
    
    .order-id-column {
      width: 100px;
    }
    
    .original-policy-column {
      width: 300px;
    }
    
    .parsed-policy-column {
      width: 350px;
    }
    
    .summary {
      flex-direction: column;
      gap: 15px;
    }
    
    .export-buttons {
      flex-direction: column;
    }
    
    .btn {
      width: 100%;
      margin: 5px 0;
    }
  }
  
  @media (max-width: 480px) {
    .parser-header h2 {
      font-size: 20px;
    }
    
    .upload-box {
      padding: 15px;
    }
    
    .result-table th, .result-table td {
      padding: 10px;
    }
    
    .policy-card {
      padding: 12px;
    }
  }
  </style>
  