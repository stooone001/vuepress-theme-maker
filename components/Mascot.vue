<template>
  <div 
    class="mascot-container" 
    :class="{'mascot--active': isActive, 'mascot--speaking': isSpeaking}"
    @click="onMascotClick"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    ref="mascotRef"
  >
    <div class="mascot-wrapper">
      <div class="mascot-body" :class="currentAnimation">
        <div class="mascot-face">
          <div class="mascot-eyes">
            <div class="mascot-eye left-eye" :class="{'eye-blink': isBlinking}">
              <div class="eye-pupil"></div>
            </div>
            <div class="mascot-eye right-eye" :class="{'eye-blink': isBlinking}">
              <div class="eye-pupil"></div>
            </div>
          </div>
          <div class="mascot-mouth" :class="mouthStyle">
            <span v-if="mouthStyle === 'mouth-happy'">◡</span>
            <span v-else-if="mouthStyle === 'mouth-surprised'">O</span>
            <span v-else-if="mouthStyle === 'mouth-love'">♥</span>
            <span v-else-if="mouthStyle === 'mouth-wink'">◠</span>
            <span v-else-if="mouthStyle === 'mouth-laugh'">D</span>
            <span v-else-if="mouthStyle === 'mouth-cry'">﹏</span>
            <span v-else-if="mouthStyle === 'mouth-shy'">///</span>
            <span v-else>‿</span>
          </div>
          <div class="mascot-blush left-blush" :class="{'blush-active': isShy}"></div>
          <div class="mascot-blush right-blush" :class="{'blush-active': isShy}"></div>
        </div>
        <div class="mascot-ears">
          <div class="mascot-ear left-ear"></div>
          <div class="mascot-ear right-ear"></div>
        </div>
        <div class="mascot-hands">
          <div class="mascot-hand left-hand" :class="{'hand-wave': isWaving}">👋</div>
          <div class="mascot-hand right-hand" :class="{'hand-wave': isWaving}">👋</div>
        </div>
        <div class="mascot-accessory" v-if="currentAccessory">{{currentAccessory}}</div>
      </div>
      <div class="mascot-shadow"></div>
    </div>
    <transition name="speech-bubble">
      <div v-if="showSpeechBubble" class="speech-bubble" :class="bubbleType">
        <p class="speech-text">{{currentSpeech}}</p>
        <div class="speech-arrow"></div>
      </div>
    </transition>
    <div class="mascot-status" v-if="showStatus">
      <span class="status-text">{{currentStatus}}</span>
    </div>
  </div>
</template>

<script>
const animations = [
  'bounce',
  'spin',
  'shake',
  'jump',
  'wiggle',
  'flip',
  'float',
  'twirl',
  'pulse',
  'zoom'
]

const mouthStyles = [
  'mouth-happy',
  'mouth-surprised',
  'mouth-love',
  'mouth-wink',
  'mouth-laugh',
  'mouth-shy'
]

const speeches = [
  { text: '你好呀！欢迎来到我的博客~', type: 'friendly' },
  { text: '点击我可以看到更多有趣的动作哦！', type: 'hint' },
  { text: '今天也是充满活力的一天！✨', type: 'excited' },
  { text: '有什么问题可以随时问我~', type: 'friendly' },
  { text: '哇！你发现了我的小秘密！', type: 'surprised' },
  { text: '谢谢你的关注！爱你哦~ ❤️', type: 'love' },
  { text: '让我为你跳支舞吧！💃', type: 'excited' },
  { text: '这里有好多有趣的文章呢！', type: 'friendly' },
  { text: '记得常来看看我哦~', type: 'friendly' },
  { text: '你的支持是我最大的动力！', type: 'encouraging' },
  { text: '哎呀，被你发现了！', type: 'shy' },
  { text: '让我想想... 🤔', type: 'thinking' },
  { text: '嘿嘿，我好开心！', type: 'happy' },
  { text: '来点音乐！🎵', type: 'excited' },
  { text: '你是最棒的！', type: 'encouraging' }
]

const accessories = [
  '🎩',
  '👑',
  '🎀',
  '🌸',
  '⭐',
  '🌟',
  '🎈',
  null
]

const statusMessages = [
  '正在思考中... 🤔',
  '准备中... 💪',
  '休息中... 😴',
  '观察中... 👀',
  '等待中... ⏳'
]

export default {
  name: 'Mascot',
  data() {
    return {
      isActive: false,
      isSpeaking: false,
      isBlinking: false,
      isWaving: false,
      isShy: false,
      currentAnimation: '',
      mouthStyle: 'mouth-happy',
      currentSpeech: '',
      bubbleType: 'friendly',
      showSpeechBubble: false,
      showStatus: false,
      currentStatus: '',
      currentAccessory: null,
      lastAnimationIndex: -1,
      lastSpeechIndex: -1,
      lastMouthIndex: -1,
      blinkInterval: null,
      animationTimeout: null,
      speechTimeout: null
    }
  },
  mounted() {
    this.startBlinking()
    this.showRandomStatus()
    this.showRandomGreeting()
  },
  beforeDestroy() {
    if (this.blinkInterval) {
      clearInterval(this.blinkInterval)
    }
    if (this.animationTimeout) {
      clearTimeout(this.animationTimeout)
    }
    if (this.speechTimeout) {
      clearTimeout(this.speechTimeout)
    }
  },
  methods: {
    startBlinking() {
      this.blinkInterval = setInterval(() => {
        if (!this.isActive) {
          this.isBlinking = true
          setTimeout(() => {
            this.isBlinking = false
          }, 150)
        }
      }, 3000 + Math.random() * 2000)
    },
    showRandomStatus() {
      const randomIndex = Math.floor(Math.random() * statusMessages.length)
      this.currentStatus = statusMessages[randomIndex]
      this.showStatus = true
    },
    showRandomGreeting() {
      setTimeout(() => {
        const randomIndex = this.getRandomIndex(speeches.length, this.lastSpeechIndex)
        this.lastSpeechIndex = randomIndex
        this.currentSpeech = speeches[randomIndex].text
        this.bubbleType = speeches[randomIndex].type
        this.showSpeechBubble = true
        this.isSpeaking = true
        
        this.speechTimeout = setTimeout(() => {
          this.showSpeechBubble = false
          this.isSpeaking = false
        }, 4000)
      }, 2000)
    },
    getRandomIndex(max, lastIndex) {
      let randomIndex
      do {
        randomIndex = Math.floor(Math.random() * max)
      } while (randomIndex === lastIndex && max > 1)
      return randomIndex
    },
    onMouseEnter() {
      if (!this.isActive) {
        this.isWaving = true
        this.mouthStyle = 'mouth-happy'
        setTimeout(() => {
          this.isWaving = false
        }, 1000)
      }
    },
    onMouseLeave() {
      if (!this.isActive) {
        this.mouthStyle = 'mouth-happy'
      }
    },
    onMascotClick() {
      this.isActive = true
      this.showStatus = false
      
      const animIndex = this.getRandomIndex(animations.length, this.lastAnimationIndex)
      this.lastAnimationIndex = animIndex
      this.currentAnimation = animations[animIndex]
      
      const mouthIndex = this.getRandomIndex(mouthStyles.length, this.lastMouthIndex)
      this.lastMouthIndex = mouthIndex
      this.mouthStyle = mouthStyles[mouthIndex]
      
      this.isShy = this.mouthStyle === 'mouth-shy'
      
      const speechIndex = this.getRandomIndex(speeches.length, this.lastSpeechIndex)
      this.lastSpeechIndex = speechIndex
      this.currentSpeech = speeches[speechIndex].text
      this.bubbleType = speeches[speechIndex].type
      this.showSpeechBubble = true
      this.isSpeaking = true
      
      const accessoryIndex = this.getRandomIndex(accessories.length, -1)
      this.currentAccessory = accessories[accessoryIndex]
      
      this.animationTimeout = setTimeout(() => {
        this.currentAnimation = ''
        this.isActive = false
        this.isShy = false
        this.mouthStyle = 'mouth-happy'
        this.currentAccessory = null
      }, 1500)
      
      this.speechTimeout = setTimeout(() => {
        this.showSpeechBubble = false
        this.isSpeaking = false
      }, 4000)
    }
  }
}
</script>

<style lang="stylus">
.mascot-container
  position fixed
  bottom 20px
  right 20px
  z-index 9999
  cursor pointer
  display flex
  flex-direction column
  align-items center
  gap 10px
  transition all 0.3s ease
  
  &:hover
    transform scale(1.05)
  &:active
    transform scale(0.95)
.mascot-wrapper
  position relative
  width 120px
  height 140px
  display flex
  flex-direction column
  align-items center
  justify-content flex-end
.mascot-body
  position relative
  width 100px
  height 100px
  background linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)
  border-radius 50% 50% 45% 45%
  border 3px solid #e8a87c
  display flex
  align-items center
  justify-content center
  box-shadow 0 8px 20px rgba(232, 168, 124, 0.4)
  transition all 0.3s ease
  
  &.bounce
    animation bounce 0.6s ease-in-out
  &.spin
    animation spin 0.8s ease-in-out
  &.shake
    animation shake 0.5s ease-in-out
  &.jump
    animation jump 0.6s ease-in-out
  &.wiggle
    animation wiggle 0.5s ease-in-out
  &.flip
    animation flip 0.8s ease-in-out
  &.float
    animation float 1s ease-in-out
  &.twirl
    animation twirl 0.8s ease-in-out
  &.pulse
    animation pulse 0.6s ease-in-out
  &.zoom
    animation zoom 0.5s ease-in-out
.mascot-face
  position relative
  width 70px
  height 50px
  display flex
  flex-direction column
  align-items center
  justify-content space-between
.mascot-eyes
  display flex
  justify-content space-between
  width 50px
.mascot-eye
  width 16px
  height 20px
  background #fff
  border-radius 50%
  border 2px solid #5d4e37
  position relative
  display flex
  align-items center
  justify-content center
  transition all 0.15s ease
  
  &.eye-blink
    height 4px
    .eye-pupil
      opacity 0
.eye-pupil
  width 8px
  height 10px
  background #5d4e37
  border-radius 50%
  transition all 0.15s ease
.mascot-mouth
  font-size 24px
  color #e85a71
  font-weight bold
  display flex
  align-items center
  justify-content center
  height 20px
  transition all 0.3s ease
  
  &.mouth-happy
    color #e85a71
  &.mouth-surprised
    font-size 20px
    color #5d4e37
  &.mouth-love
    color #ff6b9d
    font-size 18px
  &.mouth-wink
    color #e85a71
  &.mouth-laugh
    font-size 26px
    color #e85a71
  &.mouth-cry
    color #5d4e37
    font-size 16px
  &.mouth-shy
    color #ff9eb5
    font-size 14px
.mascot-blush
  position absolute
  width 12px
  height 8px
  background rgba(255, 150, 180, 0.6)
  border-radius 50%
  opacity 0
  transition opacity 0.3s ease
  
  &.left-blush
    left 5px
    top 25px
  &.right-blush
    right 5px
    top 25px
  &.blush-active
    opacity 1
.mascot-ears
  position absolute
  top -15px
  left 0
  right 0
  display flex
  justify-content space-between
  padding 0 15px
.mascot-ear
  width 25px
  height 30px
  background linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)
  border 3px solid #e8a87c
  border-bottom none
  border-radius 50% 50% 0 0
  
  &.left-ear
    transform rotate(-15deg)
  &.right-ear
    transform rotate(15deg)
.mascot-hands
  position absolute
  top 50%
  left -30px
  right -30px
  display flex
  justify-content space-between
  font-size 24px
.mascot-hand
  transition all 0.3s ease
  
  &.hand-wave
    animation wave 0.5s ease-in-out infinite
.mascot-accessory
  position absolute
  top -25px
  left 50%
  transform translateX(-50%)
  font-size 28px
  animation accessory-bounce 0.5s ease-in-out infinite
.mascot-shadow
  width 80px
  height 15px
  background rgba(0, 0, 0, 0.1)
  border-radius 50%
  margin-top -5px
  filter blur(3px)
  transition all 0.3s ease
.mascot-status
  position absolute
  top -30px
  background rgba(255, 255, 255, 0.95)
  padding 4px 10px
  border-radius 15px
  box-shadow 0 2px 10px rgba(0, 0, 0, 0.1)
  border 1px solid #e0e0e0
  animation status-float 2s ease-in-out infinite
.status-text
  font-size 12px
  color #666
  white-space nowrap
.speech-bubble
  position absolute
  top -80px
  left 50%
  transform translateX(-50%)
  background #fff
  padding 12px 16px
  border-radius 18px
  box-shadow 0 4px 20px rgba(0, 0, 0, 0.15)
  max-width 200px
  min-width 100px
  border 2px solid #fcb69f
  
  &.friendly
    border-color #4fc3f7
    background #e3f2fd
  &.hint
    border-color #ffb74d
    background #fff3e0
  &.excited
    border-color #ba68c8
    background #f3e5f5
  &.surprised
    border-color #ff7043
    background #fff3e0
  &.love
    border-color #f48fb1
    background #fce4ec
  &.encouraging
    border-color #81c784
    background #e8f5e9
  &.shy
    border-color #ce93d8
    background #f3e5f5
  &.thinking
    border-color #90a4ae
    background #eceff1
  &.happy
    border-color #ffd54f
    background #fffde7
.speech-text
  margin 0
  font-size 13px
  line-height 1.5
  color #333
  text-align center
.speech-arrow
  position absolute
  bottom -10px
  left 50%
  transform translateX(-50%)
  width 0
  height 0
  border-left 10px solid transparent
  border-right 10px solid transparent
  border-top 12px solid #fff
  &:before
    content ''
    position absolute
    bottom -2px
    left 50%
    transform translateX(-50%)
    width 0
    height 0
    border-left 8px solid transparent
    border-right 8px solid transparent
    border-top 10px solid #fcb69f
.speech-bubble-enter-active,
.speech-bubble-leave-active
  transition all 0.3s ease
.speech-bubble-enter,
.speech-bubble-leave-to
  opacity 0
  transform translateX(-50%) translateY(10px)

@keyframes bounce
  0%, 100%
    transform translateY(0)
  50%
    transform translateY(-20px)
@keyframes spin
  0%
    transform rotate(0deg)
  100%
    transform rotate(360deg)
@keyframes shake
  0%, 100%
    transform translateX(0)
  25%
    transform translateX(-10px)
  75%
    transform translateX(10px)
@keyframes jump
  0%, 100%
    transform translateY(0) scale(1)
  50%
    transform translateY(-25px) scale(1.1)
@keyframes wiggle
  0%, 100%
    transform rotate(0deg)
  25%
    transform rotate(-10deg)
  75%
    transform rotate(10deg)
@keyframes flip
  0%
    transform perspective(400px) rotateY(0deg)
  50%
    transform perspective(400px) rotateY(180deg)
  100%
    transform perspective(400px) rotateY(360deg)
@keyframes float
  0%, 100%
    transform translateY(0)
  25%
    transform translateY(-15px)
  75%
    transform translateY(-15px)
@keyframes twirl
  0%
    transform rotate(0deg) scale(1)
  50%
    transform rotate(180deg) scale(1.2)
  100%
    transform rotate(360deg) scale(1)
@keyframes pulse
  0%, 100%
    transform scale(1)
  50%
    transform scale(1.15)
@keyframes zoom
  0%
    transform scale(1)
  50%
    transform scale(1.3)
  100%
    transform scale(1)
@keyframes wave
  0%, 100%
    transform rotate(0deg)
  50%
    transform rotate(20deg)
@keyframes accessory-bounce
  0%, 100%
    transform translateX(-50%) translateY(0)
  50%
    transform translateX(-50%) translateY(-5px)
@keyframes status-float
  0%, 100%
    transform translateY(0)
  50%
    transform translateY(-5px)
</style>
