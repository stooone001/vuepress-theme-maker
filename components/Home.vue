<template>
  <div class="theme-main__inner home">
    <div class="article-list">
      <div 
        class="article-item" 
        v-for="item in $pagination.pages"
        :class="getItemClass(item.path)"
      >
        <div v-if="item.frontmatter.cover" class="article-cover">
          <router-link :to="item.path">
            <img :src="$withBase(item.frontmatter.cover)" alt="cover"/>
            <ThemePalette v-if="$themeConfig.palette"/>
          </router-link>
        </div>
        <div class="article-header-wrapper">
          <h3 class="article-title">
            <router-link :to="item.path">{{item.title}}</router-link>
          </h3>
          <div class="article-hot-badge" v-if="getLikeLevel(item.path) > 0">
            <span class="hot-icon">🔥</span>
            <span class="hot-text">{{getHotText(item.path)}}</span>
          </div>
        </div>
        <div class="article-desc" v-html="item.excerpt"></div>
        <footer class="article-meta">
          <span><i class="icon-calendar"></i>{{formateDate(item.frontmatter.date)}}</span>
          <span class="like-count-meta">
            <i class="icon-heart"></i>{{getLikeCount(item.path)}}
          </span>
        </footer>
      </div>
    </div>
    <Pagination v-if="$pagination.length > 1"/>
  </div>
</template>
<script>
import { Pagination } from '@vuepress/plugin-blog/lib/client/components';
import dayjs from 'dayjs'
import dayjsPluginUTC from 'dayjs/plugin/utc'
import { getLikeCount, getLikeLevel } from '@theme/util/like.js'

dayjs.extend(dayjsPluginUTC)
const DATE_MAP = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export default {
  name: 'Home',
  components: {
    Pagination
  },
  data() {
    return {
      likeCache: {}
    }
  },
  methods: {
    formateDate(val) {
      return dayjs
        .utc(val)
        .format(this.$themeConfig.dateFormat)
    },
    getLikeCount(path) {
      return getLikeCount(path)
    },
    getLikeLevel(path) {
      return getLikeLevel(getLikeCount(path))
    },
    getItemClass(path) {
      const level = this.getLikeLevel(path)
      return `like-level-${level}`
    },
    getHotText(path) {
      const level = this.getLikeLevel(path)
      const texts = ['', '热门', '非常热门', '超级热门', '爆炸热门', '史诗热门']
      return texts[level] || ''
    }
  }
}
</script>
<style lang="stylus">
.article-item
  display: block;
  overflow: hidden;
  margin-bottom: 1.75rem;
  border-radius: 6px;
  background var(--theme-card-background)
  transition all 0.3s ease
  &.like-level-1
    border-left: 3px solid #ff9800
    box-shadow: 0 2px 8px rgba(255, 152, 0, 0.1)
  &.like-level-2
    border-left: 4px solid #ff5722
    box-shadow: 0 3px 12px rgba(255, 87, 34, 0.15)
  &.like-level-3
    border-left: 5px solid #e91e63
    box-shadow: 0 4px 16px rgba(233, 30, 99, 0.2)
    background linear-gradient(135deg, var(--theme-card-background) 0%, #fff0f5 100%)
  &.like-level-4
    border-left: 6px solid #9c27b0
    box-shadow: 0 5px 20px rgba(156, 39, 176, 0.25)
    background linear-gradient(135deg, var(--theme-card-background) 0%, #f3e5f5 100%)
  &.like-level-5
    border-left: 7px solid #673ab7
    box-shadow: 0 6px 24px rgba(103, 58, 183, 0.35)
    background linear-gradient(135deg, var(--theme-card-background) 0%, #ede7f6 50%, #fce4ec 100%)
    animation glowPulse 2s infinite

.article-header-wrapper
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1.5rem 1.5rem 0;

.article-title
  margin 0
  flex: 1;
  a
    display: block;
    transition: color .15s;
    padding: 0;

.article-hot-badge
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
  margin-left: 1rem;
  margin-top: 0.25rem;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  color: #fff;
  animation: hotGlow 1.5s infinite;

.hot-icon
  font-size: 0.9rem;

.hot-text
  white-space: nowrap;

.article-desc
  padding: 0 1.5rem;
  opacity: .8;
  a
    border-bottom: 1px dotted;
    transition: color .15s,border-color .15s,opacity .15s;
.article-meta
  margin: 1em 1.5rem 0;
  padding-bottom: 1.5rem;
  opacity: .63;
  display: flex;
  gap: 1rem;
  [class^="icon-"]
    margin-right 0.4rem
  .like-count-meta
    display: inline-flex;
    align-items: center;
    font-family: var(--theme-font-label);
    .icon-heart:before
      content: "\e90e"
      color: var(--theme-accent-color)

@keyframes hotGlow
  0%, 100%
    box-shadow: 0 0 5px rgba(255, 107, 107, 0.5)
  50%
    box-shadow: 0 0 15px rgba(255, 107, 107, 0.8)

@keyframes glowPulse
  0%, 100%
    box-shadow: 0 6px 24px rgba(103, 58, 183, 0.35)
  50%
    box-shadow: 0 8px 32px rgba(103, 58, 183, 0.5)
</style>