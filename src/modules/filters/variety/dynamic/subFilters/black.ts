import {
    BooleanFilter,
    KeywordFilter,
    NumberMinFilter,
    StringFilter,
} from '@src/modules/filters/core/subFilters'

export class DynUploaderFilter extends StringFilter {}

export class DynDurationFilter extends NumberMinFilter {}

export class DynVideoTitleFilter extends KeywordFilter {}

export class DynContentFilter extends KeywordFilter {}

export class DynDynVideoFilter extends BooleanFilter {}

export class DynPlaybackFilter extends BooleanFilter {}

// vi: set shiftwidth=4 tabstop=4 expandtab:
