<template>
  <div class="theme-main__inner post" :class="postClass" :style="postStyle">
    <article
      itemscope
      itemtype="https://schema.org/BlogPosting"
    >
      <header v-if="$frontmatter.cover" :style="headerStyle" class="article__header--hasCover" :class="{'article__header--tagStyle': hasCustomTagStyle}">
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
          <div v-if="$frontmatter.tags && $frontmatter.tags.length > 0" class="post-tags-header">
            <span 
              v-for="tag in $frontmatter.tags" 
              :key="tag" 
              class="post-tag-header"
              :style="getTagStyle(tag)"
            >
              <span class="tag-icon">{{getTagIcon(tag)}}</span>
              {{tag}}
            </span>
          </div>
        </div>
      </header>
      <header v-else :style="headerStyle" class="article__header" :class="{'article__header--tagStyle': hasCustomTagStyle}">
        <div v-if="hasCustomTagStyle" class="tag-indicator" :style="tagIndicatorStyle">
          <span class="tag-icon-large">{{primaryTagStyle.icon}}</span>
          <span class="tag-name-large">{{primaryTagStyle.name}}</span>
        </div>
        <h1 class="post-title" itemprop="name headline">
            {{ $frontmatter.title }}
          </h1>
          <PostMeta
            :cates="$frontmatter.category || $frontmatter.categories"
            :author="$frontmatter.author"
            :date="$frontmatter.date"
            :location="$frontmatter.location"
          />
          <div v-if="$frontmatter.tags && $frontmatter.tags.length > 0" class="post-tags-header">
            <span 
              v-for="tag in $frontmatter.tags" 
              :key="tag" 
              class="post-tag-header"
              :style="getTagStyle(tag)"
            >
              <span class="tag-icon">{{getTagIcon(tag)}}</span>
              {{tag}}
            </span>
          </div>
      </header>
      <div class="article-con">
        <Content class="article-content" :class="{'copy-code-enabled': $themeConfig.copy}" itemprop="articleBody" />
        <div class="article-copyright" :style="copyrightStyle">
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
import { getPrimaryTagStyle, getTagStyle } from '@theme/util/tagStyles';
export default {
  name: 'Post',
  components: {
    PostTag,
    PostMeta,
    Comments,
    PostNav,
    Reward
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
      const baseStyle = {
        'background-image': `url(${this.$withBase(this.$frontmatter.cover)})`, 
        'background-color': this.$frontmatter.coverBgColor
      }
      if (this.hasCustomTagStyle && !this.$frontmatter.cover) {
        return {
          ...baseStyle,
          'background-image': this.primaryTagStyle.articleStyle.headerBg
        }
      }
      return baseStyle
    },
    pageLink() {
      return `${this.$themeConfig.hostname}${this.$page.path}`;
    },
    primaryTagStyle() {
      return getPrimaryTagStyle(this.$frontmatter.tags)
    },
    hasCustomTagStyle() {
      return this.$frontmatter.tags && this.$frontmatter.tags.length > 0 && this.primaryTagStyle.name
    },
    postClass() {
      if (this.hasCustomTagStyle) {
        return `post--${this.primaryTagStyle.name.toLowerCase()}`
      }
      return ''
    },
    postStyle() {
      if (this.hasCustomTagStyle) {
        return {
          border: this.primaryTagStyle.articleStyle.cardBorder,
          borderRadius: this.primaryTagStyle.articleStyle.borderRadius,
          boxShadow: `0 4px 12px ${this.primaryTagStyle.color}20`
        }
      }
      return {}
    },
    tagIndicatorStyle() {
      if (this.hasCustomTagStyle) {
        return {
          background: this.primaryTagStyle.articleStyle.headerBg
        }
      }
      return {}
    },
    copyrightStyle() {
      if (this.hasCustomTagStyle) {
        return {
          borderLeftColor: this.primaryTagStyle.color,
          backgroundColor: this.primaryTagStyle.bgColor
        }
      }
      return {}
    }
  },
  methods: {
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
.article__header--tagStyle
  .post-title
    padding-top 1rem
  .post-meta
    background-color transparent
.tag-indicator
  display flex
  align-items center
  gap 0.8rem
  padding 1rem 2.15rem
  border-radius 0 0 8px 8px
  color #fff
  font-weight 600
  font-size 1.1rem
.tag-icon-large
  font-size 2rem
.tag-name-large
  font-size 1.2rem
  letter-spacing 1px
.post-tags-header
  display flex
  flex-wrap wrap
  gap 0.5rem
  margin-top 0.8rem
  padding 0 2.15rem
.post-tag-header
  display inline-flex
  align-items center
  gap 0.3rem
  padding 0.3rem 0.8rem
  font-size 0.85rem
  line-height 1.5
  border-radius 4px
  transition all 0.2s ease
  &:hover
    transform translateY(-2px)
    box-shadow 0 3px 8px rgba(0, 0, 0, 0.15)
.article__header--hasCover
  .post-tags-header
    padding 0
    margin-top 0.5rem
  .post-tag-header
    background rgba(255, 255, 255, 0.2)
    border 1px solid rgba(255, 255, 255, 0.4)
    color #fff
    backdrop-filter blur(4px)
    &:hover
      background rgba(255, 255, 255, 0.3)
</style>