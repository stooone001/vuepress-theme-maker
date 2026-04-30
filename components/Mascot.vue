<template>
  <div class="mascot-wrap" @click="handleClick" :style="wrapStyle">
    <div class="mascot" :class="['mascot--' + currentAction, { 'mascot--active': isAnimating }]">
      <div class="mascot__body">
        <div class="mascot__face">
          <div class="mascot__eyes">
            <div class="mascot__eye mascot__eye--left"></div>
            <div class="mascot__eye mascot__eye--right"></div>
          </div>
          <div class="mascot__mouth"></div>
          <div class="mascot__blush mascot__blush--left"></div>
          <div class="mascot__blush mascot__blush--right"></div>
        </div>
        <div class="mascot__ears">
          <div class="mascot__ear mascot__ear--left"></div>
          <div class="mascot__ear mascot__ear--right"></div>
        </div>
        <div class="mascot__hands">
          <div class="mascot__hand mascot__hand--left"></div>
          <div class="mascot__hand mascot__hand--right"></div>
        </div>
        <div class="mascot__feet">
          <div class="mascot__foot mascot__foot--left"></div>
          <div class="mascot__foot mascot__foot--right"></div>
        </div>
      </div>
    </div>
    <div class="mascot__bubble" v-if="showBubble" :key="bubbleKey">
      {{ currentBubble }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'Mascot',
  data() {
    return {
      currentAction: 'idle',
      isAnimating: false,
      lastAction: null,
      showBubble: false,
      currentBubble: '',
      bubbleKey: 0,
      actions: [
        { name: 'jump', duration: 600, bubble: '呀！跳起来啦！' },
        { name: 'spin', duration: 800, bubble: '转圈圈~' },
        { name: 'wave', duration: 1000, bubble: '你好呀！👋' },
        { name: 'dance', duration: 1200, bubble: '一起跳舞吧！💃' },
        { name: 'blink', duration: 400, bubble: '眨眼~✨' },
        { name: 'happy', duration: 800, bubble: '开心！😄' },
        { name: 'shy', duration: 1000, bubble: '害羞...😊' },
        { name: 'surprised', duration: 600, bubble: '哇！😮' },
        { name: 'love', duration: 800, bubble: '爱你哦！💕' },
        { name: 'sleepy', duration: 1000, bubble: '困了...😴' }
      ]
    }
  },
  computed: {
    wrapStyle() {
      return {
        zIndex: this.isAnimating ? 1000 : 999
      }
    }
  },
  mounted() {
    this.startIdleAnimation()
  },
  beforeDestroy() {
    if (this.idleTimer) {
      clearInterval(this.idleTimer)
    }
  },
  methods: {
    startIdleAnimation() {
      this.idleTimer = setInterval(() => {
        if (!this.isAnimating && Math.random() > 0.7) {
          this.playIdleAction()
        }
      }, 5000)
    },
    playIdleAction() {
      const idleActions = ['blink', 'happy', 'shy']
      const randomAction = idleActions[Math.floor(Math.random() * idleActions.length)]
      const action = this.actions.find(a => a.name === randomAction)
      if (action) {
        this.currentAction = action.name
        this.isAnimating = true
        setTimeout(() => {
          this.isAnimating = false
          this.currentAction = 'idle'
        }, action.duration)
      }
    },
    getRandomAction() {
      let availableActions = this.actions.filter(a => a.name !== this.lastAction)
      if (availableActions.length === 0) {
        availableActions = this.actions
      }
      const randomIndex = Math.floor(Math.random() * availableActions.length)
      return availableActions[randomIndex]
    },
    handleClick() {
      if (this.isAnimating) return
      
      const action = this.getRandomAction()
      this.lastAction = action.name
      this.currentAction = action.name
      this.isAnimating = true
      
      this.showBubble = true
      this.currentBubble = action.bubble
      this.bubbleKey++
      
      setTimeout(() => {
        this.showBubble = false
      }, 2000)
      
      setTimeout(() => {
        this.isAnimating = false
        this.currentAction = 'idle'
      }, action.duration)
    }
  }
}
</script>

<style lang="stylus">
.mascot-wrap
  position: fixed
  left: 20px
  bottom: 20px
  z-index: 999
  cursor: pointer
  user-select: none

.mascot
  width: 80px
  height: 100px
  position: relative
  transition: transform 0.2s ease
  
  &:hover
    transform: scale(1.1)

  &__body
    width: 60px
    height: 70px
    background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)
    border-radius: 30px 30px 35px 35px
    position: absolute
    bottom: 0
    left: 50%
    transform: translateX(-50%)
    box-shadow: 0 4px 15px rgba(255, 154, 158, 0.4)

  &__face
    position: absolute
    top: 15px
    left: 0
    right: 0
    text-align: center

  &__eyes
    display: flex
    justify-content: center
    gap: 15px
    margin-bottom: 8px

  &__eye
    width: 12px
    height: 14px
    background: #333
    border-radius: 50%
    position: relative
    
    &:after
      content: ''
      position: absolute
      top: 3px
      left: 3px
      width: 4px
      height: 4px
      background: #fff
      border-radius: 50%

  &__mouth
    width: 16px
    height: 8px
    border: 2px solid #333
    border-top: none
    border-radius: 0 0 10px 10px
    margin: 0 auto

  &__blush
    width: 10px
    height: 6px
    background: rgba(255, 182, 193, 0.6)
    border-radius: 50%
    position: absolute
    top: 25px

    &--left
      left: 5px
    
    &--right
      right: 5px

  &__ears
    position: absolute
    top: -8px
    left: 0
    right: 0
    display: flex
    justify-content: space-between
    padding: 0 8px

  &__ear
    width: 16px
    height: 24px
    background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)
    border-radius: 50% 50% 30% 30%
    
    &--left
      transform: rotate(-15deg)
    
    &--right
      transform: rotate(15deg)

  &__hands
    position: absolute
    bottom: 25px
    left: 0
    right: 0
    display: flex
    justify-content: space-between

  &__hand
    width: 12px
    height: 20px
    background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)
    border-radius: 50%

    &--left
      margin-left: -8px
    
    &--right
      margin-right: -8px

  &__feet
    position: absolute
    bottom: -8px
    left: 0
    right: 0
    display: flex
    justify-content: center
    gap: 10px

  &__foot
    width: 18px
    height: 12px
    background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)
    border-radius: 50%

  &__bubble
    position: absolute
    bottom: 110px
    left: 50%
    transform: translateX(-50%)
    background: #fff
    padding: 8px 16px
    border-radius: 20px
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1)
    white-space: nowrap
    font-size: 14px
    color: #333
    animation: bubble-pop 0.3s ease-out
    
    &:after
      content: ''
      position: absolute
      bottom: -8px
      left: 50%
      transform: translateX(-50%)
      border-left: 8px solid transparent
      border-right: 8px solid transparent
      border-top: 10px solid #fff

@keyframes bubble-pop
  0%
    opacity: 0
    transform: translateX(-50%) scale(0.8)
  100%
    opacity: 1
    transform: translateX(-50%) scale(1)

.mascot--jump
  .mascot__body
    animation: jump 0.6s ease-out

@keyframes jump
  0%, 100%
    transform: translateX(-50%) translateY(0)
  50%
    transform: translateX(-50%) translateY(-40px)

.mascot--spin
  .mascot__body
    animation: spin 0.8s ease-in-out

@keyframes spin
  0%
    transform: translateX(-50%) rotate(0deg)
  100%
    transform: translateX(-50%) rotate(360deg)

.mascot--wave
  .mascot__hand--right
    animation: wave 1s ease-in-out infinite
  .mascot__body
    animation: body-sway 1s ease-in-out

@keyframes wave
  0%, 100%
    transform: rotate(0deg)
  25%
    transform: rotate(45deg)
  75%
    transform: rotate(-45deg)

@keyframes body-sway
  0%, 100%
    transform: translateX(-50%) rotate(0deg)
  25%
    transform: translateX(-50%) rotate(-3deg)
  75%
    transform: translateX(-50%) rotate(3deg)

.mascot--dance
  .mascot__body
    animation: dance 1.2s ease-in-out infinite
  .mascot__hand--left
    animation: dance-hand-left 1.2s ease-in-out infinite
  .mascot__hand--right
    animation: dance-hand-right 1.2s ease-in-out infinite
  .mascot__foot--left
    animation: dance-foot-left 1.2s ease-in-out infinite
  .mascot__foot--right
    animation: dance-foot-right 1.2s ease-in-out infinite

@keyframes dance
  0%, 100%
    transform: translateX(-50%) translateY(0) rotate(0deg)
  25%
    transform: translateX(-45%) translateY(-10px) rotate(-5deg)
  50%
    transform: translateX(-50%) translateY(0) rotate(0deg)
  75%
    transform: translateX(-55%) translateY(-10px) rotate(5deg)

@keyframes dance-hand-left
  0%, 100%
    transform: rotate(0deg)
  50%
    transform: rotate(60deg)

@keyframes dance-hand-right
  0%, 100%
    transform: rotate(0deg)
  50%
    transform: rotate(-60deg)

@keyframes dance-foot-left
  0%, 100%
    transform: translateY(0)
  50%
    transform: translateY(-5px)

@keyframes dance-foot-right
  0%, 100%
    transform: translateY(-5px)
  50%
    transform: translateY(0)

.mascot--blink
  .mascot__eye
    animation: blink 0.4s ease-in-out

@keyframes blink
  0%, 100%
    transform: scaleY(1)
  50%
    transform: scaleY(0.1)

.mascot--happy
  .mascot__body
    animation: happy-bounce 0.8s ease-in-out
  .mascot__mouth
    width: 20px
    height: 12px
    border-color: #ff6b6b

@keyframes happy-bounce
  0%, 100%
    transform: translateX(-50%) scale(1)
  50%
    transform: translateX(-50%) scale(1.05)

.mascot--shy
  .mascot__body
    animation: shy-shake 1s ease-in-out
  .mascot__blush
    background: rgba(255, 107, 107, 0.8)
    animation: blush 1s ease-in-out
  .mascot__eye
    transform: translateY(2px)

@keyframes shy-shake
  0%, 100%
    transform: translateX(-50%) rotate(0deg)
  25%
    transform: translateX(-48%) rotate(-2deg)
  75%
    transform: translateX(-52%) rotate(2deg)

@keyframes blush
  0%, 100%
    opacity: 0.6
  50%
    opacity: 1

.mascot--surprised
  .mascot__body
    animation: surprised-jump 0.6s ease-out
  .mascot__eye
    width: 16px
    height: 18px
  .mascot__mouth
    width: 12px
    height: 12px
    border: 2px solid #333
    border-radius: 50%

@keyframes surprised-jump
  0%, 100%
    transform: translateX(-50%) scale(1)
  30%
    transform: translateX(-50%) scale(1.15) translateY(-15px)

.mascot--love
  .mascot__body
    animation: love-beat 0.8s ease-in-out
  .mascot__eye
    &:before
      content: '♥'
      position: absolute
      top: -2px
      left: 0
      font-size: 12px
      color: #ff6b6b
      animation: heart-pop 0.8s ease-in-out

@keyframes love-beat
  0%, 100%
    transform: translateX(-50%) scale(1)
  25%
    transform: translateX(-50%) scale(1.1)
  50%
    transform: translateX(-50%) scale(1)
  75%
    transform: translateX(-50%) scale(1.05)

@keyframes heart-pop
  0%, 100%
    opacity: 0
    transform: scale(0.5)
  50%
    opacity: 1
    transform: scale(1.2)

.mascot--sleepy
  .mascot__body
    animation: sleepy-sway 1s ease-in-out infinite
  .mascot__eye
    height: 4px
    border-radius: 2px
  .mascot__eye:after
    display: none

@keyframes sleepy-sway
  0%, 100%
    transform: translateX(-50%) rotate(-3deg)
  50%
    transform: translateX(-50%) rotate(3deg)

@media (max-width: $MQNarrow)
  .mascot-wrap
    display: none
