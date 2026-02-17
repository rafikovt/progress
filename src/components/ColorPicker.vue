<template>
  <div class="color-picker">
    <div class="color-preview" :style="{ background: modelValue }" @click="showPicker = true">
      <div class="color-value">{{ modelValue }}</div>
    </div>

    <Teleport to="body">
      <div v-if="showPicker" class="color-picker-modal" @click.self="closePicker">
        <div class="color-picker-content" @click.stop>
          <div class="color-picker-header">
            <h3>Выбор цвета</h3>
            <button class="close-btn" @click="closePicker">&times;</button>
          </div>

          <div class="color-picker-body">
            <div class="color-canvas-wrapper">
              <canvas
                ref="colorCanvas"
                class="color-canvas"
                width="280"
                height="280"
                @mousedown="startColorSelection"
                @mousemove="selectColor"
                @mouseup="stopColorSelection"
                @mouseleave="stopColorSelection"
              ></canvas>
              <div
                v-if="cursorPosition"
                class="color-cursor"
                :style="{
                  left: cursorPosition.x + 'px',
                  top: cursorPosition.y + 'px'
                }"
              ></div>
            </div>

            <div class="hue-slider-wrapper">
              <canvas
                ref="hueCanvas"
                class="hue-canvas"
                width="280"
                height="20"
                @mousedown="startHueSelection"
                @mousemove="selectHue"
                @mouseup="stopHueSelection"
                @mouseleave="stopHueSelection"
              ></canvas>
              <div
                class="hue-cursor"
                :style="{ left: hueCursorX + 'px' }"
              ></div>
            </div>

            <div class="preset-colors">
              <div
                v-for="color in presetColors"
                :key="color"
                class="preset-color"
                :style="{ background: color }"
                @click="selectPresetColor(color)"
                :class="{ active: modelValue.toLowerCase() === color.toLowerCase() }"
              ></div>
            </div>

            <div class="color-input-group">
              <input
                type="text"
                v-model="hexInput"
                @input="onHexInput"
                class="color-input"
                placeholder="#000000"
                maxlength="7"
              />
            </div>
          </div>

          <div class="color-picker-footer">
            <button class="btn-cancel" @click="closePicker">Отмена</button>
            <button class="btn-apply" @click="applyColor">Применить</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';

const props = defineProps({
  modelValue: {
    type: String,
    default: '#4169E1'
  }
});

const emit = defineEmits(['update:modelValue']);

const showPicker = ref(false);
const colorCanvas = ref(null);
const hueCanvas = ref(null);
const currentHue = ref(0);
const hexInput = ref(props.modelValue);
const isSelectingColor = ref(false);
const isSelectingHue = ref(false);
const cursorPosition = ref(null);
const hueCursorX = ref(140);

const presetColors = [
  '#FF6B9D', '#FFB84D', '#4ECDC4', '#45B7D1',
  '#96CEB4', '#FFEAA7', '#DFE6E9', '#74B9FF',
  '#A29BFE', '#FD79A8', '#FDCB6E', '#6C5CE7',
  '#00B894', '#00CEC9', '#FF7675', '#B2BEC3'
];

const drawColorCanvas = (hue) => {
  if (!colorCanvas.value) return;

  const canvas = colorCanvas.value;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  const colorGradient = ctx.createLinearGradient(0, 0, width, 0);
  colorGradient.addColorStop(0, '#FFFFFF');
  colorGradient.addColorStop(1, `hsl(${hue}, 100%, 50%)`);
  ctx.fillStyle = colorGradient;
  ctx.fillRect(0, 0, width, height);

  const blackGradient = ctx.createLinearGradient(0, 0, 0, height);
  blackGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  blackGradient.addColorStop(1, 'rgba(0, 0, 0, 1)');
  ctx.fillStyle = blackGradient;
  ctx.fillRect(0, 0, width, height);
};

const drawHueCanvas = () => {
  if (!hueCanvas.value) return;

  const canvas = hueCanvas.value;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  for (let i = 0; i <= 360; i += 60) {
    gradient.addColorStop(i / 360, `hsl(${i}, 100%, 50%)`);
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

const getColorAtPosition = (x, y) => {
  if (!colorCanvas.value) return null;

  const canvas = colorCanvas.value;
  const ctx = canvas.getContext('2d');
  const imageData = ctx.getImageData(x, y, 1, 1);
  const [r, g, b] = imageData.data;

  return rgbToHex(r, g, b);
};

const rgbToHex = (r, g, b) => {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('').toUpperCase();
};

const startColorSelection = (e) => {
  isSelectingColor.value = true;
  selectColor(e);
};

const selectColor = (e) => {
  if (!isSelectingColor.value) return;

  const canvas = colorCanvas.value;
  const rect = canvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, canvas.width - 1));
  const y = Math.max(0, Math.min(e.clientY - rect.top, canvas.height - 1));

  cursorPosition.value = { x, y };
  const color = getColorAtPosition(x, y);
  if (color) {
    hexInput.value = color;
  }
};

const stopColorSelection = () => {
  isSelectingColor.value = false;
};

const startHueSelection = (e) => {
  isSelectingHue.value = true;
  selectHue(e);
};

const selectHue = (e) => {
  if (!isSelectingHue.value) return;

  const canvas = hueCanvas.value;
  const rect = canvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, canvas.width - 1));

  hueCursorX.value = x;
  currentHue.value = (x / canvas.width) * 360;
  drawColorCanvas(currentHue.value);

  if (cursorPosition.value) {
    const color = getColorAtPosition(cursorPosition.value.x, cursorPosition.value.y);
    if (color) {
      hexInput.value = color;
    }
  }
};

const stopHueSelection = () => {
  isSelectingHue.value = false;
};

const onHexInput = () => {
  const hex = hexInput.value;
};

const selectPresetColor = (color) => {
  hexInput.value = color;
};

const applyColor = () => {
  let color = hexInput.value.trim();
  if (!color.startsWith('#')) {
    color = '#' + color;
  }
  if (/^#[0-9A-F]{6}$/i.test(color)) {
    emit('update:modelValue', color.toUpperCase());
    closePicker();
  }
};

const closePicker = () => {
  showPicker.value = false;
  hexInput.value = props.modelValue;
};

watch(showPicker, (newVal) => {
  if (newVal) {
    setTimeout(() => {
      drawHueCanvas();
      drawColorCanvas(currentHue.value);
    }, 10);
  }
});

watch(() => props.modelValue, (newVal) => {
  hexInput.value = newVal;
});
</script>

<style scoped>
.color-picker {
  position: relative;
}

.color-preview {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #e0e0e0;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  overflow: hidden;
}

.color-preview:hover {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.color-value {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0;
  color: white;
  text-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.2s;
}

.color-preview:hover .color-value {
  opacity: 1;
  font-size: 10px;
}

.color-picker-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.color-picker-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  max-width: 340px;
  width: 90%;
  animation: slideUp 0.3s;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.color-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.color-picker-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.75rem;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.color-picker-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.color-canvas-wrapper {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.color-canvas {
  display: block;
  cursor: crosshair;
  width: 100%;
  height: auto;
}

.color-cursor {
  position: absolute;
  width: 16px;
  height: 16px;
  border: 2px solid white;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.3), inset 0 0 0 1px rgba(0, 0, 0, 0.3);
}

.hue-slider-wrapper {
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.hue-canvas {
  display: block;
  cursor: pointer;
  width: 100%;
  height: 20px;
}

.hue-cursor {
  position: absolute;
  top: 0;
  width: 4px;
  height: 20px;
  background: white;
  transform: translateX(-50%);
  pointer-events: none;
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
}

.preset-colors {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 8px;
  margin-top: 0.5rem;
}

.preset-color {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.preset-color:hover {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.preset-color.active {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.color-input-group {
  display: flex;
  gap: 0.5rem;
}

.color-input {
  flex: 1;
  padding: 0.625rem 0.875rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: 'Courier New', monospace;
  transition: border-color 0.3s;
  text-transform: uppercase;
}

.color-input:focus {
  outline: none;
  border-color: #1890ff;
}

.color-picker-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #f0f0f0;
}

.color-picker-footer button {
  flex: 1;
  padding: 0.625rem;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cancel {
  background: #f0f0f0;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-apply {
  background: #1890ff;
  color: white;
}

.btn-apply:hover {
  background: #40a9ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.4);
}
</style>
