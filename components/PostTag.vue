<template>
  <div class="post-tag-container">
    <h3 class="post-tag-title">
      <i class="icon-hash"></i> 相关标签
    </h3>
    <ul class="post-tag">
      <li 
        class="post-tag__item" 
        v-for="item in tags"
        :key="item"
        :style="getTagItemStyle(item)"
      >
        <router-link :to="'/tags/' + item">
          <span class="tag-icon">{{getTagIcon(item)}}</span>
          <span>{{ item }}</span>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script>
import { getTagStyle } from '@theme/util/tagStyles';
export default {
  name: 'PostTag',
  props: {
    tags: {
      type: Array,
      default() {
        return []
      }
    },
  },
  methods: {
    getTagItemStyle(tagName) {
      const style = getTagStyle(tagName)
      return {
        backgroundColor: style.bgColor,
        border: `1px solid ${style.borderColor}`,
        borderRadius: '6px'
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
.post-tag-container
  margin-bottom 1rem
.post-tag-title
  display flex
  align-items center
  gap 0.5rem
  font-size 1rem
  font-weight 600
  margin 0 0 0.8rem 0
  color var(--theme-foreground-color)
  opacity 0.8
  i
    font-size 0.9rem
    color var(--theme-accent-color)
.post-tag
  list-style none
  padding-left 0
  display flex
  flex-wrap wrap
  gap 0.7rem
  &__item 
    line-height: 2.2;
    transition: all 0.2s ease;
    display inline-block
    &:hover
      transform translateY(-2px)
      box-shadow 0 4px 12px rgba(0, 0, 0, 0.1)
    a
      display inline-flex
      align-items center
      gap 0.4rem
      padding 0 1em
      text-decoration none
      &:link, &:visited
        color inherit
      &:hover
        color inherit
.tag-icon
  font-size 0.9rem
</style>