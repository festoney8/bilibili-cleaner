import {
    KeywordFilter,
    StringFilter,
} from '@src/modules/filters/core/subFilters'

export class ArticleAuthorFilter extends StringFilter {}

export class ArticleAuthorKeywordFilter extends KeywordFilter {}

export class ArticleTitleKeywordFilter extends KeywordFilter {}

// vi: set shiftwidth=4 tabstop=4 expandtab:
