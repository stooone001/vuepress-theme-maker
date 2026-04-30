<template>
  <div class="theme-main__inner home">
    <div class="article-list">
      <div 
        class="article-item" 
        v-for="item in $pagination.pages"
        :key="item.path"
        :style="getItemStyle(item.frontmatter.tags)"
        :class="getItemClass(item.frontmatter.tags)"
      >
        <div v-if="item.frontmatter.cover" class="article-cover">
          <router-link :to="item.path">
            <img :src="$withBase(item.frontmatter.cover)" alt="cover"/>
            <ThemePalette v-if="$themeConfig.palette"/>
          </router-link>
        </div>
        <h3 class="article-title" :style="getTitleStyle(item.frontmatter.tags)">
          <router-link :to="item.path">{{item.title}}</router-link>
        </h3>
        <div class="article-desc" v-html="item.excerpt"></div>
        <footer class="article-meta">
          <span><i class="icon-calendar"></i>{{formateDate(item.frontmatter.date)}}</span>
          <div v-if="item.frontmatter.tags && item.frontmatter.tags.length > 0" class="article-tags">
            <span 
              v-for="tag in item.frontmatter.tags" 
              :key="tag" 
              class="article-tag"
              :style="getTagStyle(tag)"
            >
              <span class="tag-icon">{{getTagIcon(tag)}}</span>
              {{tag}}
            </span>
          </div>
        </footer>
      </div>
    </div>
    <Pagination v-if="$pagination.length > 1"/>
  </div>
</template>
<script>
import { Pagination } from '@vuepress/plugin-blog/lib/client/components';
import { getPrimaryTagStyle, getTagStyle } from '@theme/util/tagStyles';
import dayjs from 'dayjs'
import dayjsPluginUTC from 'dayjs/plugin/utc'

dayjs.extend(dayjsPluginUTC)
const DATE_MAP = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export default {
  name: 'Home',
  components: {
    Pagination
  },
  methods: {
    formateDate(val) {
      return dayjs
        .utc(val)
        .format(this.$themeConfig.dateFormat)
    },
    getItemStyle(tags) {
      const style = getPrimaryTagStyle(tags)
      return {
        border: style.articleStyle.cardBorder,
        borderRadius: style.articleStyle.borderRadius,
        boxShadow: `0 2px 8px ${style.color}20`
      }
    },
    getItemClass(tags) {
      const style = getPrimaryTagStyle(tags)
      if (style.name) {
        return `article-item--${style.name.toLowerCase()}`
      }
      return ''
    },
    getTitleStyle(tags) {
      const style = getPrimaryTagStyle(tags)
      return {
        borderLeft: `3px solid ${style.color}`
      }
    },
    getTagStyle(tagName) {
      const style = getTagStyle(tagName)
      return {
        backgroundColor: style.bgColor,
        color: style.color,
        border: `1px solid ${style.borderColor}`,
        borderRadius: '4px'
      }
    },
    getTagIcon(tagName) {
      const style = getTagStyle(tagName)
      return style.icon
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
  [class^="icon-"]
    margin-right 0.4rem
  display flex
  flex-direction column
  align-items flex-start
  gap 0.5rem
.article-tags
  display flex
  flex-wrap wrap
  gap 0.5rem
  margin-top 0.5rem
.article-tag
  display inline-flex
  align-items center
  gap 0.3rem
  padding 0.2rem 0.6rem
  font-size 0.8rem
  line-height 1.5
  transition all 0.2s ease
  &:hover
    transform translateY(-1px)
    box-shadow 0 2px 6px rgba(0, 0, 0, 0.1)
.tag-icon
  font-size 0.9rem
</style>