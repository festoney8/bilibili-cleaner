import {
    BooleanFilter,
    KeywordFilter,
    NumberMinFilter,
    StringFilter,
} from '@src/modules/filters/core/subFilters'

export class CommentUsernameFilter extends StringFilter {}

export class CommentUsernameKeywordFilter extends KeywordFilter {}

export class CommentContentFilter extends KeywordFilter {}

export class CommentAdFilter extends KeywordFilter {}

export class CommentLevelFilter extends NumberMinFilter {}

export class CommentNoFaceFilter extends BooleanFilter {}

export class CommentBotFilter extends StringFilter {}

export class CommentCallBotFilter extends BooleanFilter {}

export class CommentCallUserFilter extends BooleanFilter {}

export class CommentCallUserOnlyFilter extends BooleanFilter {}

export class CommentEmojiOnlyFilter extends BooleanFilter {}

export class CommentChainFilter extends BooleanFilter {}

// vi: set shiftwidth=4 tabstop=4 expandtab:
