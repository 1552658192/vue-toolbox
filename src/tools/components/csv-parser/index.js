import CsvParser from './CsvParser.vue'

export const toolConfig = {
  id: 'csv-parser',
  name: 'CSV编码解析器',
  description: '智能检测并修复CSV文件编码，支持Excel转换，解决中文乱码问题',
  category: 'office',
  icon: '📄',
  version: '1.0.0',
  author: 'ToolKit Team',
  tags: ['CSV', '编码转换', 'GB18030', '中文乱码', 'Excel', '办公工具'],
  featured: true,
  popular: false,
  downloadCount: 0,
  rating: 5.0,
  size: '35KB'
}

export default CsvParser
