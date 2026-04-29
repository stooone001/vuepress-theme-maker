const STORAGE_KEY = 'vuepress-reading-time-settings'

const DEFAULT_SETTINGS = {
  readingTimeThreshold: 30,
  readingWarningThreshold: 60,
  wordPerminute: {
    cn: 300,
    en: 160
  }
}

function getStoredSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
    }
  } catch (e) {
    // ignore
  }
  return DEFAULT_SETTINGS
}

export default {
  data() {
    return {
      readingStartTime: null,
      currentReadingTime: 0,
      readingTimer: null,
      isReadingTimeout: false,
      showReadingWarning: false,
      readingProgress: 0,
      _settings: getStoredSettings()
    }
  },
  computed: {
    estimatedReadingTime() {
      return this.$page.readingTime || 5
    },
    readingTimeThreshold() {
      return this._settings.readingTimeThreshold || DEFAULT_SETTINGS.readingTimeThreshold
    },
    readingWarningThreshold() {
      return this._settings.readingWarningThreshold || DEFAULT_SETTINGS.readingWarningThreshold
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
    this._settings = getStoredSettings()
    if (this.$page.pid === 'post') {
      this.startReadingTimer()
    }
    
    if (this.$eventBus) {
      this.$eventBus.$on('EV_READING_SETTINGS_UPDATED', this._handleSettingsUpdate)
    }
  },
  beforeDestroy() {
    this.stopReadingTimer()
    if (this.$eventBus) {
      this.$eventBus.$off('EV_READING_SETTINGS_UPDATED', this._handleSettingsUpdate)
    }
  },
  methods: {
    _handleSettingsUpdate(settings) {
      this._settings = { ...DEFAULT_SETTINGS, ...settings }
    },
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
