export default {
  data() {
    return {
      readingStartTime: null,
      currentReadingTime: 0,
      readingTimer: null,
      isReadingTimeout: false,
      showReadingWarning: false,
      readingProgress: 0
    }
  },
  computed: {
    estimatedReadingTime() {
      return this.$page.readingTime || 5
    },
    readingTimeThreshold() {
      return this.$themeConfig.readingTimeThreshold || 30
    },
    readingWarningThreshold() {
      return this.$themeConfig.readingWarningThreshold || 60
    },
    readingStyleLevel() {
      const minutes = this.currentReadingTime / 60
      if (minutes < 5) return 0
      if (minutes < 10) return 1
      if (minutes < 20) return 2
      if (minutes < 30) return 3
      return 4
    }
  },
  mounted() {
    if (this.$page.pid === 'post') {
      this.startReadingTimer()
    }
  },
  beforeDestroy() {
    this.stopReadingTimer()
  },
  methods: {
    startReadingTimer() {
      this.readingStartTime = Date.now()
      this.readingTimer = setInterval(() => {
        this.updateReadingTime()
      }, 1000)
    },
    stopReadingTimer() {
      if (this.readingTimer) {
        clearInterval(this.readingTimer)
        this.readingTimer = null
      }
    },
    updateReadingTime() {
      this.currentReadingTime = Math.floor((Date.now() - this.readingStartTime) / 1000)
      this.readingProgress = Math.min(100, (this.currentReadingTime / (this.estimatedReadingTime * 60)) * 100)
      
      if (this.currentReadingTime >= this.readingTimeThreshold * 60) {
        this.isReadingTimeout = true
      }
      
      if (this.currentReadingTime >= this.readingWarningThreshold * 60 && !this.showReadingWarning) {
        this.showReadingWarning = true
        this.$emit('reading-time-warning', this.currentReadingTime)
      }
    },
    resetReadingTimer() {
      this.stopReadingTimer()
      this.currentReadingTime = 0
      this.readingProgress = 0
      this.isReadingTimeout = false
      this.showReadingWarning = false
      this.startReadingTimer()
    },
    formatTime(seconds) {
      const mins = Math.floor(seconds / 60)
      const secs = seconds % 60
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
  }
}
