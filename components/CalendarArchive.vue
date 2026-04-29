<template>
  <div class="theme-main__inner calendar-archive">
    <div class="calendar-archive__header">
      <h1 class="calendar-archive__title">文章归档</h1>
      <div class="calendar-archive__nav">
        <button class="calendar-archive__btn" @click="prevYear">
          <span class="icon-previous"></span>
        </button>
        <span class="calendar-archive__year">{{ currentYear }}</span>
        <button class="calendar-archive__btn" @click="nextYear">
          <span class="icon-next"></span>
        </button>
      </div>
    </div>
    
    <div class="calendar-archive__months">
      <div 
        class="calendar-archive__month" 
        v-for="(month, monthIndex) in months" 
        :key="monthIndex"
      >
        <div class="calendar-archive__month-header">
          <h3 class="calendar-archive__month-name">{{ month.name }}</h3>
          <span class="calendar-archive__month-count">
            {{ getMonthPostCount(currentYear, monthIndex + 1) }} 篇
          </span>
        </div>
        
        <div class="calendar-archive__week-days">
          <span class="calendar-archive__week-day" v-for="day in weekDays" :key="day">
            {{ day }}
          </span>
        </div>
        
        <div class="calendar-archive__days">
          <div 
            class="calendar-archive__day" 
            :class="{ 
              'calendar-archive__day--empty': day === 0,
              'calendar-archive__day--has-post': getDayPostCount(currentYear, monthIndex + 1, day) > 0
            }"
            v-for="day in generateMonthDays(currentYear, monthIndex + 1)" 
            :key="day"
          >
            <template v-if="day !== 0">
              <span class="calendar-archive__day-number">{{ day }}</span>
              <div 
                class="calendar-archive__day-posts" 
                v-if="getDayPostCount(currentYear, monthIndex + 1, day) > 0"
              >
                <router-link 
                  class="calendar-archive__day-post" 
                  :to="post.path"
                  v-for="post in getDayPosts(currentYear, monthIndex + 1, day)" 
                  :key="post.key"
                  :title="post.title"
                >
                  {{ post.title }}
                </router-link>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    
    <div class="calendar-archive__stats" v-if="totalPosts > 0">
      <div class="calendar-archive__stat">
        <span class="calendar-archive__stat-value">{{ totalPosts }}</span>
        <span class="calendar-archive__stat-label">文章总数</span>
      </div>
      <div class="calendar-archive__stat">
        <span class="calendar-archive__stat-value">{{ getYearPostCount(currentYear) }}</span>
        <span class="calendar-archive__stat-label">{{ currentYear }}年文章</span>
      </div>
      <div class="calendar-archive__stat">
        <span class="calendar-archive__stat-value">{{ yearsWithPosts.length }}</span>
        <span class="calendar-archive__stat-label">有文章的年份</span>
      </div>
    </div>
  </div>
</template>

<script>
const MONTH_NAMES = ['一月', '二月', '三月', '四月', '五月', '六月', 
                    '七月', '八月', '九月', '十月', '十一月', '十二月']
const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六']

export default {
  name: 'CalendarArchive',
  data() {
    return {
      currentYear: new Date().getFullYear(),
      months: MONTH_NAMES.map((name, index) => ({ name, index })),
      weekDays: WEEK_DAYS
    }
  },
  computed: {
    posts() {
      return this.$site.pages.filter(item => item.pid === 'post').sort((a, b) => {
        return new Date(b.frontmatter.date) - new Date(a.frontmatter.date)
      })
    },
    totalPosts() {
      return this.posts.length
    },
    yearsWithPosts() {
      const years = new Set()
      this.posts.forEach(post => {
        const date = new Date(post.frontmatter.date)
        years.add(date.getFullYear())
      })
      return Array.from(years).sort((a, b) => b - a)
    },
    postsByDate() {
      const map = {}
      this.posts.forEach(post => {
        const date = new Date(post.frontmatter.date)
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        const day = date.getDate()
        
        const key = `${year}-${month}-${day}`
        if (!map[key]) {
          map[key] = []
        }
        map[key].push(post)
      })
      return map
    }
  },
  methods: {
    prevYear() {
      this.currentYear--
    },
    nextYear() {
      this.currentYear++
    },
    isLeapYear(year) {
      return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
    },
    getDaysInMonth(year, month) {
      const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
      if (month === 2 && this.isLeapYear(year)) {
        return 29
      }
      return daysInMonth[month - 1]
    },
    getFirstDayOfMonth(year, month) {
      return new Date(year, month - 1, 1).getDay()
    },
    generateMonthDays(year, month) {
      const daysInMonth = this.getDaysInMonth(year, month)
      const firstDay = this.getFirstDayOfMonth(year, month)
      const days = []
      
      for (let i = 0; i < firstDay; i++) {
        days.push(0)
      }
      
      for (let i = 1; i <= daysInMonth; i++) {
        days.push(i)
      }
      
      return days
    },
    getYearPostCount(year) {
      return this.posts.filter(post => {
        const date = new Date(post.frontmatter.date)
        return date.getFullYear() === year
      }).length
    },
    getMonthPostCount(year, month) {
      return this.posts.filter(post => {
        const date = new Date(post.frontmatter.date)
        return date.getFullYear() === year && date.getMonth() + 1 === month
      }).length
    },
    getDayPostCount(year, month, day) {
      const key = `${year}-${month}-${day}`
      return this.postsByDate[key] ? this.postsByDate[key].length : 0
    },
    getDayPosts(year, month, day) {
      const key = `${year}-${month}-${day}`
      return this.postsByDate[key] || []
    }
  }
}
</script>

<style lang="stylus">
.calendar-archive
  border-radius 6px
  padding 2.15rem
  border-color var(--theme-border-color)
  background var(--theme-card-background)
  
  &__header
    display flex
    justify-content space-between
    align-items center
    margin-bottom 2rem
    padding-bottom 1rem
    border-bottom 1px solid var(--theme-border-color)
  
  &__title
    margin 0
    font-size 1.78571rem
    color var(--theme-foreground-color)
  
  &__nav
    display flex
    align-items center
    gap 1rem
  
  &__btn
    background none
    border none
    cursor pointer
    padding 0.5rem
    color var(--theme-accent-color)
    transition opacity 0.2s
    
    &:hover
      opacity 0.7
    
    .icon-previous, .icon-next
      font-size 1.2rem
  
  &__year
    font-size 1.5rem
    font-weight 600
    color var(--theme-accent-color)
  
  &__months
    display grid
    grid-template-columns repeat(auto-fill, minmax(320px, 1fr))
    gap 2rem
  
  &__month
    background var(--theme-background)
    border-radius 6px
    border 1px solid var(--theme-border-color)
    overflow hidden
  
  &__month-header
    display flex
    justify-content space-between
    align-items center
    padding 1rem 1.5rem
    background var(--theme-accent-color-01)
    border-bottom 1px solid var(--theme-border-color)
  
  &__month-name
    margin 0
    font-size 1.1rem
    font-weight 600
    color var(--theme-foreground-color)
  
  &__month-count
    font-size 0.85rem
    color var(--theme-accent-color)
    background var(--theme-accent-color-005)
    padding 0.2rem 0.6rem
    border-radius 1rem
  
  &__week-days
    display grid
    grid-template-columns repeat(7, 1fr)
    background var(--theme-accent-color-005)
    border-bottom 1px solid var(--theme-border-color)
  
  &__week-day
    text-align center
    padding 0.5rem
    font-size 0.8rem
    font-weight 600
    color var(--theme-foreground-color)
    opacity 0.7
  
  &__days
    display grid
    grid-template-columns repeat(7, 1fr)
    gap 2px
    padding 4px
  
  &__day
    aspect-ratio 1
    display flex
    flex-direction column
    align-items flex-start
    justify-content flex-start
    padding 4px
    border-radius 4px
    transition background-color 0.2s
    position relative
    min-height 50px
    
    &--empty
      background transparent
    
    &--has-post
      background var(--theme-accent-color-005)
      cursor pointer
      
      &:hover
        background var(--theme-accent-color-01)
  
  &__day-number
    font-size 0.85rem
    font-weight 500
    color var(--theme-foreground-color)
    opacity 0.8
  
  &__day-posts
    display flex
    flex-direction column
    gap 2px
    margin-top 2px
    overflow hidden
  
  &__day-post
    font-size 0.7rem
    color var(--theme-accent-color)
    white-space nowrap
    overflow hidden
    text-overflow ellipsis
    transition opacity 0.2s
    
    &:hover
      opacity 0.7
  
  &__stats
    display flex
    justify-content center
    gap 3rem
    margin-top 3rem
    padding-top 2rem
    border-top 1px solid var(--theme-border-color)
  
  &__stat
    display flex
    flex-direction column
    align-items center
  
  &__stat-value
    font-size 2.5rem
    font-weight 700
    color var(--theme-accent-color)
    line-height 1
  
  &__stat-label
    font-size 0.85rem
    color var(--theme-foreground-color)
    opacity 0.7
    margin-top 0.5rem

@media (max-width: $MQMobile)
  .calendar-archive
    padding 1rem
    
    &__header
      flex-direction column
      align-items flex-start
      gap 1rem
    
    &__months
      grid-template-columns 1fr
      gap 1.5rem
    
    &__stats
      flex-wrap wrap
      gap 2rem
</style>
