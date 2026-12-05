import {
    BooleanFilter,
    KeywordFilter,
    StringFilter,
} from '@src/modules/filters/core/subFilters'

export class VideoUploaderWhiteFilter extends StringFilter {}

export class VideoTitleWhiteFilter extends KeywordFilter {}

export class VideoIsFollowWhiteFilter extends BooleanFilter {}

// vi: set shiftwidth=4 tabstop=4 expandtab:
