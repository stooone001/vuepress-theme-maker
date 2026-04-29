<template>
  <transition name="slide-fade">
    <div v-if="isVisible" class="reading-time-settings" @click.self="close">
      <div class="reading-time-settings__content">
        <div class="reading-time-settings__header">
          <h3 class="reading-time-settings__title">阅读时间设置</h3>
          <button class="reading-time-settings__close" @click="close">
            <span class="icon-exit"></span>
          </button>
        </div>
        
        <div class="reading-time-settings__body">
          <div class="reading-time-settings__item">
            <label class="reading-time-settings__label">
              超时阈值（分钟）
              <span class="reading-time-settings__hint">超过此时间标记为超时状态</span>
            </label>
            <div class="reading-time-settings__control">
              <input 
                type="range" 
                v-model="localReadingTimeThreshold" 
                min="5" 
                max="120" 
                step="5"
                @input="updateSettings"
              />
              <span class="reading-time-settings__value">{{ localReadingTimeThreshold }} 分钟</span>
            </div>
          </div>
          
          <div class="reading-time-settings__item">
            <label class="reading-time-settings__label">
              提示阈值（分钟）
              <span class="reading-time-settings__hint">超过此时间弹出休息提示</span>
            </label>
            <div class="reading-time-settings__control">
              <input 
                type="range" 
                v-model="localReadingWarningThreshold" 
                min="10" 
                max="180" 
                step="5"
                @input="updateSettings"
              />
              <span class="reading-time-settings__value">{{ localReadingWarningThreshold }} 分钟</span>
            </div>
          </div>
          
          <div class="reading-time-settings__item">
            <label class="reading-time-settings__label">
              中文阅读速度（字/分钟）
              <span class="reading-time-settings__hint">用于计算预计阅读时间</span>
            </label>
            <div class="reading-time-settings__control">
              <input 
                type="range" 
                v-model="localWordPerminuteCn" 
                min="100" 
                max="800" 
                step="50"
                @input="updateSettings"
              />
              <span class="reading-time-settings__value">{{ localWordPerminuteCn }} 字/分钟</span>
            </div>
          </div>
          
          <div class="reading-time-settings__item">
            <label class="reading-time-settings__label">
              英文阅读速度（词/分钟）
              <span class="reading-time-settings__hint">用于计算预计阅读时间</span>
            </label>
            <div class="reading-time-settings__control">
              <input 
                type="range" 
                v-model="localWordPerminuteEn" 
                min="50" 
                max="400" 
                step="10"
                @input="updateSettings"
              />
              <span class="reading-time-settings__value">{{ localWordPerminuteEn }} 词/分钟</span>
            </div>
          </div>
        </div>
        
        <div class="reading-time-settings__footer">
          <button class="reading-time-settings__btn reading-time-settings__btn--reset" @click="resetToDefaults">
            恢复默认
          </button>
          <button class="reading-time-settings__btn reading-time-settings__btn--save" @click="close">
            确定
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
const STORAGE_KEY = 'vuepress-reading-time-settings'

const DEFAULT_SETTINGS = {
  readingTimeThreshold: 30,
  readingWarningThreshold: 60,
  wordPerminute: {
    cn: 300,
    en: 160
  }
}

export default {
  name: 'ReadingTimeSettings',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      localReadingTimeThreshold: 30,
      localReadingWarningThreshold: 60,
      localWordPerminuteCn: 300,
      localWordPerminuteEn: 160
    }
  },
  computed: {
    isVisible: {
      get() {
        return this.visible
      },
      set(value) {
        if (!value) {
          this.$emit('update:visible', false)
        }
      }
    }
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.loadSettings()
      }
    }
  },
  mounted() {
    this.loadSettings()
  },
  methods: {
    loadSettings() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          const settings = JSON.parse(saved)
          this.localReadingTimeThreshold = settings.readingTimeThreshold || DEFAULT_SETTINGS.readingTimeThreshold
          this.localReadingWarningThreshold = settings.readingWarningThreshold || DEFAULT_SETTINGS.readingWarningThreshold
          this.localWordPerminuteCn = settings.wordPerminute?.cn || DEFAULT_SETTINGS.wordPerminute.cn
          this.localWordPerminuteEn = settings.wordPerminute?.en || DEFAULT_SETTINGS.wordPerminute.en
        } else {
          this.resetToDefaults()
        }
      } catch (e) {
        this.resetToDefaults()
      }
    },
    updateSettings() {
      const settings = {
        readingTimeThreshold: this.localReadingTimeThreshold,
        readingWarningThreshold: this.localReadingWarningThreshold,
        wordPerminute: {
          cn: this.localWordPerminuteCn,
          en: this.localWordPerminuteEn
        }
      }
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
        this.$eventBus.$emit('EV_READING_SETTINGS_UPDATED', settings)
      } catch (e) {
        console.warn('Failed to save reading time settings:', e)
      }
    },
    resetToDefaults() {
      this.localReadingTimeThreshold = DEFAULT_SETTINGS.readingTimeThreshold
      this.localReadingWarningThreshold = DEFAULT_SETTINGS.readingWarningThreshold
      this.localWordPerminuteCn = DEFAULT_SETTINGS.wordPerminute.cn
      this.localWordPerminuteEn = DEFAULT_SETTINGS.wordPerminute.en
      this.updateSettings()
    },
    close() {
      this.$emit('update:visible', false)
    }
  }
}
</script>

<style lang="stylus">
.slide-fade-enter-active, .slide-fade-leave-active
  transition: all 0.3s ease

.slide-fade-enter, .slide-fade-leave-to
  opacity: 0
  transform: translateY(20px)

.reading-time-settings
  position: fixed
  top: 0
  left: 0
  right: 0
  bottom: 0
  background: rgba(0, 0, 0, 0.5)
  display: flex
  align-items: center
  justify-content: center
  z-index: 10000
  padding: 1rem
  
  &__content
    background: var(--theme-card-background)
    border-radius: 12px
    width: 100%
    max-width: 500px
    max-height: 90vh
    overflow: hidden
    display: flex
    flex-direction: column
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3)
    animation: modal-in 0.3s ease
  
  &__header
    display: flex
    justify-content: space-between
    align-items: center
    padding: 1.5rem 2rem
    border-bottom: 1px solid var(--theme-border-color)
  
  &__title
    margin: 0
    font-size: 1.25rem
    color: var(--theme-foreground-color)
  
  &__close
    background: none
    border: none
    cursor: pointer
    padding: 0.5rem
    color: var(--theme-foreground-color)
    opacity: 0.6
    transition: opacity 0.2s ease
    
    &:hover
      opacity: 1
    
    .icon-exit
      font-size: 1.25rem
  
  &__body
    padding: 1.5rem 2rem
    overflow-y: auto
    flex: 1
  
  &__item
    margin-bottom: 2rem
    
    &:last-child
      margin-bottom: 0
  
  &__label
    display: block
    margin-bottom: 0.75rem
    font-weight: 500
    color: var(--theme-foreground-color)
  
  &__hint
    display: block
    font-size: 0.8rem
    font-weight: normal
    opacity: 0.6
    margin-top: 0.25rem
  
  &__control
    display: flex
    align-items: center
    gap: 1rem
  
  &__value
    min-width: 100px
    text-align: center
    font-weight: 600
    color: var(--theme-accent-color)
    background: var(--theme-accent-color-005)
    padding: 0.25rem 0.75rem
    border-radius: 4px
    font-size: 0.9rem
  
  & input[type="range"]
    flex: 1
    height: 6px
    border-radius: 3px
    background: var(--theme-accent-color-01)
    outline: none
    -webkit-appearance: none
    cursor: pointer
    
    &::-webkit-slider-thumb
      -webkit-appearance: none
      appearance: none
      width: 18px
      height: 18px
      border-radius: 50%
      background: var(--theme-accent-color)
      cursor: pointer
      transition: transform 0.2s ease
      
      &:hover
        transform: scale(1.2)
    
    &::-moz-range-thumb
      width: 18px
      height: 18px
      border-radius: 50%
      background: var(--theme-accent-color)
      cursor: pointer
      border: none
      transition: transform 0.2s ease
      
      &:hover
        transform: scale(1.2)
  
  &__footer
    display: flex
    justify-content: flex-end
    gap: 1rem
    padding: 1.25rem 2rem
    border-top: 1px solid var(--theme-border-color)
  
  &__btn
    padding: 0.75rem 1.5rem
    border: none
    border-radius: 6px
    cursor: pointer
    font-size: 0.95rem
    font-weight: 500
    transition: all 0.2s ease
    
    &--reset
      background: var(--theme-accent-color-005)
      color: var(--theme-foreground-color)
      
      &:hover
        background: var(--theme-accent-color-01)
    
    &--save
      background: var(--theme-accent-color)
      color: #fff
      
      &:hover
        opacity: 0.9

@keyframes modal-in
  from
    transform: translateY(20px)
    opacity: 0
  to
    transform: translateY(0)
    opacity: 1

@media (max-width: $MQMobile)
  .reading-time-settings
    padding: 0
    
    &__content
      max-width: 100%
      max-height: 100%
      border-radius: 0
    
    &__header, &__body, &__footer
      padding-left: 1.5rem
      padding-right: 1.5rem
</style>
