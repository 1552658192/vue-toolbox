<template>
  <div class="color-converter">
    <h2 class="tool-title">颜色代码转换工具</h2>
    
    <div class="color-preview-section">
      <div class="color-preview" :style="{ backgroundColor: currentColor }">
        <div class="preview-overlay">
          <span class="preview-text">当前颜色预览</span>
        </div>
      </div>
    </div>

    <div class="converter-container">
      <div class="input-section">
        <div class="input-group">
          <label>HEX 颜色代码</label>
          <div class="input-wrapper">
            <input
              v-model="hexInput"
              type="text"
              placeholder="#FF0000 或 FF0000"
              class="color-input"
              @input="convertFromHex"
            />
            <div class="color-swatch" :style="{ backgroundColor: hexInput }"></div>
          </div>
        </div>

        <div class="input-group">
          <label>RGB 颜色值</label>
          <div class="rgb-inputs">
            <div class="rgb-component">
              <label>R</label>
              <input
                v-model.number="rgbInput.r"
                type="number"
                min="0"
                max="255"
                class="rgb-input"
                @input="convertFromRgb"
              />
            </div>
            <div class="rgb-component">
              <label>G</label>
              <input
                v-model.number="rgbInput.g"
                type="number"
                min="0"
                max="255"
                class="rgb-input"
                @input="convertFromRgb"
              />
            </div>
            <div class="rgb-component">
              <label>B</label>
              <input
                v-model.number="rgbInput.b"
                type="number"
                min="0"
                max="255"
                class="rgb-input"
                @input="convertFromRgb"
              />
            </div>
          </div>
        </div>

        <div class="input-group">
          <label>HSL 颜色值</label>
          <div class="hsl-inputs">
            <div class="hsl-component">
              <label>H</label>
              <input
                v-model.number="hslInput.h"
                type="number"
                min="0"
                max="360"
                class="hsl-input"
                @input="convertFromHsl"
              />
            </div>
            <div class="hsl-component">
              <label>S</label>
              <input
                v-model.number="hslInput.s"
                type="number"
                min="0"
                max="100"
                class="hsl-input"
                @input="convertFromHsl"
              />
            </div>
            <div class="hsl-component">
              <label>L</label>
              <input
                v-model.number="hslInput.l"
                type="number"
                min="0"
                max="100"
                class="hsl-input"
                @input="convertFromHsl"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="output-section">
        <div class="output-group">
          <label>CSS 格式输出</label>
          <div class="output-formats">
            <div class="format-item">
              <span class="format-label">HEX:</span>
              <code class="format-value">{{ outputFormats.hex }}</code>
              <button @click="copyToClipboard(outputFormats.hex)" class="copy-btn">复制</button>
            </div>
            <div class="format-item">
              <span class="format-label">RGB:</span>
              <code class="format-value">{{ outputFormats.rgb }}</code>
              <button @click="copyToClipboard(outputFormats.rgb)" class="copy-btn">复制</button>
            </div>
            <div class="format-item">
              <span class="format-label">RGBA:</span>
              <code class="format-value">{{ outputFormats.rgba }}</code>
              <button @click="copyToClipboard(outputFormats.rgba)" class="copy-btn">复制</button>
            </div>
            <div class="format-item">
              <span class="format-label">HSL:</span>
              <code class="format-value">{{ outputFormats.hsl }}</code>
              <button @click="copyToClipboard(outputFormats.hsl)" class="copy-btn">复制</button>
            </div>
            <div class="format-item">
              <span class="format-label">HSLA:</span>
              <code class="format-value">{{ outputFormats.hsla }}</code>
              <button @click="copyToClipboard(outputFormats.hsla)" class="copy-btn">复制</button>
            </div>
          </div>
        </div>

        <div class="output-group">
          <label>其他格式</label>
          <div class="output-formats">
            <div class="format-item">
              <span class="format-label">HSV:</span>
              <code class="format-value">{{ outputFormats.hsv }}</code>
              <button @click="copyToClipboard(outputFormats.hsv)" class="copy-btn">复制</button>
            </div>
            <div class="format-item">
              <span class="format-label">CMYK:</span>
              <code class="format-value">{{ outputFormats.cmyk }}</code>
              <button @click="copyToClipboard(outputFormats.cmyk)" class="copy-btn">复制</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="color-picker-section">
      <div class="picker-group">
        <label>颜色选择器</label>
        <input
          v-model="colorPicker"
          type="color"
          class="color-picker"
          @input="convertFromPicker"
        />
      </div>
    </div>

    <div class="preset-colors-section">
      <div class="presets-card">
        <h3>常用颜色</h3>
        <div class="presets-grid">
          <div 
            v-for="preset in presetColors" 
            :key="preset.name"
            class="preset-item"
            :style="{ backgroundColor: preset.hex }"
            @click="loadPresetColor(preset)"
            :title="preset.name"
          >
            <span class="preset-name">{{ preset.name }}</span>
            <span class="preset-hex">{{ preset.hex }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="statusMessage" class="status-message" :class="statusType">
      {{ statusMessage }}
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed } from 'vue'

export default {
  name: 'ColorConverter',
  setup() {
    const hexInput = ref('#FF0000')
    const rgbInput = reactive({ r: 255, g: 0, b: 0 })
    const hslInput = reactive({ h: 0, s: 100, l: 50 })
    const colorPicker = ref('#FF0000')
    const statusMessage = ref('')
    const statusType = ref('')

    const presetColors = [
      { name: '红色', hex: '#FF0000' },
      { name: '绿色', hex: '#00FF00' },
      { name: '蓝色', hex: '#0000FF' },
      { name: '黄色', hex: '#FFFF00' },
      { name: '青色', hex: '#00FFFF' },
      { name: '品红', hex: '#FF00FF' },
      { name: '黑色', hex: '#000000' },
      { name: '白色', hex: '#FFFFFF' },
      { name: '灰色', hex: '#808080' },
      { name: '银色', hex: '#C0C0C0' },
      { name: '栗色', hex: '#800000' },
      { name: '橄榄', hex: '#808000' },
      { name: '酸橙', hex: '#00FF00' },
      { name: '蓝绿', hex: '#008080' },
      { name: '海军', hex: '#000080' },
      { name: '紫色', hex: '#800080' }
    ]

    const currentColor = computed(() => {
      return hexInput.value || '#000000'
    })

    const outputFormats = computed(() => {
      const r = Math.round(rgbInput.r)
      const g = Math.round(rgbInput.g)
      const b = Math.round(rgbInput.b)
      const h = Math.round(hslInput.h)
      const s = Math.round(hslInput.s)
      const l = Math.round(hslInput.l)

      // 计算HSV
      const max = Math.max(r, g, b) / 255
      const min = Math.min(r, g, b) / 255
      const delta = max - min
      let hsv_h = 0
      if (delta !== 0) {
        if (max === r / 255) hsv_h = ((g - b) / 255 / delta) % 6
        else if (max === g / 255) hsv_h = (b - r) / 255 / delta + 2
        else hsv_h = (r - g) / 255 / delta + 4
      }
      hsv_h = Math.round(hsv_h * 60)
      if (hsv_h < 0) hsv_h += 360
      const hsv_s = max === 0 ? 0 : Math.round((delta / max) * 100)
      const hsv_v = Math.round(max * 100)

      // 计算CMYK
      const k = 1 - max
      const c = k === 1 ? 0 : Math.round(((1 - r / 255 - k) / (1 - k)) * 100)
      const m = k === 1 ? 0 : Math.round(((1 - g / 255 - k) / (1 - k)) * 100)
      const y = k === 1 ? 0 : Math.round(((1 - b / 255 - k) / (1 - k)) * 100)
      const cmyk_k = Math.round(k * 100)

      return {
        hex: hexInput.value.toUpperCase(),
        rgb: `rgb(${r}, ${g}, ${b})`,
        rgba: `rgba(${r}, ${g}, ${b}, 1)`,
        hsl: `hsl(${h}, ${s}%, ${l}%)`,
        hsla: `hsla(${h}, ${s}%, ${l}%, 1)`,
        hsv: `hsv(${hsv_h}, ${hsv_s}%, ${hsv_v}%)`,
        cmyk: `cmyk(${c}%, ${m}%, ${y}%, ${cmyk_k}%)`
      }
    })

    const hexToRgb = (hex) => {
      const cleanHex = hex.replace('#', '')
      if (cleanHex.length === 3) {
        const r = parseInt(cleanHex[0] + cleanHex[0], 16)
        const g = parseInt(cleanHex[1] + cleanHex[1], 16)
        const b = parseInt(cleanHex[2] + cleanHex[2], 16)
        return { r, g, b }
      } else if (cleanHex.length === 6) {
        const r = parseInt(cleanHex.substr(0, 2), 16)
        const g = parseInt(cleanHex.substr(2, 2), 16)
        const b = parseInt(cleanHex.substr(4, 2), 16)
        return { r, g, b }
      }
      return null
    }

    const rgbToHex = (r, g, b) => {
      const toHex = (c) => {
        const hex = Math.round(c).toString(16)
        return hex.length === 1 ? '0' + hex : hex
      }
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
    }

    const rgbToHsl = (r, g, b) => {
      r /= 255
      g /= 255
      b /= 255
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      let h, s, l = (max + min) / 2

      if (max === min) {
        h = s = 0 // achromatic
      } else {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break
          case g: h = (b - r) / d + 2; break
          case b: h = (r - g) / d + 4; break
        }
        h /= 6
      }

      return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
      }
    }

    const hslToRgb = (h, s, l) => {
      h /= 360
      s /= 100
      l /= 100

      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1
        if (t > 1) t -= 1
        if (t < 1/6) return p + (q - p) * 6 * t
        if (t < 1/2) return q
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
        return p
      }

      let r, g, b

      if (s === 0) {
        r = g = b = l // achromatic
      } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s
        const p = 2 * l - q
        r = hue2rgb(p, q, h + 1/3)
        g = hue2rgb(p, q, h)
        b = hue2rgb(p, q, h - 1/3)
      }

      return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
      }
    }

    const convertFromHex = () => {
      let input = hexInput.value.trim()
      if (!input.startsWith('#') && input.length > 0) {
        input = '#' + input
        hexInput.value = input
      }

      const rgb = hexToRgb(input)
      if (rgb) {
        rgbInput.r = rgb.r
        rgbInput.g = rgb.g
        rgbInput.b = rgb.b

        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
        hslInput.h = hsl.h
        hslInput.s = hsl.s
        hslInput.l = hsl.l

        colorPicker.value = input
      }
    }

    const convertFromRgb = () => {
      const r = Math.max(0, Math.min(255, rgbInput.r || 0))
      const g = Math.max(0, Math.min(255, rgbInput.g || 0))
      const b = Math.max(0, Math.min(255, rgbInput.b || 0))

      rgbInput.r = r
      rgbInput.g = g
      rgbInput.b = b

      hexInput.value = rgbToHex(r, g, b)
      
      const hsl = rgbToHsl(r, g, b)
      hslInput.h = hsl.h
      hslInput.s = hsl.s
      hslInput.l = hsl.l

      colorPicker.value = hexInput.value
    }

    const convertFromHsl = () => {
      const h = Math.max(0, Math.min(360, hslInput.h || 0))
      const s = Math.max(0, Math.min(100, hslInput.s || 0))
      const l = Math.max(0, Math.min(100, hslInput.l || 0))

      hslInput.h = h
      hslInput.s = s
      hslInput.l = l

      const rgb = hslToRgb(h, s, l)
      rgbInput.r = rgb.r
      rgbInput.g = rgb.g
      rgbInput.b = rgb.b

      hexInput.value = rgbToHex(rgb.r, rgb.g, rgb.b)
      colorPicker.value = hexInput.value
    }

    const convertFromPicker = () => {
      hexInput.value = colorPicker.value
      convertFromHex()
    }

    const loadPresetColor = (preset) => {
      hexInput.value = preset.hex
      colorPicker.value = preset.hex
      convertFromHex()
    }

    const copyToClipboard = async (text) => {
      try {
        await navigator.clipboard.writeText(text)
        statusMessage.value = '已复制到剪贴板'
        statusType.value = 'success'
        setTimeout(() => {
          statusMessage.value = ''
        }, 2000)
      } catch (error) {
        statusMessage.value = '复制失败'
        statusType.value = 'error'
      }
    }

    // 初始化
    convertFromHex()

    return {
      hexInput,
      rgbInput,
      hslInput,
      colorPicker,
      statusMessage,
      statusType,
      presetColors,
      currentColor,
      outputFormats,
      convertFromHex,
      convertFromRgb,
      convertFromHsl,
      convertFromPicker,
      loadPresetColor,
      copyToClipboard
    }
  }
}
</script>

<style scoped>
.color-converter {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.tool-title {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.color-preview-section {
  margin-bottom: 30px;
}

.color-preview {
  height: 100px;
  border-radius: 8px;
  border: 2px solid #ddd;
  position: relative;
  overflow: hidden;
}

.preview-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 10px;
  text-align: center;
}

.preview-text {
  font-weight: 500;
}

.converter-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

.input-section, .output-section {
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.input-group, .output-group {
  margin-bottom: 25px;
}

.input-group:last-child, .output-group:last-child {
  margin-bottom: 0;
}

.input-group label, .output-group label {
  display: block;
  font-weight: 600;
  color: #495057;
  margin-bottom: 10px;
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
}

.color-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.color-swatch {
  width: 40px;
  height: 40px;
  border: 2px solid #ddd;
  border-radius: 4px;
}

.rgb-inputs, .hsl-inputs {
  display: flex;
  gap: 10px;
}

.rgb-component, .hsl-component {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.rgb-component label, .hsl-component label {
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 5px;
  color: #6c757d;
}

.rgb-input, .hsl-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
  font-size: 14px;
}

.rgb-input:focus, .hsl-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.output-formats {
  display: grid;
  gap: 12px;
}

.format-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 4px;
}

.format-label {
  font-weight: 600;
  color: #495057;
  min-width: 60px;
}

.format-value {
  flex: 1;
  background-color: white;
  padding: 6px 10px;
  border: 1px solid #e9ecef;
  border-radius: 3px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 13px;
}

.copy-btn {
  background-color: #6c757d;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
}

.copy-btn:hover {
  background-color: #5a6268;
}

.color-picker-section {
  margin-bottom: 30px;
  text-align: center;
}

.picker-group {
  display: inline-block;
}

.picker-group label {
  display: block;
  font-weight: 600;
  color: #495057;
  margin-bottom: 10px;
}

.color-picker {
  width: 100px;
  height: 50px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
}

.presets-card {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
}

.presets-card h3 {
  margin: 0 0 20px 0;
  color: #495057;
  text-align: center;
}

.presets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
}

.preset-item {
  height: 80px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.preset-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.preset-name {
  font-size: 12px;
  font-weight: 600;
  color: white;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
  margin-bottom: 4px;
}

.preset-hex {
  font-size: 11px;
  font-family: 'Consolas', 'Monaco', monospace;
  color: white;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
}

.status-message {
  text-align: center;
  padding: 10px;
  border-radius: 4px;
  font-weight: 500;
  margin-top: 15px;
}

.status-message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

@media (max-width: 768px) {
  .converter-container {
    grid-template-columns: 1fr;
  }
  
  .rgb-inputs, .hsl-inputs {
    flex-direction: column;
  }
  
  .presets-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  
  .format-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .format-label {
    min-width: auto;
  }
}
</style>