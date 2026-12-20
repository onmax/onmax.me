import { defineSitemap } from 'vite-hub/seo'
import posts from '#posts'

export default defineSitemap(posts.map(post => ({ loc: post.path })))
