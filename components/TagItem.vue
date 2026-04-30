<template>
  <div class="theme-main__inner tag-item">
    <div class="tag-header" :style="headerStyle">
      <div class="tag-info">
        <span class="tag-icon-large">{{tagStyle.icon}}</span>
        <div class="tag-text">
          <h1 class="tag__title"># {{$currentTag.key}}</h1>
          <p class="tag-stats">
            共 <span class="stat-number">{{ postList.length }}</span> 篇文章
          </p>
        </div>
      </div>
      <router-link to="/tags/" class="back-to-tags">
        <i class="icon-previous"></i> 返回标签云
      </router-link>
    </div>
    <div class="tag-content">
      <div class="post-list">
        <router-link 
          class="post-list__item" 
          :to="item.path" 
          v-for="item in postList" 
          :key="item.path"
          :style="getItemStyle(item.frontmatter.tags)"
        >
          <div class="post-item-header">
            <span class="post-list__date">
              <i class="icon-calendar"></i> {{item.date}}
            </span>
            <div v-if="item.frontmatter.category" class="post-category">
              <i class="icon-cate"></i> {{item.frontmatter.category}}
            </div>
          </div>
          <span class="post-list__title">{{item.title}}</span>
          <div class="post-item-tags" v-if="item.frontmatter.tags && item.frontmatter.tags.length > 0">
            <span 
              v-for="tag in item.frontmatter.tags" 
              :key="tag" 
              class="post-item-tag"
              :style="getMiniTagStyle(tag)"
            >
              <span class="mini-tag-icon">{{getTagIcon(tag)}}</span>
              {{tag}}
            </span>
          </div>
        </router-link>
      </div>
      <Pagination v-if="$pagination.length > 1"/>
    </div>
  </div>
</template>
<script>
import { Pagination } from '@vuepress/plugin-blog/lib/client/components';
import { getPrimaryTagStyle, getTagStyle } from '@theme/util/tagStyles';
export default {
  name: 'TagItem',
  components: {
    Pagination
  },
  computed: {
    postList() {
      let list = [];
      this.$pagination.pages.map(item => {
        const date = new Date(item.frontmatter.date);
        list.push({
          ...item,
          date: `${date.toLocaleDateString()}`
        })
      });
      list.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
      })
      return list;
    },
    tagStyle() {
      return getTagStyle(this.$currentTag.key);
    },
    headerStyle() {
      return {
        background: this.tagStyle.articleStyle.headerBg,
        borderColor: this.tagStyle.color
      };
    }
  },
  methods: {
    getItemStyle(tags) {
      const style = getPrimaryTagStyle(tags);
      return {
        borderLeft: `3px solid ${style.color}`
      };
    },
    getMiniTagStyle(tagName) {
      const style = getTagStyle(tagName);
      return {
        backgroundColor: style.bgColor,
        borderColor: style.borderColor,
        color: style.color
      };
    },
    getTagIcon(tagName) {
      const style = getTagStyle(tagName);
      return style.icon;
    }
  }
}
</script>
<style lang="stylus">
.tag-item
  background var(--theme-card-background)
  border-radius: 6px;
  padding: 0;
  overflow hidden
.tag-header
  padding 2.15rem
  border-bottom 2px solid
  display flex
  justify-content space-between
  align-items center
  flex-wrap wrap
  gap 1.5rem
  color #fff
.tag-info
  display flex
  align-items center
  gap 1.2rem
.tag-icon-large
  font-size 3.5rem
.tag-text
  display flex
  flex-direction column
  gap 0.3rem
.tag__title
  margin 0
  font-size 1.8rem
  font-weight 600
  text-shadow 0 2px 4px rgba(0, 0, 0, 0.2)
.tag-stats
  margin 0
  font-size 1rem
  opacity 0.9
  display flex
  align-items center
  gap 0.3rem
.stat-number
  font-weight 600
  font-size 1.2rem
.back-to-tags
  display inline-flex
  align-items center
  gap 0.5rem
  color #fff
  text-decoration none
  padding 0.6rem 1.2rem
  background rgba(255, 255, 255, 0.2)
  border-radius 20px
  backdrop-filter blur(4px)
  transition all 0.3s ease
  border 1px solid rgba(255, 255, 255, 0.3)
  &:hover
    background rgba(255, 255, 255, 0.3)
    transform translateY(-2px)
    box-shadow 0 4px 12px rgba(0, 0, 0, 0.15)
  i
    font-size 0.85rem
.tag-content
  padding 2.15rem
.post-list
  display flex
  flex-direction column
  gap 1.2rem
  &__item
    display flex
    flex-direction column
    gap 0.8rem
    padding 1.5rem
    background var(--theme-accent-color-005)
    border-radius 8px
    border-left 3px solid var(--theme-accent-color)
    text-decoration none
    transition all 0.3s ease
    &:hover
      transform translateX(5px)
      box-shadow 0 4px 15px rgba(0, 0, 0, 0.08)
.post-item-header
  display flex
  align-items center
  gap 1rem
  flex-wrap wrap
.post-list__date
  font-size 0.9rem
  opacity 0.7
  display flex
  align-items center
  gap 0.3rem
  i
    font-size 0.8rem
.post-category
  font-size 0.85rem
  padding 0.2rem 0.6rem
  background var(--theme-accent-color-01)
  border-radius 4px
  color var(--theme-accent-color)
  display flex
  align-items center
  gap 0.3rem
  i
    font-size 0.75rem
.post-list__title
  font-size 1.15rem
  font-weight 500
  color var(--theme-foreground-color)
  transition color 0.2s ease
  &:hover
    color var(--theme-accent-color)
.post-item-tags
  display flex
  flex-wrap wrap
  gap 0.5rem
.post-item-tag
  display inline-flex
  align-items center
  gap 0.3rem
  padding 0.25rem 0.6rem
  border-radius 4px
  border 1px solid
  font-size 0.8rem
  transition all 0.2s ease
  &:hover
    transform translateY(-1px)
.mini-tag-icon
  font-size 0.85rem
</style>