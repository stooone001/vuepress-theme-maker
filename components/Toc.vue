<template>
  <transition name="collapse-transition">
    <Sticker v-if="shouldShow" class="theme-toc" v-bind="$attrs">
      <div class="toc-header">
        <span class="toc-title">📑 目录</span>
        <span class="toc-close" @click="closeToc">×</span>
      </div>
      <div
        v-for="(item, index) in $page.headers"
        ref="chairTocItem"
        :key="index"
        class="theme-toc-item"
        :class="[
          `theme-toc-h${item.level}`,
          { active: activeIndex === index },
        ]"
        @click.prevent="scrollToHeading(item)"
      >
        <a :href="`#${item.slug}`" :title="item.title">{{ item.title }}</a>
      </div>
    </Sticker>
  </transition>
</template>

<script>
import Sticker from '@theme/components/Sticker.vue'
let initTop
function getAbsoluteTop(dom) {
  return dom && dom.getBoundingClientRect
    ? dom.getBoundingClientRect().top +
        document.body.scrollTop +
        document.documentElement.scrollTop
    : 0
}
const TOC_STATE_KEY = 'vuepress_maker_toc_state'
function getSavedTocState() {
  try {
    const state = localStorage.getItem(TOC_STATE_KEY)
    return state ? JSON.parse(state) : { show: true }
  } catch (e) {
    return { show: true }
  }
}
function saveTocState(show) {
  try {
    localStorage.setItem(TOC_STATE_KEY, JSON.stringify({ show }))
  } catch (e) {
    console.warn('Failed to save toc state:', e)
  }
}
export default {
  components: {
    Sticker,
  },
  data() {
    return {
      activeIndex: 0,
      _isShow: null,
      scrollThrottleTimer: null
    }
  },
  computed: {
    isShow() {
      if (this._isShow === null) {
        const saved = getSavedTocState()
        this._isShow = saved.show
      }
      return this._isShow
    },
    visible() {
      return (
        this.$frontmatter &&
        this.$frontmatter.toc !== false &&
        !!(this.$page && this.$page.headers && this.$page.headers.length)
      )
    },
    shouldShow() {
      return this.visible && this.isShow
    }
  },
  watch: {
    activeIndex() {
      this.scrollTocItemIntoView()
    },
    $route: {
      handler() {
        this.resetState()
        this.checkVisibility()
      },
      immediate: true
    }
  },
  mounted() {
    this.$eventBus.$on('EV_TOGGLE_TOC', () => {
      this.toggleToc()
    })
    const syncVisible = () => {
      this.$emit('visible-change', this.visible)
    }
    syncVisible()
    this.$watch('visible', syncVisible)
    this._onScroll = () => this.throttledScroll()
    this._onHashChange = () => {
      const hash = decodeURIComponent(location.hash.substring(1))
      const index = (this.$page.headers || []).findIndex(h => h.slug === hash)
      if (index >= 0) this.activeIndex = index
      const dom = hash && document.getElementById(hash)
      if (dom) window.scrollTo(0, getAbsoluteTop(dom) - 20)
    }
    window.addEventListener('scroll', this._onScroll, { passive: true })
    setTimeout(() => this.triggerEvt(), 500)
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this._onScroll)
    window.removeEventListener('hashchange', this._onHashChange)
    if (this.scrollThrottleTimer) {
      clearTimeout(this.scrollThrottleTimer)
    }
  },
  methods: {
    resetState() {
      this.activeIndex = 0
    },
    checkVisibility() {
      if (!this.visible) {
        this._isShow = false
      }
    },
    toggleToc() {
      this._isShow = !this._isShow
      saveTocState(this._isShow)
    },
    closeToc() {
      this._isShow = false
      saveTocState(false)
    },
    scrollTocItemIntoView() {
      const items = this.$refs.chairTocItem || []
      const dom = items[this.activeIndex]
      if (!dom) return
      const rect = dom.getBoundingClientRect()
      const wrapperRect = this.$el.getBoundingClientRect()
      const top = rect.top - wrapperRect.top
      if (top < 60) {
        this.$el.scrollTop = this.$el.scrollTop + top - 60
      } else if (top + rect.height > wrapperRect.height - 20) {
        this.$el.scrollTop += top - (wrapperRect.height - rect.height - 20)
      }
    },
    throttledScroll() {
      if (this.scrollThrottleTimer) {
        return
      }
      this.scrollThrottleTimer = setTimeout(() => {
        this.onScroll()
        this.scrollThrottleTimer = null
      }, 50)
    },
    onScroll() {
      if (initTop === undefined) {
        initTop = getAbsoluteTop(this.$el)
      }
      const scrollTop =
        document.body.scrollTop + document.documentElement.scrollTop
      const headings = this.$page.headers || []
      if (!headings.length) return
      let foundIndex = 0
      for (let i = headings.length - 1; i >= 0; i--) {
        const dom = document.getElementById(headings[i].slug)
        if (!dom) continue
        const top = getAbsoluteTop(dom)
        if (top - 100 <= scrollTop) {
          foundIndex = i
          break
        }
      }
      if (this.activeIndex !== foundIndex) {
        this.activeIndex = foundIndex
      }
    },
    scrollToHeading(item) {
      const dom = document.getElementById(item.slug)
      if (dom) {
        const top = getAbsoluteTop(dom) - 80
        window.scrollTo({
          top: Math.max(0, top),
          behavior: 'smooth'
        })
        history.pushState(null, '', `#${item.slug}`)
      }
    },
    triggerEvt() {
      this._onScroll()
      this._onHashChange()
    },
  },
}
</script>
<style lang="stylus">
.collapse-transition-enter-active {
  transition-duration: 378ms;
  transform: translateX(0);
  transition-property transform
}
.collapse-transition-leave-active {
  transition: all 378ms;
}
.collapse-transition-enter, .collapse-transition-leave-to
/* .collapse-transition-leave-active for below version 2.1.8 */ {
  transform translateX(100%)
  opacity: 0;
}
.table-of-contents
  display none !important
.theme-toc
  opacity .95
  text-align left
  box-shadow: -2px 0 8px rgba(0,0,0,.15);
  position fixed
  height 100vh
  max-width 280px
  overflow-y auto
  padding 0
  padding-left 1px
  width 280px
  top 0
  right 0
  box-sizing border-box
  background: var(--theme-card-background);
  z-index 10
  display flex
  flex-direction column
  &::-webkit-scrollbar
    width 6px
  &::-webkit-scrollbar-track
    background transparent
  &::-webkit-scrollbar-thumb
    background var(--theme-border-color)
    border-radius 3px
.toc-header
  display flex
  justify-content space-between
  align-items center
  padding 1rem 1.5rem
  border-bottom 1px solid var(--theme-border-color)
  position sticky
  top 0
  background var(--theme-card-background)
  z-index 1
.toc-title
  font-size 1rem
  font-weight 600
  color var(--theme-foreground-color)
.toc-close
  font-size 1.5rem
  cursor pointer
  color var(--theme-border-color)
  transition color 0.2s
  line-height 1
  &:hover
    color var(--theme-accent-color)
.theme-toc-item
  position relative
  line-height: 1.6;
  border-left 3px solid transparent
  overflow hidden
  transition all 0.2s ease
  &.theme-toc-h3 a
    padding-left 2.5em
  &.theme-toc-h4 a
    padding-left 3.5em
  a
    display block
    padding: 0.6em 1.2em;
    color var(--theme-foreground-color)
    width 100%
    box-sizing border-box
    font-size 14px
    font-weight 400
    text-decoration none
    transition all 0.2s ease
    overflow hidden
    text-overflow ellipsis
    white-space nowrap
    cursor pointer
  &.active
    border-left-color var(--theme-accent-color)
    background var(--theme-accent-color-005)
    a
      color var(--theme-accent-color)
      font-weight 500
  &:hover
    background var(--theme-accent-color-005)
    a
      color var(--theme-accent-color)
  for i in range(3, 6)
    .theme-toc-h{i} a
      padding-left 1rem * (i - 2) + 0.8rem
</style>