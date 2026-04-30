<template>
  <div class="theme-main__inner post">
    <article
      itemscope
      itemtype="https://schema.org/BlogPosting"
    >
      <button
        class="pin-btn"
        :class="{'pinned': isPinned}"
        @click="togglePin"
        :title="isPinned ? '取消置顶' : '置顶文章'"
      >
        <span v-if="isPinned">📌 已置顶</span>
        <span v-else>📌 置顶</span>
      </button>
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
      <div class="article-footer">
        <PostTag v-if="$frontmatter.tags" :tags="$frontmatter.tags" />
        <PostNav/>
        <Comments/>
      </div>
    </article>
  </div>
</template>

<script>
import PostTag from '@theme/components/PostTag.vue'
import PostMeta from '@theme/components/PostMeta.vue'
import PostNav from '@theme/components/PostNav.vue'
import Reward from '@theme/components/Reward.vue'
import Comments from '@theme/components/Comments.vue'
import { getArticleProgress, saveReadingProgress, togglePostPin, isPostPinned } from '../util'
export default {
  name: 'Post',
  components: {
    PostTag,
    PostMeta,
    Comments,
    PostNav,
    Reward
  },
  data() {
    return {
      isPinned: false,
      scrollSaveTimer: null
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
    this.initReadingProgress()
    this.checkPinnedStatus()
    this.bindScrollEvents()
  },
  beforeDestroy() {
    this.unbindScrollEvents()
    this.saveCurrentProgress()
  },
  methods: {
    initReadingProgress() {
      if (typeof window === 'undefined') return
      const progress = getArticleProgress(this.$page.path)
      if (progress && progress.scrollTop > 0) {
        setTimeout(() => {
          window.scrollTo(0, progress.scrollTop)
        }, 300)
      }
    },
    checkPinnedStatus() {
      this.isPinned = isPostPinned(this.$page.path)
    },
    togglePin() {
      togglePostPin(this.$page.path)
      this.isPinned = !this.isPinned
    },
    bindScrollEvents() {
      this._handleScroll = () => {
        if (this.scrollSaveTimer) {
          clearTimeout(this.scrollSaveTimer)
        }
        this.scrollSaveTimer = setTimeout(() => {
          this.saveCurrentProgress()
        }, 200)
      }
      window.addEventListener('scroll', this._handleScroll, { passive: true })
    },
    unbindScrollEvents() {
      if (this._handleScroll) {
        window.removeEventListener('scroll', this._handleScroll)
      }
      if (this.scrollSaveTimer) {
        clearTimeout(this.scrollSaveTimer)
      }
    },
    saveCurrentProgress() {
      if (typeof window === 'undefined') return
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0
      const totalHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight
      ) - window.innerHeight
      saveReadingProgress(this.$page.path, scrollTop, totalHeight)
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
  h2, h3, h4, h5, h6
    margin: 2rem 0 1rem;
    font-weight: 700;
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
@media (max-width: $MQMobile)
  .post-title
    margin-top 0
.pin-btn
  position: fixed
  top: 1rem
  left: calc($sidebarWidth + 2rem)
  z-index: 100
  padding: 0.5rem 1rem
  border-radius: 20px
  border: none
  cursor: pointer
  font-size: 0.9rem
  transition: all 0.3s ease
  background: var(--theme-border-color)
  color: var(--theme-foreground-color)
  opacity: 0.7
  &:hover
    opacity: 1
    transform: scale(1.05)
  &.pinned
    background: var(--theme-accent-color)
    color: #fff
    opacity: 0.9
@media (max-width: $MQNarrow)
  .pin-btn
    left: 1rem
    top: auto
    bottom: 6rem
</style>