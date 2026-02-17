import {createRouter, createWebHashHistory} from 'vue-router';
import ProgressDemo from '../views/ProgressDemo.vue';
import PieChartPage from '../views/PieChartPage.vue';

const routes = [
  {
    path: '/',
    redirect: '/progress'
  },
  {
    path: '/progress',
    name: 'Progress',
    component: ProgressDemo
  },
  {
    path: '/pie-chart',
    name: 'PieChart',
    component: PieChartPage
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export default router;
