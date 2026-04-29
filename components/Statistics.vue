<template>
  <div class="theme-main__inner statistics-page">
    <div class="statistics-header">
      <h1 class="page-title">数据统计</h1>
      <p class="page-subtitle">查看您的博客数据统计与分析</p>
    </div>
    
    <div class="statistics-overview">
      <div class="stat-card" v-for="(stat, index) in overviewStats" :key="index">
        <div class="stat-icon" :class="stat.iconClass">
          <Icon :icon="stat.icon" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>
    
    <div class="statistics-charts">
      <div class="chart-section">
        <h3 class="chart-title">每日趋势</h3>
        <div class="chart-container">
          <canvas ref="trendChart"></canvas>
        </div>
      </div>
      
      <div class="chart-row">
        <div class="chart-section half">
          <h3 class="chart-title">点赞分布</h3>
          <div class="chart-container">
            <canvas ref="likesChart"></canvas>
          </div>
        </div>
        
        <div class="chart-section half">
          <h3 class="chart-title">热门文章 TOP 5</h3>
          <div class="chart-container">
            <canvas ref="hotChart"></canvas>
          </div>
        </div>
      </div>
      
      <div class="chart-section">
        <h3 class="chart-title">文章点赞排名</h3>
        <div class="ranking-list">
          <div 
            class="ranking-item" 
            v-for="(item, index) in rankedArticles" 
            :key="item.path"
            :class="`rank-${index + 1}`"
          >
            <div class="ranking-number">{{ index + 1 }}</div>
            <div class="ranking-info">
              <router-link class="ranking-title" :to="item.path">{{ item.title }}</router-link>
              <div class="ranking-meta">
                <span><i class="icon-heart"></i>{{ item.likes }} 赞</span>
                <span class="level-badge" :class="`level-${item.level}`">{{ item.levelText }}</span>
              </div>
            </div>
            <div class="ranking-bar" :style="{ width: item.barWidth + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  Legend,
  Tooltip,
  Title,
  Filler
} from 'chart.js'
import { getAllLikes, getStatistics, getLikeLevel } from '@theme/util/like.js'
import Icon from '@theme/global-components/Icon.vue'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  Legend,
  Tooltip,
  Title,
  Filler
)

export default {
  name: 'Statistics',
  components: {
    Icon
  },
  data() {
    return {
      trendChart: null,
      likesChart: null,
      hotChart: null,
      chartsInitialized: false
    }
  },
  computed: {
    overviewStats() {
      const likesData = getAllLikes()
      const statsData = getStatistics()
      const totalLikes = Object.values(likesData).reduce((sum, count) => sum + count, 0)
      const totalArticles = Object.keys(likesData).length
      const hotArticles = Object.entries(likesData).filter(([_, count]) => count >= 10).length
      const todayLikes = statsData.daily.length > 0 
        ? statsData.daily[statsData.daily.length - 1].likes 
        : 0
      
      return [
        { icon: 'heart', iconClass: 'icon-like', value: totalLikes, label: '总点赞数' },
        { icon: 'folder', iconClass: 'icon-article', value: totalArticles, label: '被赞文章数' },
        { icon: 'hash', iconClass: 'icon-hot', value: hotArticles, label: '热门文章数' },
        { icon: 'calendar', iconClass: 'icon-today', value: todayLikes, label: '今日点赞' }
      ]
    },
    rankedArticles() {
      const likesData = getAllLikes()
      const pages = this.$site.pages || []
      
      const articles = Object.entries(likesData)
        .map(([path, likes]) => {
          const page = pages.find(p => p.path === path)
          const level = getLikeLevel(likes)
          const levelTexts = ['', '普通', '不错', '热门', '非常热门', '超级热门']
          return {
            path,
            title: page?.title || path,
            likes,
            level,
            levelText: levelTexts[level] || '',
            barWidth: 0
          }
        })
        .sort((a, b) => b.likes - a.likes)
        .slice(0, 10)
      
      if (articles.length > 0) {
        const maxLikes = articles[0].likes
        articles.forEach(article => {
          article.barWidth = Math.max((article.likes / maxLikes) * 100, 10)
        })
      }
      
      return articles
    }
  },
  mounted() {
    this.initChartsSafe()
  },
  beforeDestroy() {
    this.destroyCharts()
  },
  methods: {
    destroyCharts() {
      if (this.trendChart) {
        try { this.trendChart.destroy() } catch(e) {}
        this.trendChart = null
      }
      if (this.likesChart) {
        try { this.likesChart.destroy() } catch(e) {}
        this.likesChart = null
      }
      if (this.hotChart) {
        try { this.hotChart.destroy() } catch(e) {}
        this.hotChart = null
      }
      this.chartsInitialized = false
    },
    initChartsSafe() {
      if (this.chartsInitialized) return
      
      const tryInit = () => {
        if (this.$refs.trendChart && this.$refs.likesChart && this.$refs.hotChart) {
          this.initCharts()
          this.chartsInitialized = true
        } else {
          setTimeout(tryInit, 100)
        }
      }
      
      this.$nextTick(() => {
        setTimeout(tryInit, 200)
      })
    },
    initCharts() {
      try {
        this.initTrendChart()
      } catch(e) {
        console.error('Trend chart init failed:', e)
      }
      try {
        this.initLikesChart()
      } catch(e) {
        console.error('Likes chart init failed:', e)
      }
      try {
        this.initHotChart()
      } catch(e) {
        console.error('Hot chart init failed:', e)
      }
    },
    getChartColors() {
      const isDark = document.documentElement.classList.contains('dark')
      const textColor = isDark ? '#d8d8d8' : '#363636'
      const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
      return { textColor, gridColor }
    },
    initTrendChart() {
      const ctx = this.$refs.trendChart?.getContext('2d')
      if (!ctx) return
      
      const stats = getStatistics()
      const { textColor, gridColor } = this.getChartColors()
      
      const labels = stats.daily.slice(-14).map(d => {
        const date = new Date(d.date)
        return `${date.getMonth() + 1}/${date.getDate()}`
      })
      const likesData = stats.daily.slice(-14).map(d => d.likes)
      const viewsData = stats.daily.slice(-14).map(d => d.views)
      
      this.trendChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels.length ? labels : ['暂无数据'],
          datasets: [
            {
              label: '点赞数',
              data: likesData.length ? likesData : [0],
              borderColor: '#e91e63',
              backgroundColor: 'rgba(233, 30, 99, 0.1)',
              fill: true,
              tension: 0.4
            },
            {
              label: '浏览量',
              data: viewsData.length ? viewsData : [0],
              borderColor: '#607d8b',
              backgroundColor: 'rgba(96, 125, 139, 0.1)',
              fill: true,
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: textColor }
            }
          },
          scales: {
            x: {
              ticks: { color: textColor },
              grid: { color: gridColor }
            },
            y: {
              ticks: { color: textColor },
              grid: { color: gridColor }
            }
          }
        }
      })
    },
    initLikesChart() {
      const ctx = this.$refs.likesChart?.getContext('2d')
      if (!ctx) return
      
      const likesData = getAllLikes()
      const { textColor, gridColor } = this.getChartColors()
      
      const levels = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      Object.values(likesData).forEach(count => {
        const level = getLikeLevel(count)
        levels[level]++
      })
      
      const labels = ['普通', '不错', '热门', '非常热门', '超级热门', '爆炸热门']
      const data = [levels[0], levels[1], levels[2], levels[3], levels[4], levels[5]]
      const colors = [
        '#9e9e9e',
        '#ff9800',
        '#ff5722',
        '#e91e63',
        '#9c27b0',
        '#673ab7'
      ]
      
      this.likesChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: data.every(v => v === 0) ? [1] : data,
            backgroundColor: data.every(v => v === 0) ? ['#9e9e9e'] : colors,
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textColor }
            }
          }
        }
      })
    },
    initHotChart() {
      const ctx = this.$refs.hotChart?.getContext('2d')
      if (!ctx) return
      
      const { textColor, gridColor } = this.getChartColors()
      const articles = this.rankedArticles.slice(0, 5)
      
      const labels = articles.length 
        ? articles.map(a => a.title.length > 8 ? a.title.slice(0, 8) + '...' : a.title)
        : ['暂无数据']
      const data = articles.length ? articles.map(a => a.likes) : [0]
      
      this.hotChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: '点赞数',
            data,
            backgroundColor: [
              'rgba(233, 30, 99, 0.8)',
              'rgba(156, 39, 176, 0.8)',
              'rgba(103, 58, 183, 0.8)',
              'rgba(255, 87, 34, 0.8)',
              'rgba(255, 152, 0, 0.8)'
            ],
            borderWidth: 0,
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: {
              ticks: { color: textColor },
              grid: { color: gridColor }
            },
            y: {
              ticks: { color: textColor },
              grid: { display: false }
            }
          }
        }
      })
    }
  }
}
</script>

<style lang="stylus">
.statistics-page
  background var(--theme-card-background)
  border-radius: 6px
  padding: 2rem

.statistics-header
  text-align: center
  margin-bottom: 2rem
  padding-bottom: 1.5rem
  border-bottom: 1px solid var(--theme-border-color)

.page-title
  font-size: 2rem
  margin: 0 0 0.5rem
  color: var(--theme-foreground-color)

.page-subtitle
  margin: 0
  opacity: 0.7

.statistics-overview
  display: grid
  grid-template-columns: repeat(4, 1fr)
  gap: 1.5rem
  margin-bottom: 2.5rem

.stat-card
  display: flex
  align-items: center
  gap: 1rem
  padding: 1.25rem
  background: var(--theme-accent-color-005)
  border-radius: 8px
  border-left: 4px solid var(--theme-accent-color)
  transition: transform 0.3s ease, box-shadow 0.3s ease
  &:hover
    transform: translateY(-2px)
    box-shadow: 0 4px 12px rgba(0,0,0,0.1)

.stat-icon
  width: 48px
  height: 48px
  border-radius: 50%
  display: flex
  align-items: center
  justify-content: center
  font-size: 1.5rem
  &.icon-like
    background: linear-gradient(135deg, #ffebee, #ffcdd2)
    color: #e53935
  &.icon-article
    background: linear-gradient(135deg, #e3f2fd, #bbdefb)
    color: #1565c0
  &.icon-hot
    background: linear-gradient(135deg, #fff3e0, #ffe0b2)
    color: #e65100
  &.icon-today
    background: linear-gradient(135deg, #f3e5f5, #e1bee7)
    color: #7b1fa2

.stat-content
  flex: 1

.stat-value
  font-size: 1.75rem
  font-weight: bold
  font-family: var(--theme-font-label)
  color: var(--theme-foreground-color)

.stat-label
  font-size: 0.85rem
  opacity: 0.7
  margin-top: 0.25rem

.statistics-charts
  display: flex
  flex-direction: column
  gap: 2rem

.chart-row
  display: grid
  grid-template-columns: repeat(2, 1fr)
  gap: 2rem

.chart-section
  background: var(--theme-accent-color-005)
  border-radius: 8px
  padding: 1.5rem
  &.half
    min-height: 300px

.chart-title
  margin: 0 0 1rem 0
  font-size: 1.1rem
  color: var(--theme-foreground-color)
  border-bottom: 2px solid var(--theme-accent-color)
  padding-bottom: 0.5rem
  display: inline-block

.chart-container
  height: 300px
  width: 100%
  position: relative
  background: var(--theme-card-background)
  border: 1px solid var(--theme-border-color)
  border-radius: 4px
  padding: 10px
  box-sizing: border-box
  canvas
    width: 100% !important
    height: 100% !important

.ranking-list
  display: flex
  flex-direction: column
  gap: 0.75rem

.ranking-item
  display: flex
  align-items: center
  gap: 1rem
  padding: 1rem
  background: var(--theme-card-background)
  border-radius: 6px
  position: relative
  overflow: hidden
  transition: transform 0.3s ease
  &:hover
    transform: translateX(4px)

.ranking-number
  width: 28px
  height: 28px
  border-radius: 50%
  display: flex
  align-items: center
  justify-content: center
  font-weight: bold
  font-size: 0.9rem
  background: var(--theme-border-color)
  color: var(--theme-foreground-color)
  flex-shrink: 0
  z-index: 1

.ranking-item.rank-1 .ranking-number
  background: linear-gradient(135deg, #ffd700, #ffb300)
  color: #fff

.ranking-item.rank-2 .ranking-number
  background: linear-gradient(135deg, #c0c0c0, #a0a0a0)
  color: #fff

.ranking-item.rank-3 .ranking-number
  background: linear-gradient(135deg, #cd7f32, #b87333)
  color: #fff

.ranking-info
  flex: 1
  z-index: 1

.ranking-title
  font-weight: 500
  color: var(--theme-foreground-color)
  &:hover
    color: var(--theme-accent-color)

.ranking-meta
  display: flex
  gap: 1rem
  margin-top: 0.25rem
  font-size: 0.85rem
  opacity: 0.7
  .icon-heart:before
    content: "\e90e"
    color: var(--theme-accent-color)
    margin-right: 0.25rem

.level-badge
  padding: 0.1rem 0.5rem
  border-radius: 8px
  font-size: 0.75rem
  &.level-1
    background: #fff3e0
    color: #e65100
  &.level-2
    background: #ffebee
    color: #c62828
  &.level-3
    background: #fce4ec
    color: #ad1457
  &.level-4
    background: #f3e5f5
    color: #6a1b9a
  &.level-5
    background: linear-gradient(135deg, #ede7f6, #fce4ec)
    color: #4527a0

.ranking-bar
  position: absolute
  left: 0
  top: 0
  bottom: 0
  background: var(--theme-accent-color-01)
  transition: width 0.5s ease

@media (max-width: $MQMobile)
  .statistics-overview
    grid-template-columns: repeat(2, 1fr)
  .chart-row
    grid-template-columns: 1fr
</style>
