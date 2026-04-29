<template>
  <div 
    class="theme-main__inner post"
    :class="[
      `reading-level-${readingStyleLevel}`,
      { 'reading-timeout': isReadingTimeout }
    ]"
  >
    <article
      itemscope
      itemtype="https://schema.org/BlogPosting"
    >
      <div class="reading-progress-bar" :style="{ width: `${readingProgress}%` }"></div>
      
      <header v-if="$frontmatter.cover" :style="headerStyle" class="article__header--hasCover">
        <div class="article__header-con">
          <PostMeta
            class="post-meta--hasCover"
            :cates="$frontmatter.category || $frontmatter.categories"
            :author="$frontmatter.author"
            :date="$frontmatter.date"
            :location="$frontmatter.location"
          />
          <hr class="article-hr"/>
          <h1 class="post-title" itemprop="name headline">
            {{ $frontmatter.title }}
          </h1>
        </div>
      </header>
      <header v-else :style="headerStyle" class="article__header">
        <h1 class="post-title" itemprop="name headline">
            {{ $frontmatter.title }}
          </h1>
          <PostMeta
            :cates="$frontmatter.category || $frontmatter.categories"
            :author="$frontmatter.author"
            :date="$frontmatter.date"
            :location="$frontmatter.location"
          />
      </header>
      <div class="article-con">
        <Content class="article-content" :class="{'copy-code-enabled': $themeConfig.copy}" itemprop="articleBody" />
        <div class="article-copyright">
          <ul>
            <li class="article-copyright__item">
              <strong class="article-copyright__title">Last-updated<span>:</span></strong>
              <p class="article-copyright__text">{{$page.lastUpdated}}</p>
            </li>
            <li class="article-copyright__item">
              <strong class="article-copyright__title">Copyright<span>:</span></strong>
              <p class="article-copyright__text">自由转载-非商用-禁止演绎-保持署名（<a href="http://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh">CC
                  BY-NC-ND 4.0</a>）</p>
            </li>
            <li class="article-copyright__item">
              <strong class="article-copyright__title">Link<span>:</span></strong>
              <p class="article-copyright__text"><a :href="$withBase(pageLink)"
                  :title="$page.title">{{$withBase(pageLink)}}</a></p>
            </li>
          </ul>
        </div>
        <Reward v-if="isShowReward"/>
      </div>
      
      <div class="article-stats">
        <div class="article-stats__item">
          <span class="icon-time"></span>
          <span class="article-stats__label">预计阅读：</span>
          <span class="article-stats__value">{{ estimatedReadingTime }} 分钟</span>
        </div>
        <div class="article-stats__item">
          <span class="icon-calendar"></span>
          <span class="article-stats__label">当前阅读：</span>
          <span class="article-stats__value">{{ formatTime(currentReadingTime) }}</span>
        </div>
        <div class="article-stats__item">
          <span class="article-stats__label">文章字数：</span>
          <span class="article-stats__value article-stats__value--wordcount">{{ $page.wordCount }} 字</span>
        </div>
        <div class="article-stats__item article-stats__item--settings" @click="openReadingSettings">
          <span class="article-stats__settings-icon">⚙️</span>
          <span class="article-stats__label">阅读设置</span>
        </div>
      </div>
      
      <div class="article-footer">
        <PostTag v-if="$frontmatter.tags" :tags="$frontmatter.tags" />
        <PostNav/>
        <Comments/>
      </div>
    </article>
    
    <transition name="fade">
      <div v-if="showReadingWarning" class="reading-warning-modal">
        <div class="reading-warning-modal__content">
          <div class="reading-warning-modal__icon">⏰</div>
          <h3 class="reading-warning-modal__title">阅读时间提醒</h3>
          <p class="reading-warning-modal__message">
            您已经阅读了 <strong>{{ formatTime(currentReadingTime) }}</strong>，建议休息一下眼睛，活动一下身体。
          </p>
          <div class="reading-warning-modal__actions">
            <button class="reading-warning-modal__btn reading-warning-modal__btn--primary" @click="closeWarning">
              知道了
            </button>
            <button class="reading-warning-modal__btn reading-warning-modal__btn--secondary" @click="resetAndCloseWarning">
              重新计时
            </button>
          </div>
        </div>
      </div>
    </transition>
    
    <ReadingTimeSettings :visible.sync="showReadingSettings" />
  </div>
</template>

<script>
import PostTag from '@theme/components/PostTag.vue'
import PostMeta from '@theme/components/PostMeta.vue'
import PostNav from '@theme/components/PostNav.vue'
import Reward from '@theme/components/Reward.vue'
import Comments from '@theme/components/Comments.vue'
import ReadingTimeSettings from '@theme/components/ReadingTimeSettings.vue'
import readingTime from '@theme/mixins/readingTime.js'

export default {
  name: 'Post',
  mixins: [readingTime],
  components: {
    PostTag,
    PostMeta,
    Comments,
    PostNav,
    Reward,
    ReadingTimeSettings
  },
  data() {
    return {
      showReadingSettings: false
    }
  },
  computed: {
    isShowReward() {
      if (this.$frontmatter.reward === false) {
        return false;
      }
      return this.$themeConfig.reward.enable
    },
    headerStyle() {
      if (!this.$frontmatter.cover) return;
      return {
        'background-image': `url(${this.$withBase(this.$frontmatter.cover)})`, 
        'background-color': this.$frontmatter.coverBgColor
      }
    },
    pageLink() {
      return `${this.$themeConfig.hostname}${this.$page.path}`;
    }
  },
  mounted() {
    if (this.$eventBus) {
      this.$eventBus.$on('EV_TOGGLE_READING_SETTINGS', this._handleToggleReadingSettings)
    }
  },
  beforeDestroy() {
    if (this.$eventBus) {
      this.$eventBus.$off('EV_TOGGLE_READING_SETTINGS', this._handleToggleReadingSettings)
    }
  },
  methods: {
    closeWarning() {
      this.showReadingWarning = false
    },
    resetAndCloseWarning() {
      this.showReadingWarning = false
      this.resetReadingTimer()
    },
    openReadingSettings() {
      this.showReadingSettings = true
    },
    _handleToggleReadingSettings() {
      this.showReadingSettings = !this.showReadingSettings
    }
  }
}
</script>

<style lang="stylus">
.post
  background var(--theme-card-background) 
  border-radius: 6px;
  line-height 1.8
  color var(--theme-foreground-color)
  position relative
  transition all 0.5s ease
  
  h2, h3, h4, h5, h6
    margin: 2rem 0 1rem;
    font-weight: 700;
    transition color 0.3s ease

.reading-progress-bar
  position absolute
  top 0
  left 0
  height 3px
  background var(--theme-accent-color)
  transition width 0.3s ease
  z-index 100

.article-content
  a
    border-bottom: 1px dotted;
    transition: color .15s,border-color .15s,opacity .15s;

.article__header
  .post-title
    padding: 4.3rem 2.15rem 2.15rem;
    margin 0
  .post-meta
    padding: 0px 2.15rem;
    line-height: 3;
    background-color: var(--theme-accent-color-01);

.article__header--hasCover
  border-radius: 6px;
  padding-top: 37%;
  background-position: 50% center;
  background-size: cover;
  color: rgb(255, 255, 255);

.article__header-con
  padding: 2.5rem 2.15rem 1rem;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.75));

.article-copyright
  display: block;
  margin: 2rem 0;
  padding: 1rem 1.5rem;
  background-color: var(--theme-accent-color-005);
  border-left: 3px solid var(--theme-accent-color);
  border-radius: 3px;
  word-break: break-word;
  line-height: 1.8;
  ul
    margin 0
    padding-left 0
  &__item
    display flex
    line-height 2
    align-items flex-start
    span
      margin: 0 .6em 0 .2em;
    p
      line-height 2
      margin 0
  &__title
    height 2em
    white-space nowrap

.article-con
  padding: 0.80625rem 2.15rem 2.15rem;

.article-stats
  display flex
  justify-content center
  gap 2rem
  padding 1.5rem 2.15rem
  margin 0 2.15rem 1rem
  background var(--theme-accent-color-005)
  border-radius 6px
  flex-wrap wrap
  
  &__item
    display flex
    align-items center
    gap 0.5rem
    font-size 0.9rem
    
    .icon-time, .icon-calendar
      color var(--theme-accent-color)
      font-size 1rem
  
  &__label
    opacity 0.7
  
  &__value
    font-weight 600
    color var(--theme-accent-color)
    
    &--wordcount
      background var(--theme-accent-color-01)
      padding 0.2rem 0.6rem
      border-radius 4px
  
  &__item--settings
    cursor pointer
    padding 0.5rem 1rem
    border-radius 4px
    transition background-color 0.2s ease
    
    &:hover
      background var(--theme-accent-color-01)
  
  &__settings-icon
    font-size 1rem

.article-footer
  padding: 0 2.15rem;
  border-color: var(--theme-border-color);
  .vssue
    padding: 10px 0;

.article-hr
  margin: .7rem 0 1rem;
  height: 2px;
  border: 0;
  background: #fff;
  opacity: .5;
  animation: .4s both;
  animation-name: line-scale;

.footnote-ref a
  &:link, &:visited
    color var(--theme-accent-color)!important

abbr
  cursor help

.reading-warning-modal
  position fixed
  top 0
  left 0
  right 0
  bottom 0
  background rgba(0, 0, 0, 0.6)
  display flex
  align-items center
  justify-content center
  z-index 9999
  backdrop-filter blur(4px)
  
  &__content
    background var(--theme-card-background)
    border-radius 12px
    padding 2rem
    max-width 400px
    width 90%
    text-align center
    box-shadow 0 20px 40px rgba(0, 0, 0, 0.3)
    animation modal-in 0.3s ease
  
  &__icon
    font-size 3rem
    margin-bottom 1rem
  
  &__title
    margin 0 0 1rem
    font-size 1.25rem
    color var(--theme-foreground-color)
  
  &__message
    margin 0 0 1.5rem
    line-height 1.6
    opacity 0.8
    
    strong
      color var(--theme-accent-color)
  
  &__actions
    display flex
    gap 1rem
    justify-content center
  
  &__btn
    padding 0.75rem 1.5rem
    border none
    border-radius 6px
    cursor pointer
    font-size 0.95rem
    font-weight 500
    transition all 0.2s ease
    
    &--primary
      background var(--theme-accent-color)
      color #fff
      
      &:hover
        opacity 0.9
    
    &--secondary
      background var(--theme-accent-color-005)
      color var(--theme-foreground-color)
      
      &:hover
        background var(--theme-accent-color-01)

.fade-enter-active, .fade-leave-active
  transition opacity 0.3s ease

.fade-enter, .fade-leave-to
  opacity 0

@keyframes modal-in
  from
    transform translateY(-20px)
    opacity 0
  to
    transform translateY(0)
    opacity 1

.reading-level-0
  background var(--theme-card-background)
  .article-content
    filter none
    h2, h3, h4, h5, h6
      color var(--theme-foreground-color)
    p
      color var(--theme-foreground-color)

.reading-level-1
  background var(--theme-card-background)
  .article-content
    h2, h3, h4, h5, h6
      color #8b7355
    p
      color #666

.reading-level-2
  background #faf8f5
  .article-content
    h2, h3, h4, h5, h6
      color #a0522d
    p
      color #555

.reading-level-3
  background #f5f0e6
  .article-content
    h2, h3, h4, h5, h6
      color #8b4513
    p
      color #444

.reading-level-4
  background #ebe5d5
  .article-content
    h2, h3, h4, h5, h6
      color #654321
    p
      color #333

.reading-timeout
  .reading-progress-bar
    background #ff6b6b
    animation pulse 1s infinite

  .article-stats__value--wordcount
    background #ffebee
    color #c62828

@keyframes pulse
  0%, 100%
    opacity 1
  50%
    opacity 0.5

@media (max-width: $MQMobile)
  .post-title
    margin-top 0
  
  .article-stats
    gap 1rem
    padding 1rem
    
    &__item
      font-size 0.85rem
</style>
