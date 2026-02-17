<template>
  <div class="pie-chart-page">
    <header class="page-header">
      <h1>Круговая диаграмма</h1>
      <nav class="page-nav">
        <router-link to="/progress" class="nav-link">Progress Bar</router-link>
        <router-link to="/pie-chart" class="nav-link active">Pie Chart</router-link>
      </nav>
    </header>

    <div class="page-container">
      <div class="content-grid">
        <div class="sectors-panel">
          <div class="sectors-list">
            <div
              v-for="(sector, index) in sectors"
              :key="sector.id"
              class="sector-item"
            >
              <div class="sector-info">
                <span class="sector-name">{{ sector.label }}</span>
                <span class="sector-value">{{ sector.value }}%</span>
                <div class="sector-color" :style="{ background: sector.color }"></div>
              </div>
              <div class="sector-actions">
                <button @click="editSector(index)" class="action-btn edit-btn" title="Редактировать">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.2178 5.94399L14.0953 4.09796C15.1323 3.07843 16.8135 3.07843 17.8504 4.09796L19.7279 5.94399C20.7648 6.96352 20.7648 8.61651 19.7279 9.63604L17.8504 11.4821M12.2178 5.94399L4.56463 13.4688C4.1365 13.8897 3.86755 14.4419 3.80237 15.0338L3.34134 19.2201C3.24381 20.1057 4.05713 20.8251 4.9425 20.6363L8.77269 19.82C9.27079 19.7138 9.72729 19.4689 10.0877 19.1146L17.8504 11.4821M12.2178 5.94399L17.8504 11.4821M15.0341 20.4932H20.6667" stroke="#99A1B7" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
                <button @click="deleteSector(index)" class="action-btn delete-btn" title="Удалить">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 6.5L15.4558 3.86754C15.1836 3.05086 14.4193 2.5 13.5585 2.5H10.4415C9.58066 2.5 8.81638 3.05086 8.54415 3.86754L8 6.5M6 7.3V8C6 8 6 10.0552 6 11.0823V17.5C6 19.7091 7.79086 21.5 10 21.5H14C16.2091 21.5 18 19.7091 18 17.5V11.0823C18 10.0552 18 8 18 8V7.3M3.75 6.5H20.25" stroke="#99A1B7" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <div v-if="sectors.length === 0" class="empty-state">
              <p>Нет добавленных секторов</p>
              <p class="empty-hint">Добавьте первый сектор используя кнопку ниже</p>
            </div>
          </div>

          <button @click="openAddModal" class="add-sector-btn">
            Добавить сектор
          </button>
        </div>

        <div class="chart-panel">
          <div v-if="sectors.length > 0" class="chart-wrapper">
            <Pie :data="chartData" :options="chartOptions" />
          </div>
          <div v-else class="chart-placeholder">
            <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
              <circle cx="100" cy="100" r="80" stroke="#e0e0e0" stroke-width="4" fill="none"/>
              <text x="100" y="105" text-anchor="middle" fill="#999" font-size="16">Нет данных</text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ editingIndex !== null ? 'Редактирование сектора' : 'Добавление сектора' }}</h3>
            <button class="modal-close-btn" @click="closeModal">&times;</button>
          </div>

          <div class="modal-body">
            <div class="form-group">
              <label>Наименование</label>
              <input
                type="text"
                v-model="formData.label"
                placeholder="Сектор-1"
                class="form-input"
              />
            </div>

            <div class="form-group">
              <label>Значение</label>
              <input
                type="number"
                v-model.number="formData.value"
                placeholder="25"
                min="0"
                max="100"
                class="form-input"
              />
            </div>

            <div class="form-group">
              <label>Цвет</label>
              <div class="color-input-wrapper">
                <ColorPicker v-model="formData.color" />
                <input
                  type="text"
                  v-model="formData.color"
                  class="form-input color-text-input"
                  placeholder="#4169E1"
                />
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button @click="closeModal" class="btn btn-cancel">Отмена</button>
            <button @click="saveSector" class="btn btn-primary">
              {{ editingIndex !== null ? 'Сохранить' : 'Добавить сектор' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Pie } from 'vue-chartjs';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import ColorPicker from '../components/ColorPicker.vue';

ChartJS.register(ArcElement, Tooltip, Legend);

const sectors = ref([
  { id: 1, label: 'Сектор-1', value: 25, color: '#FF6B9D' },
  { id: 2, label: 'Сектор-2', value: 25, color: '#FFB84D' },
  { id: 3, label: 'Сектор-3', value: 25, color: '#4ECDC4' }
]);

const showModal = ref(false);
const editingIndex = ref(null);
const formData = ref({
  label: '',
  value: 0,
  color: '#4169E1'
});

let nextId = 4;

const chartData = computed(() => {
  return {
    labels: sectors.value.map(s => s.label),
    datasets: [
      {
        data: sectors.value.map(s => s.value),
        backgroundColor: sectors.value.map(s => s.color),
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        padding: 20,
        font: {
          size: 13,
          family: 'system-ui, -apple-system, sans-serif'
        },
        usePointStyle: true,
        pointStyle: 'circle'
      }
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      padding: 12,
      bodyFont: {
        size: 14
      },
      callbacks: {
        label: function(context) {
          const label = context.label || '';
          const value = context.parsed || 0;
          return `${label}: ${value}%`;
        }
      }
    }
  }
};

const openAddModal = () => {
  editingIndex.value = null;
  formData.value = {
    label: '',
    value: 0,
    color: '#4169E1'
  };
  showModal.value = true;
};

const editSector = (index) => {
  editingIndex.value = index;
  const sector = sectors.value[index];
  formData.value = {
    label: sector.label,
    value: sector.value,
    color: sector.color
  };
  showModal.value = true;
};

const deleteSector = (index) => {
  if (confirm('Вы уверены, что хотите удалить этот сектор?')) {
    sectors.value.splice(index, 1);
  }
};

const saveSector = () => {
  if (!formData.value.label.trim()) {
    alert('Введите наименование сектора');
    return;
  }

  if (formData.value.value <= 0 || formData.value.value > 100) {
    alert('Значение должно быть от 1 до 100');
    return;
  }

  if (!formData.value.color.match(/^#[0-9A-F]{6}$/i)) {
    alert('Введите корректный цвет в формате #RRGGBB');
    return;
  }

  if (editingIndex.value !== null) {
    sectors.value[editingIndex.value] = {
      ...sectors.value[editingIndex.value],
      label: formData.value.label,
      value: formData.value.value,
      color: formData.value.color.toUpperCase()
    };
  } else {
    sectors.value.push({
      id: nextId++,
      label: formData.value.label,
      value: formData.value.value,
      color: formData.value.color.toUpperCase()
    });
  }

  closeModal();
};

const closeModal = () => {
  showModal.value = false;
  editingIndex.value = null;
};
</script>

<style scoped>
.pie-chart-page {
  min-height: 100vh;
  background: #f5f5f7;
}

.page-header {
  background: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
}

.page-header h1 {
  margin: 0 0 1rem 0;
  color: #1d1d1f;
  font-size: 2rem;
  font-weight: 700;
}

.page-nav {
  display: flex;
  gap: 1rem;
}

.nav-link {
  padding: 0.5rem 1.5rem;
  text-decoration: none;
  color: #666;
  border-radius: 8px;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-link:hover {
  background: #f5f5f7;
  color: #1890ff;
}

.nav-link.active {
  background: #1890ff;
  color: white;
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 2rem;
  align-items: start;
}

.sectors-panel {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.sectors-list {
  margin-bottom: 1.5rem;
  min-height: 200px;
}

.sector-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 0.75rem;
  background: #fafafa;
  transition: all 0.2s;
}

.sector-item:hover {
  background: #f0f0f0;
  transform: translateX(4px);
}

.sector-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
  color: #252F4A;
}

.sector-name {
  min-width: 100px;
}

.sector-value {
  color: #666;
  min-width: 50px;
}

.sector-color {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.sector-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  color: #666;
}

.action-btn:hover {
  transform: scale(1.1);
}

.edit-btn:hover {
  background: #e6f7ff;
  color: #1890ff;
}

.delete-btn:hover {
  background: #fff1f0;
  color: #ff4d4f;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #999;
}

.empty-state p {
  margin: 0.5rem 0;
}

.empty-hint {
  font-size: 0.9rem;
  color: #bbb;
}

.add-sector-btn {
  width: 100%;
  padding: 1.2rem;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.add-sector-btn:hover {
  background: #40a9ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
}

.chart-panel {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.chart-wrapper {
  width: 100%;
  max-width: 500px;
}

.chart-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.5;
}

.modal-overlay {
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

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  max-width: 440px;
  width: 90%;
  animation: slideUp 0.3s;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.125rem;
  color: #1d1d1f;
  font-weight: 600;
}

.modal-close-btn {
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

.modal-close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.modal-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #333;
  font-size: 0.9rem;
}

.form-input {
  padding: 0.75rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.3s;
  font-family: inherit;
}

.form-input:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1);
}

.color-input-wrapper {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.color-text-input {
  flex: 1;
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
}

.modal-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #f0f0f0;
}

.btn {
  flex: 1;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cancel {
  background: #f5f5f7;
  color: #666;
}

.btn-cancel:hover {
  background: #e8e8ea;
}

.btn-primary {
  background: #1890ff;
  color: white;
}

.btn-primary:hover {
  background: #40a9ff;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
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

@media (max-width: 968px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .chart-panel {
    order: -1;
  }
}

@media (max-width: 640px) {
  .page-container {
    padding: 1rem;
  }

  .sectors-panel,
  .chart-panel {
    padding: 1rem;
  }

  .sector-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .sector-actions {
    align-self: flex-end;
  }
}
</style>
