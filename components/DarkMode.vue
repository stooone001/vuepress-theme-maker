<template>
  <span class="theme-mode-setting" @click="handleToggleMode" :title="title">
    <Icon v-if="currentDisplayMode === 'auto-time'" icon="clock" :key="currentDisplayMode"/>
    <Icon v-else-if="currentDisplayMode === 'dark'" icon="moon" :key="currentDisplayMode" />
    <Icon v-else-if="currentDisplayMode === 'light'" icon="sun" :key="currentDisplayMode"/>
    <Icon v-else icon="auto" :key="currentDisplayMode"/>
  </span>
</template>
<script>
const MODE_TIME_AUTO = 0
const MODE_DARK = 1
const MODE_LIGHT = 2
const MODE_SYSTEM_AUTO = 3

const MODE_ICONS = ['clock', 'moon', 'sun', 'auto']
const MODE_TITLES = ['时间自动', '深色模式', '浅色模式', '跟随系统']

function getTimeBasedMode() {
  const hour = new Date().getHours()
  if (hour >= 6 && hour < 18) {
    return MODE_LIGHT
  }
  return MODE_DARK
}

export default {
  data() {
    return {
      status: MODE_TIME_AUTO,
      timer: null
    }
  },
  computed: {
    title() {
      return MODE_TITLES[this.status]
    },
    currentDisplayMode() {
      if (this.status === MODE_TIME_AUTO) {
        return 'auto-time'
      } else if (this.status === MODE_DARK) {
        return 'dark'
      } else if (this.status === MODE_LIGHT) {
        return 'light'
      }
      return 'system-auto'
    },
    effectiveMode() {
      if (this.status === MODE_TIME_AUTO) {
        return getTimeBasedMode()
      }
      if (this.status === MODE_SYSTEM_AUTO) {
        return null
      }
      return this.status
    }
  },
  mounted() {
    let savedStatus = window.localStorage.getItem('mode')
    if (savedStatus !== null) {
      savedStatus = +savedStatus
      if (savedStatus >= 0 && savedStatus <= 3) {
        this.status = savedStatus
      }
    }
    this.applyMode()
    this.startTimer()
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },
  methods: {
    startTimer() {
      this.timer = setInterval(() => {
        if (this.status === MODE_TIME_AUTO) {
          this.applyMode()
        }
      }, 60000)
    },
    handleToggleMode() {
      this.status = (this.status + 1) % 4
      window.localStorage.setItem('mode', this.status)
      this.applyMode()
    },
    applyMode() {
      const effective = this.effectiveMode
      
      if (effective === null) {
        document.documentElement.classList.remove('dark', 'light')
      } else if (effective === MODE_DARK) {
        document.documentElement.classList.remove('light')
        document.documentElement.classList.add('dark')
      } else if (effective === MODE_LIGHT) {
        document.documentElement.classList.remove('dark')
        document.documentElement.classList.add('light')
      }
    }
  }
}
</script>
<style lang="stylus">
.theme-mode-setting
  overflow hidden
  border-radius 50%
  display flex 
  align-items center
  justify-content center
  cursor pointer
  transition transform 0.3s ease
  &:hover
    transform scale(1.1)
  .theme-icon
    font-size 1.6rem
</style>
