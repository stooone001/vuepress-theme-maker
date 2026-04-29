<template>
  <div class="like-wrapper" :class="likeLevelClass">
    <button 
      class="like-btn" 
      @click="handleLike"
      :class="{ 'liked': isAnimating }"
    >
      <span class="like-icon">
        <Icon :icon="likeIcon" />
      </span>
      <span class="like-count">{{ likeCount }}</span>
    </button>
    <div v-if="showLevel" class="like-level-indicator">
      <span class="level-text">{{ levelText }}</span>
    </div>
  </div>
</template>

<script>
import { getLikeCount, addLike, getLikeLevel } from '@theme/util/like.js'
import Icon from '@theme/global-components/Icon.vue'

export default {
  name: 'Like',
  components: {
    Icon
  },
  props: {
    path: {
      type: String,
      required: true
    },
    showLevel: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'normal'
    }
  },
  data() {
    return {
      likeCount: 0,
      isAnimating: false
    }
  },
  computed: {
    likeLevel() {
      return getLikeLevel(this.likeCount)
    },
    likeLevelClass() {
      return `like-level-${this.likeLevel}`
    },
    likeIcon() {
      const icons = ['heart-o', 'heart', 'heart', 'heart', 'heart', 'heart']
      return icons[this.likeLevel] || 'heart-o'
    },
    levelText() {
      const texts = ['', '❤ 不错', '❤❤ 热门', '❤❤❤ 非常热门', '❤❤❤❤ 超级热门', '❤❤❤❤❤ 爆炸热门']
      return texts[this.likeLevel] || ''
    }
  },
  mounted() {
    this.refreshCount()
  },
  methods: {
    refreshCount() {
      this.likeCount = getLikeCount(this.path)
    },
    handleLike() {
      this.likeCount = addLike(this.path)
      this.isAnimating = true
      setTimeout(() => {
        this.isAnimating = false
      }, 600)
    }
  }
}
</script>

<style lang="stylus">
.like-wrapper
  display inline-flex
  align-items center
  gap 0.5rem
  &.size-small
    .like-btn
      font-size 0.85rem
      padding 0.25rem 0.5rem
      .like-icon
        font-size 0.9rem
  &.size-large
    .like-btn
      font-size 1.2rem
      padding 0.5rem 1rem
      .like-icon
        font-size 1.3rem

.like-btn
  display inline-flex
  align-items center
  justify-content center
  gap 0.35rem
  padding 0.35rem 0.75rem
  border 1px solid var(--theme-border-color)
  border-radius 20px
  background var(--theme-card-background)
  color var(--theme-foreground-color)
  cursor pointer
  transition all 0.3s ease
  font-size 0.9rem
  &:hover
    border-color var(--theme-accent-color)
    transform scale(1.05)
  &:active
    transform scale(0.95)
  &.liked
    animation likeBurst 0.6s ease

.like-icon
  font-size 1rem
  color var(--theme-accent-color)
  transition transform 0.3s ease

.like-count
  font-family var(--theme-font-label)
  font-weight bold

.like-level-indicator
  font-size 0.75rem
  opacity 0.7
  margin-left 0.25rem

.like-level-0
  .like-btn
    .like-icon
      color var(--theme-border-color)

.like-level-1
  .like-btn
    .like-icon
      color #ff6b6b

.like-level-2
  .like-btn
    background linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%)
    .like-icon
      color #ff5252

.like-level-3
  .like-btn
    background linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)
    border-color #ef5350
    .like-icon
      color #e53935
      animation pulse 1.5s infinite

.like-level-4
  .like-btn
    background linear-gradient(135deg, #ffeb3b 0%, #ff9800 100%)
    border-color #ff9800
    .like-icon
      color #e65100
      animation pulse 1s infinite
    .like-count
      color #e65100

.like-level-5
  .like-btn
    background linear-gradient(135deg, #ff5722 0%, #f44336 50%, #e91e63 100%)
    border-color #e91e63
    box-shadow 0 4px 15px rgba(233, 30, 99, 0.4)
    .like-icon
      color #fff
      animation heartbeat 0.8s infinite
    .like-count
      color #fff

@keyframes likeBurst
  0%
    transform scale(1)
  25%
    transform scale(1.3)
  50%
    transform scale(0.9)
  75%
    transform scale(1.1)
  100%
    transform scale(1)

@keyframes pulse
  0%, 100%
    transform scale(1)
    opacity 1
  50%
    transform scale(1.1)
    opacity 0.8

@keyframes heartbeat
  0%, 100%
    transform scale(1)
  14%
    transform scale(1.3)
  28%
    transform scale(1)
  42%
    transform scale(1.3)
  70%
    transform scale(1)
</style>
