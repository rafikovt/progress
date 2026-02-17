<template>
  <div class="circular-progress-wrapper">
    <svg
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
      class="circular-progress-svg"
    >
      <circle
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
        :stroke-dasharray="type === 'dashboard' ? `${circumference} ${2 * Math.PI * radius}` : 'none'"
        :transform="`rotate(${type === 'dashboard' ? -135 : -90} ${center} ${center})`"
        class="progress-background"
        fill="none"
      />

      <circle
        v-if="displayValue > 0"
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
        :stroke-dasharray="`${circumference} ${2 * Math.PI * radius}`"
        :stroke-dashoffset="progressOffset"
        :stroke="currentColor"
        :transform="`rotate(${type === 'dashboard' ? -135 : -90} ${center} ${center})`"
        fill="none"
        class="progress-circle"
        :class="{ 'is-dashboard': type === 'dashboard' }"
      />

      <g v-if="showStatusIcon" :transform="`translate(${center}, ${center}) scale(1, -1)`">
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

    <div v-if="!showStatusIcon" class="progress-text">
      <span class="progress-value">{{ displayValue }}%</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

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

const displayValue = ref(0);
const center = computed(() => props.size / 2);
const radius = computed(() => (props.size - props.strokeWidth) / 2);

const circumference = computed(() => {
  const fullCircumference = 2 * Math.PI * radius.value;
  if (props.type === 'dashboard') {
    return fullCircumference * 0.75;
  }
  return fullCircumference;
});

const progressOffset = computed(() => {
  const progress = displayValue.value / 100;
  if (props.type === 'dashboard') {
    const fullCircumference = 2 * Math.PI * radius.value;
    const dashboardLength = fullCircumference * 0.75;
    return dashboardLength * (1 - progress);
  }
  return circumference.value * (1 - progress);
});

const statusColors = {
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  progress: '#40a9ff'
};

const currentColor = computed(() => {
  return statusColors[props.status];
});

watch(() => props.value, (newVal) => {
  const duration = 1000;
  const startValue = Math.round(displayValue.value);
  const difference = newVal - startValue;

  if (difference === 0) {
    displayValue.value = newVal;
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
      setTimeout(animate, stepDuration);
    } else {
      displayValue.value = newVal;
    }
  };

  animate();
}, { immediate: true });
</script>

<style scoped>
.circular-progress-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.circular-progress-svg {
  transform: scaleY(-1);
}

.progress-background {
  stroke: #f0f0f0;
}

.progress-circle {
  transition: stroke 0.6s ease, stroke-dashoffset 0.6s ease;
  stroke-linecap: round;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.progress-value {
  font-size: 24px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.status-icon {
  transition: opacity 0.3s ease;
}
</style>
