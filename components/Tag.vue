<template>
  <div class="theme-main__inner theme-tag">
    <div class="theme-tag__header">
      <h2 class="theme-tag__title">
        <i class="icon-hash"></i> 标签云
        <span class="tag-count">共 {{$tag.list.length}} 个标签</span>
      </h2>
      <p class="theme-tag__desc">点击标签查看相关文章</p>
    </div>
    <div class="theme-tag__cloud">
      <router-link 
        class="theme-tag__cloud-item" 
        v-for="tag in sortedTags" 
        :key="tag.name" 
        :to="tag.path"
        :style="getTagStyle(tag.name)"
        :class="{'tag-popular': tag.pages.length > 2}"
      >
        <span class="tag-icon">{{getTagIcon(tag.name)}}</span>
        <span class="tag-name">{{ tag.name }}</span>
        <span class="tag-post-count">{{ tag.pages.length }} 篇</span>
      </router-link>
    </div>
    <div class="theme-tag__stats" v-if="popularTags.length > 0">
      <h3 class="stats-title">
        <i class="icon-toc"></i> 热门标签
      </h3>
      <div class="popular-tags">
        <router-link 
          class="popular-tag" 
          v-for="tag in popularTags" 
          :key="tag.name" 
          :to="tag.path"
          :style="getPopularTagStyle(tag.name)"
        >
          <span class="popular-tag-icon">{{getTagIcon(tag.name)}}</span>
          <span class="popular-tag-name">{{ tag.name }}</span>
          <span class="popular-tag-badge">{{ tag.pages.length }}</span>
        </router-link>
      </div>
    </div>
  </div>
</template>
<script>
import { getTagStyle } from '@theme/util/tagStyles';
export default {
  name: 'Tag',
  computed: {
    sortedTags() {
      return [...this.$tag.list].sort((a, b) => {
        return b.pages.length - a.pages.length;
      });
    },
    popularTags() {
      return this.sortedTags.filter(tag => tag.pages.length > 1).slice(0, 5);
    }
  },
  methods: {
    getTagStyle(tagName) {
      const style = getTagStyle(tagName);
      return {
        backgroundColor: style.bgColor,
        borderColor: style.borderColor,
        color: style.color
      };
    },
    getPopularTagStyle(tagName) {
      const style = getTagStyle(tagName);
      return {
        backgroundColor: style.color,
        borderColor: style.color,
        color: '#fff'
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
.theme-tag
  background var(--theme-card-background)
  border-radius: 6px;
  padding: 2.15rem;
  &__header
    margin-bottom 2rem
    text-align center
  &__title
    margin 0 0 0.5rem 0
    font-size: 1.78571rem;
    font-weight 600
    display flex
    align-items center
    justify-content center
    gap 0.5rem
    i
      font-size 1.2rem
      color var(--theme-accent-color)
  &__desc
    margin 0
    color #666
    font-size 0.95rem
.tag-count
  font-size 1rem
  font-weight normal
  color #888
  margin-left 0.5rem
  &:before
    content '('
  &:after
    content ')'
.theme-tag__cloud
  display flex
  flex-wrap wrap
  gap 0.8rem
  justify-content center
  margin-bottom 2.5rem
  &-item
    display inline-flex
    align-items center
    gap 0.4rem
    padding 0.6rem 1.2rem
    border-radius 8px
    border 1px solid
    text-decoration none
    transition all 0.3s ease
    font-size 0.95rem
    &:hover
      transform translateY(-2px)
      box-shadow 0 4px 15px rgba(0, 0, 0, 0.1)
    &.tag-popular
      font-weight 500
      padding 0.7rem 1.4rem
      font-size 1rem
.tag-icon
  font-size 1.1rem
.tag-name
  font-weight 500
.tag-post-count
  font-size 0.8rem
  opacity 0.7
  margin-left 0.3rem
  &:before
    content '['
  &:after
    content ']'
.theme-tag__stats
  border-top 1px dashed var(--theme-border-color)
  padding-top 2rem
.stats-title
  margin 0 0 1.2rem 0
  font-size 1.2rem
  font-weight 600
  display flex
  align-items center
  gap 0.5rem
  i
    font-size 1rem
    color var(--theme-accent-color)
.popular-tags
  display flex
  flex-wrap wrap
  gap 0.8rem
.popular-tag
  display inline-flex
  align-items center
  gap 0.5rem
  padding 0.5rem 1rem
  border-radius 20px
  border 1px solid
  text-decoration none
  transition all 0.3s ease
  &:hover
    transform scale(1.05)
    box-shadow 0 4px 12px rgba(0, 0, 0, 0.15)
.popular-tag-icon
  font-size 1rem
.popular-tag-name
  font-weight 500
  font-size 0.95rem
.popular-tag-badge
  background rgba(255, 255, 255, 0.3)
  border-radius 10px
  padding 0.1rem 0.5rem
  font-size 0.75rem
  font-weight 600
</style>