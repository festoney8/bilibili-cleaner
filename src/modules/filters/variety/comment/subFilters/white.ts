import {
    BooleanFilter,
    NumberMaxFilter,
} from '@src/modules/filters/core/subFilters'

export class CommentIsUpFilter extends BooleanFilter {}

export class CommentIsPinFilter extends BooleanFilter {}

export class CommentIsNoteFilter extends BooleanFilter {}

export class CommentIsLinkFilter extends BooleanFilter {}

export class CommentIsMeFilter extends BooleanFilter {}

export class CommentLikeWhiteFilter extends NumberMaxFilter {}

export class CommentRcountWhiteFilter extends NumberMaxFilter {}

// vi: set shiftwidth=4 tabstop=4 expandtab:
