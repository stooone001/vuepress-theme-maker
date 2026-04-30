<template>
  <div class="theme-main__inner home">
    <div class="article-list">
      <div class="article-item" :class="{'pinned-item': isPinned(item.path)}" v-for="item in sortedPages" :key="item.path">
        <div class="pinned-badge" v-if="isPinned(item.path)">
          <span>📌 置顶</span>
        </div>
        <div v-if="item.frontmatter.cover" class="article-cover">
          <router-link :to="item.path">
            <img :src="$withBase(item.frontmatter.cover)" alt="cover"/>
            <ThemePalette v-if="$themeConfig.palette"/>
          </router-link>
        </div>
        <h3 class="article-title">
          <router-link :to="item.path">{{item.title}}</router-link>
        </h3>
        <div class="article-desc" v-html="item.excerpt"></div>
        <footer class="article-meta">
          <span><i class="icon-calendar"></i>{{formateDate(item.frontmatter.date)}}</span>
          <span class="reading-progress" v-if="getProgress(item.path) && getProgress(item.path).percentage > 0">
            <i class="icon-bookmark"></i>
            <span class="progress-text">阅读进度: {{getProgress(item.path).percentage}}%</span>
            <div class="progress-bar">
              <div class="progress-fill" :style="{width: getProgress(item.path).percentage + '%'}"></div>
            </div>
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
import { getArticleProgress, sortPostsByPin, isPostPinned } from '../util'

dayjs.extend(dayjsPluginUTC)
const DATE_MAP = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export default {
  name: 'Home',
  components: {
    Pagination
  },
  data() {
    return {
      readingProgress: {}
    }
  },
  computed: {
    sortedPages() {
      return sortPostsByPin(this.$pagination.pages || [])
    }
  },
  mounted() {
    this.refreshProgress()
  },
  activated() {
    this.refreshProgress()
  },
  methods: {
    formateDate(val) {
      return dayjs
        .utc(val)
        .format(this.$themeConfig.dateFormat)
    },
    refreshProgress() {
      this.readingProgress = {}
    },
    getProgress(path) {
      return getArticleProgress(path)
    },
    isPinned(path) {
      return isPostPinned(path)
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
  position: relative
  &.pinned-item
    border: 2px solid var(--theme-accent-color-01)
.article-title
  margin 0
  a
    display: block;
    padding: 1.5rem 1.5rem 0;
    transition: color .15s;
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
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  [class^="icon-"]
    margin-right 0.4rem
.pinned-badge
  position: absolute;
  top: 0;
  right: 0;
  background: var(--theme-accent-color);
  color: #fff;
  padding: 0.3rem 0.8rem;
  border-radius: 0 6px 0 6px;
  font-size: 0.85rem;
  z-index: 1;
.reading-progress
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 150px;
  .progress-text
    font-size: 0.9rem;
    white-space: nowrap;
  .progress-bar
    width: 100px;
    height: 6px;
    background: var(--theme-border-color);
    border-radius: 3px;
    overflow: hidden;
    .progress-fill
      height: 100%;
      background: var(--theme-accent-color);
      border-radius: 3px;
      transition: width 0.3s ease;
@media (max-width: $MQMobile)
  .article-meta
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  .reading-progress
    width: 100%;
    .progress-bar
      flex: 1;
</style>