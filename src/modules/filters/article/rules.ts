import { defineRule } from '../core/rules'
import { KeywordMatcher } from '../core/matchers/keyword'
import { StringMatcher } from '../core/matchers/string'
import { Article } from './types'

const rule = defineRule<Article>()

export function createArticleRules() {
    return {
        author: rule('author', new StringMatcher()),
        authorKeyword: rule('author', new KeywordMatcher()),
        title: rule('title', new KeywordMatcher()),
        authorWhite: rule('author', new StringMatcher()),
        titleWhite: rule('title', new KeywordMatcher()),
    }
}

export type ArticleRules = ReturnType<typeof createArticleRules>
