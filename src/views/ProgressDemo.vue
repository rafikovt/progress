<template>
  <div class="progress-demo">
    <header class="demo-header">
      <h1>Circular Progress Bar Demo</h1>
      <nav class="demo-nav">
        <router-link to="/progress" class="nav-link active">Progress Bar</router-link>
        <router-link to="/pie-chart" class="nav-link">Pie Chart</router-link>
      </nav>
    </header>

    <div class="demo-container">
      <section class="demo-section">
        <h2>Interactive Demo</h2>
        <div class="interactive-demo">
          <div class="progress-display">
            <CircularProgress
              :value="interactiveValue"
              :type="interactiveType"
              :status="interactiveStatus"
              :show-status-icon="showIcon"
              :size="180"
              :stroke-width="12"
            />
          </div>

          <div class="controls">
            <div class="control-group">
              <label>Value: {{ interactiveValue }}%</label>
              <input
                type="range"
                v-model.number="interactiveValue"
                min="0"
                max="100"
                class="slider"
              />
            </div>

            <div class="control-group">
              <label>Type:</label>
              <div class="button-group">
                <button
                  :class="{ active: interactiveType === 'circle' }"
                  @click="interactiveType = 'circle'"
                >
                  Circle
                </button>
                <button
                  :class="{ active: interactiveType === 'dashboard' }"
                  @click="interactiveType = 'dashboard'"
                >
                  Dashboard
                </button>
              </div>
            </div>

            <div class="control-group">
              <label>Status:</label>
              <div class="button-group">
                <button
                  :class="{ active: interactiveStatus === 'progress' }"
                  @click="interactiveStatus = 'progress'"
                >
                  Progress
                </button>
                <button
                  :class="{ active: interactiveStatus === 'success' }"
                  @click="interactiveStatus = 'success'"
                >
                  Success
                </button>
                <button
                  :class="{ active: interactiveStatus === 'warning' }"
                  @click="interactiveStatus = 'warning'"
                >
                  Warning
                </button>
                <button
                  :class="{ active: interactiveStatus === 'error' }"
                  @click="interactiveStatus = 'error'"
                >
                  Error
                </button>
              </div>
            </div>

            <div class="control-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="showIcon" />
                Show Status Icon
              </label>
            </div>
          </div>
        </div>
      </section>

      <section class="demo-section">
        <h2>States Examples</h2>
        <div class="examples-grid">
          <div class="example-item">
            <CircularProgress :value="0" :size="120" />
            <p>0% - Initial</p>
          </div>

          <div class="example-item">
            <CircularProgress :value="25" :size="120" />
            <p>25% - In Progress</p>
          </div>

          <div class="example-item">
            <CircularProgress :value="50" :size="120" />
            <p>50% - Half Way</p>
          </div>

          <div class="example-item">
            <CircularProgress :value="75" :size="120" />
            <p>75% - Almost Done</p>
          </div>

          <div class="example-item">
            <CircularProgress :value="100" status="success" :show-status-icon="true" :size="120" />
            <p>100% - Success</p>
          </div>

          <div class="example-item">
            <CircularProgress :value="60" status="warning" :show-status-icon="true" :size="120" />
            <p>Warning State</p>
          </div>

          <div class="example-item">
            <CircularProgress :value="30" status="error" :show-status-icon="true" :size="120" />
            <p>Error State</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue';
import CircularProgress from '../components/CircularProgress.vue';
import CircularProgressCanvas from '../components/CircularProgressCanvas.vue';

const interactiveValue = ref(45);
const interactiveType = ref('circle');
const interactiveStatus = ref('progress');
const showIcon = ref(false);

const animatedValue = ref(0);
const isAnimating = ref(false);
let animationInterval = null;

const startAnimation = () => {
  if (isAnimating.value) return;

  isAnimating.value = true;
  animatedValue.value = 0;

  animationInterval = setInterval(() => {
    if (animatedValue.value < 100) {
      animatedValue.value += 1;
    } else {
      clearInterval(animationInterval);
      setTimeout(() => {
        isAnimating.value = false;
      }, 1000);
    }
  }, 50);
};

onUnmounted(() => {
  if (animationInterval) {
    clearInterval(animationInterval);
  }
});
</script>

<style scoped>
.progress-demo {
  min-height: 100vh;
  background: #f5f5f5;
}

.demo-header {
  background: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.demo-header h1 {
  margin: 0 0 1rem 0;
  color: #1890ff;
  font-size: 2rem;
}

.demo-nav {
  display: flex;
  gap: 1rem;
}

.nav-link {
  padding: 0.5rem 1.5rem;
  text-decoration: none;
  color: #666;
  border-radius: 4px;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-link:hover {
  background: #f0f0f0;
  color: #1890ff;
}

.nav-link.active {
  background: #1890ff;
  color: white;
}

.demo-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.demo-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.demo-section h2 {
  margin: 0 0 1.5rem 0;
  color: #333;
  font-size: 1.5rem;
  border-bottom: 2px solid #1890ff;
  padding-bottom: 0.5rem;
}

.interactive-demo {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 3rem;
  align-items: center;
}

.progress-display {
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 220px;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-group label {
  font-weight: 600;
  color: #333;
  font-size: 0.95rem;
}

.slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  outline: none;
  -webkit-appearance: none;
  background: #e0e0e0;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #1890ff;
  cursor: pointer;
  transition: all 0.2s;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
  background: #40a9ff;
}

.slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #1890ff;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.slider::-moz-range-thumb:hover {
  transform: scale(1.2);
  background: #40a9ff;
}

.button-group {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.button-group button {
  padding: 0.5rem 1rem;
  border: 2px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
  font-weight: 500;
}

.button-group button:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.button-group button.active {
  background: #1890ff;
  border-color: #1890ff;
  color: white;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 2rem;
  justify-items: center;
}

.example-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.example-item p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
  text-align: center;
}

.animated-demo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

.animation-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.animate-btn {
  padding: 0.75rem 2rem;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.animate-btn:hover:not(:disabled) {
  background: #40a9ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
}

.animate-btn:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
}

.animation-info {
  color: #666;
  font-size: 0.9rem;
  margin: 0;
}

.comparison-note {
  text-align: center;
  color: #666;
  margin-bottom: 2rem;
  font-size: 0.95rem;
}

.comparison-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3rem;
  justify-items: center;
}

.comparison-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.comparison-item h3 {
  margin: 0;
  color: #333;
  font-size: 1.125rem;
}

.tech-badge {
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
}

@media (max-width: 768px) {
  .interactive-demo {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .examples-grid {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 1.5rem;
  }

  .comparison-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .demo-container {
    padding: 1rem;
  }

  .demo-section {
    padding: 1.5rem;
  }
}
</style>
