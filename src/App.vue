<template>
  <div id="app">
    <!-- 背景装饰元素 -->
    <div class="bg-decoration">
      <div class="bg-gradient"></div>
      <div class="bg-dots"></div>
      <div class="floating-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
    
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  /* 主色调 - 清爽白色主题 */
  --primary-color: #ffffff;
  --primary-light: #f8fafc;
  --primary-dark: #e2e8f0;
  --primary-gradient: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
  
  /* 辅助色 - 优雅配色 */
  --secondary-color: #64748b;
  --accent-color: #475569;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  
  /* 渐变色 - 白色为主的渐变 */
  --gradient-1: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
  --gradient-2: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  --gradient-3: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  --gradient-4: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  --gradient-accent: linear-gradient(135deg, #475569 0%, #334155 100%);
  
  /* 背景色 - 白色主题 */
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
  --bg-tertiary: #f1f5f9;
  --bg-card: rgba(255, 255, 255, 0.95);
  --bg-card-hover: rgba(255, 255, 255, 1);
  
  /* 文字颜色 */
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-tertiary: #64748b;
  --text-muted: #94a3b8;
  
  /* 阴影 - 柔和的白色主题阴影 */
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04);
  --shadow-neon: 0 0 20px rgba(71, 85, 105, 0.15);
  --shadow-glow: 0 0 30px rgba(71, 85, 105, 0.1);
  
  /* 边框 */
  --border-color: rgba(226, 232, 240, 0.8);
  --border-light: rgba(241, 245, 249, 0.8);
  --border-accent: rgba(71, 85, 105, 0.2);
  --border-radius: 16px;
  --border-radius-lg: 24px;
  
  /* 间距 */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 
               'Oxygen', 'Ubuntu', 'Cantarell', 'Inter', 'Fira Sans', 'Droid Sans', 
               'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: var(--bg-primary);
  color: var(--text-primary);
  overflow-x: hidden;
}

#app {
  min-height: 100vh;
  position: relative;
}

/* 背景装饰 */
.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  overflow: hidden;
}

.bg-gradient {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at top, rgba(71, 85, 105, 0.02) 0%, transparent 50%),
              radial-gradient(ellipse at bottom right, rgba(100, 116, 139, 0.02) 0%, transparent 50%);
  animation: gradientShift 20s ease-in-out infinite alternate;
}

.bg-dots {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(circle at 25% 25%, rgba(71, 85, 105, 0.05) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: dotsFloat 30s linear infinite;
}

.floating-shapes {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: var(--gradient-2);
  opacity: 0.05;
  animation: float 20s ease-in-out infinite;
}

.shape-1 {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 80%;
  animation-delay: 0s;
}

.shape-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  left: 10%;
  animation-delay: 7s;
}

.shape-3 {
  width: 100px;
  height: 100px;
  top: 80%;
  right: 20%;
  animation-delay: 14s;
}

/* 动画 */
@keyframes gradientShift {
  0%, 100% { 
    transform: scale(1) rotate(0deg);
    opacity: 0.8;
  }
  50% { 
    transform: scale(1.1) rotate(180deg);
    opacity: 1;
  }
}

@keyframes dotsFloat {
  0% { transform: translateY(0px); }
  100% { transform: translateY(-50px); }
}

@keyframes float {
  0%, 100% { transform: translateY(0px) scale(1); }
  33% { transform: translateY(-30px) scale(1.1); }
  66% { transform: translateY(-15px) scale(0.9); }
}

/* 全局按钮样式 */
button {
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: var(--border-radius);
  position: relative;
  overflow: hidden;
}

button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

button:hover::before {
  left: 100%;
}

button:focus {
  outline: 2px solid var(--accent-color);
  outline-offset: 2px;
}

button:active {
  transform: scale(0.98);
}

/* 全局输入框样式 */
input {
  font-family: inherit;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-primary);
  border-radius: var(--border-radius);
  transition: all 0.3s ease;
  backdrop-filter: blur(20px);
}

input::placeholder {
  color: var(--text-tertiary);
}

input:focus {
  outline: none;
  border-color: var(--accent-color);
  box-shadow: 0 0 20px rgba(71, 85, 105, 0.2);
  background: rgba(255, 255, 255, 0.95);
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-secondary);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: var(--gradient-2);
  border-radius: 4px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--accent-color);
}

/* 工具提示样式 */
.tooltip {
  position: relative;
}

.tooltip::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-tertiary);
  color: var(--text-primary);
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
}

.tooltip:hover::after {
  opacity: 1;
  visibility: visible;
  transform: translateX(-50%) translateY(-5px);
}

/* 加载动画 */
.loading {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid var(--border-color);
  border-radius: 50%;
  border-top-color: var(--accent-color);
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  :root {
    --spacing-xl: 24px;
    --spacing-2xl: 32px;
  }
  
  body {
    font-size: 14px;
  }
  
  .floating-shapes {
    display: none;
  }
}

/* 高对比度模式支持 */
@media (prefers-contrast: high) {
  :root {
    --bg-card: rgba(255, 255, 255, 0.1);
    --border-color: rgba(255, 255, 255, 0.3);
  }
}

/* 减少动画模式支持 */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* 打印样式 */
@media print {
  .bg-decoration {
    display: none;
  }
  
  * {
    background: white !important;
    color: black !important;
  }
}
</style>