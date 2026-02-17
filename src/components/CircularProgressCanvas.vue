<template>
  <div class="circular-progress-canvas-wrapper">
    <canvas
      ref="canvasRef"
      :width="size"
      :height="size"
      class="progress-canvas"
    ></canvas>

    <div v-if="!showStatusIcon" class="progress-text">
      <span class="progress-value">{{ displayValue }}%</span>
    </div>

    <div v-if="showStatusIcon" class="status-icon-overlay">
      <svg :width="size" :height="size" class="status-icon-svg">
        <g :transform="`translate(${size/2}, ${size/2})`">
          <g v-if="status === 'success'" class="status-icon success-icon">
            <circle r="18" :fill="statusColors.success" opacity="0.15"/>
            <path
              d="M -6 0 L -2 4 L 6 -4"
              :stroke="statusColors.success"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </g>

          <g v-if="status === 'warning'" class="status-icon warning-icon">
            <circle r="18" :fill="statusColors.warning" opacity="0.15"/>
            <text
              text-anchor="middle"
              dominant-baseline="middle"
              :fill="statusColors.warning"
              font-size="24"
              font-weight="bold"
            >!</text>
          </g>

          <g v-if="status === 'error'" class="status-icon error-icon">
            <circle r="18" :fill="statusColors.error" opacity="0.15"/>
            <path
              d="M -5 -5 L 5 5 M 5 -5 L -5 5"
              :stroke="statusColors.error"
              stroke-width="2"
              stroke-linecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  value: {
    type: Number,
    default: 0,
    validator: (val) => val >= 0 && val <= 100
  },
  size: {
    type: Number,
    default: 120
  },
  strokeWidth: {
    type: Number,
    default: 8
  },
  type: {
    type: String,
    default: 'circle',
    validator: (val) => ['circle', 'dashboard'].includes(val)
  },
  status: {
    type: String,
    default: 'progress',
    validator: (val) => ['progress', 'success', 'warning', 'error'].includes(val)
  },
  showStatusIcon: {
    type: Boolean,
    default: false
  }
});

const canvasRef = ref(null);
const displayValue = ref(0);
const animationFrameId = ref(null);

const center = computed(() => props.size / 2);
const radius = computed(() => (props.size - props.strokeWidth) / 2);

const statusColors = {
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  progress: '#40a9ff'
};

const getColorForValue = (percent) => {
  return statusColors[props.status];
};

const drawProgress = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const centerX = center.value;
  const centerY = center.value;
  const rad = radius.value;

  ctx.clearRect(0, 0, props.size, props.size);

  let startAngle, endAngle, totalAngle;

  if (props.type === 'dashboard') {
    startAngle = (Math.PI * 5) / 4;
    totalAngle = (Math.PI * 3) / 2;
    endAngle = startAngle + (totalAngle * displayValue.value / 100);
  } else {
    startAngle = -Math.PI / 2;
    totalAngle = Math.PI * 2;
    endAngle = startAngle + (totalAngle * displayValue.value / 100);
  }

  ctx.beginPath();
  if (props.type === 'dashboard') {
    ctx.arc(centerX, centerY, rad, startAngle, startAngle + totalAngle);
  } else {
    ctx.arc(centerX, centerY, rad, startAngle, startAngle + totalAngle);
  }
  ctx.strokeStyle = '#f0f0f0';
  ctx.lineWidth = props.strokeWidth;
  ctx.lineCap = 'round';
  ctx.stroke();

  if (displayValue.value > 0) {
    ctx.beginPath();
    if (props.type === 'dashboard') {
      ctx.arc(centerX, centerY, rad, startAngle, endAngle);
    } else {
      ctx.arc(centerX, centerY, rad, startAngle, endAngle);
    }
    ctx.strokeStyle = getColorForValue(displayValue.value);
    ctx.lineWidth = props.strokeWidth;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
};

watch(() => props.value, (newVal) => {
  const duration = 1000; // 1 second animation
  const startValue = Math.round(displayValue.value);
  const difference = newVal - startValue;

  if (difference === 0) {
    displayValue.value = newVal;
    drawProgress();
    return;
  }

  const steps = Math.abs(difference);
  const stepDuration = duration / steps;
  const stepDirection = difference > 0 ? 1 : -1;
  let currentStep = 0;

  const animate = () => {
    if (currentStep < steps) {
      currentStep++;
      displayValue.value = startValue + (stepDirection * currentStep);
      drawProgress();
      setTimeout(() => {
        animationFrameId.value = requestAnimationFrame(animate);
      }, stepDuration);
    } else {
      displayValue.value = newVal;
      drawProgress();
    }
  };

  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value);
  }
  animate();
}, { immediate: true });

watch(() => props.status, () => {
  drawProgress();
});

watch(() => props.type, () => {
  drawProgress();
});

onMounted(() => {
  drawProgress();
});

onUnmounted(() => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value);
  }
});
</script>

<style scoped>
.circular-progress-canvas-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.progress-canvas {
  display: block;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  pointer-events: none;
}

.progress-value {
  font-size: 24px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.status-icon-overlay {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.status-icon-svg {
  display: block;
}

.status-icon {
  transition: opacity 0.3s ease;
}
</style>
