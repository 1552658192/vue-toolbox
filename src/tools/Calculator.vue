<template>
    <div class="calculator">
      <div class="display">
        <input 
          v-model="displayValue" 
          type="text" 
          readonly 
          placeholder="0"
          class="display-input"
        />
      </div>
      
      <div class="buttons">
        <button v-for="btn in buttons" :key="btn.value" 
                @click="handleButtonClick(btn.value)"
                :class="['calc-btn', btn.class]">
          {{ btn.label }}
        </button>
      </div>
    </div>
  </template>
  
  <script>
  import { ref } from 'vue'
  
  export default {
    name: 'Calculator',
      // 工具配置元数据
    toolConfig: {
        id: 'calculator',
        name: '计算器',
        description: '功能完整的科学计算器',
        category: 'math',
        icon: '🧮',
        version: '1.2.0',
        author: '工具箱团队',
        tags: ['数学', '计算', '科学']
    },
    setup() {
      const displayValue = ref('')
      const buttons = [
        { value: '7', label: '7' }, { value: '8', label: '8' }, 
        { value: '9', label: '9' }, { value: '/', label: '/' },
        { value: '4', label: '4' }, { value: '5', label: '5' }, 
        { value: '6', label: '6' }, { value: '*', label: '×' },
        { value: '1', label: '1' }, { value: '2', label: '2' }, 
        { value: '3', label: '3' }, { value: '-', label: '-' },
        { value: '0', label: '0' }, { value: '.', label: '.' }, 
        { value: '=', label: '=', class: 'equals-btn' },
        { value: '+', label: '+' },
        { value: 'clear', label: 'C', class: 'clear-btn' },
        { value: 'backspace', label: '⌫', class: 'backspace-btn' }
      ]
  
      const handleButtonClick = (value) => {
        switch(value) {
          case '=':
            calculate()
            break
          case 'clear':
            displayValue.value = ''
            break
          case 'backspace':
            displayValue.value = displayValue.value.slice(0, -1)
            break
          default:
            displayValue.value += value
        }
      }
  
      const calculate = () => {
        try {
          const result = eval(displayValue.value.replace('×', '*'))
          displayValue.value = result.toString()
        } catch (error) {
          displayValue.value = '错误'
          setTimeout(() => {
            displayValue.value = ''
          }, 1000)
        }
      }
  
      // 键盘支持
      const handleKeydown = (event) => {
        if (/[0-9+\-*/.=]|Enter|Backspace|Escape/.test(event.key)) {
          event.preventDefault()
          if (event.key === 'Enter' || event.key === '=') {
            calculate()
          } else if (event.key === 'Backspace') {
            displayValue.value = displayValue.value.slice(0, -1)
          } else if (event.key === 'Escape') {
            displayValue.value = ''
          } else {
            displayValue.value += event.key
          }
        }
      }
  
      // 添加键盘事件监听
      window.addEventListener('keydown', handleKeydown)
  
      // 组件卸载时清理
      return {
        displayValue,
        buttons,
        handleButtonClick,
        // 清理函数
        __cleanup: () => {
          window.removeEventListener('keydown', handleKeydown)
        }
      }
    }
  }
  </script>
  
  <style scoped>
  .calculator {
    max-width: 320px;
    margin: 0 auto;
    padding: 20px;
  }
  /* ... 样式代码 ... */
  </style>
  