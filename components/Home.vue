<template>
  <div class="theme-main__inner home" :class="pageTagStyleClass">
    <div class="article-list">
      <div class="article-item" v-for="item in $pagination.pages" :key="item.path" :class="getArticleItemClass(item)">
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
          <span class="article-tags" v-if="item.frontmatter.tags && item.frontmatter.tags.length">
            <i class="icon-hash"></i>
            <router-link 
              v-for="tag in item.frontmatter.tags" 
              :key="tag" 
              :to="'/tags/' + tag"
              class="article-tag"
            >
              {{ tag }}
            </router-link>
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

dayjs.extend(dayjsPluginUTC)
const DATE_MAP = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export default {
  name: 'Home',
  components: {
    Pagination
  },
  computed: {
    pageTagStyleClass() {
      if (!this.$pagination || !this.$pagination.pages || this.$pagination.pages.length === 0) {
        return 'tag-style--default'
      }
      const firstPost = this.$pagination.pages[0]
      const tags = firstPost.frontmatter.tags
      if (tags && tags.length > 0) {
        return `tag-style--${tags[0]}`
      }
      return 'tag-style--default'
    }
  },
  methods: {
    formateDate(val) {
      return dayjs
        .utc(val)
        .format(this.$themeConfig.dateFormat)
    },
    getArticleItemClass(item) {
      const tags = item.frontmatter.tags
      if (tags && tags.length > 0) {
        return `tag-style--${tags[0]}`
      }
      return 'tag-style--default'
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
  transition: transform .2s ease, box-shadow .2s ease
  &:hover
    transform: translateY(-2px)
    box-shadow: 0 4px 12px rgba(0,0,0,.1)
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
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  [class^="icon-"]
    margin-right 0.4rem
.article-tags
  display: inline-flex;
  align-items: center;
  gap: .5rem;
.article-tag
  display: inline-block;
  padding: 0 .6em;
  border-radius: 3px;
  background-color: var(--theme-accent-color-01);
  font-size: .85rem;
  line-height: 1.6;
  transition: all .15s;
  &:link, &:visited
    color: var(--theme-foreground-color)
  &:hover
    background-color: var(--theme-accent-color)
    color: #fff
</style>