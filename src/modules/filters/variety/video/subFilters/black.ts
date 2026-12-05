import {
    BooleanFilter,
    KeywordFilter,
    NumberMaxFilter,
    NumberMinFilter,
    StringFilter,
} from '@src/modules/filters/core/subFilters'

export class VideoBvidFilter extends StringFilter {}

export class VideoDimensionFilter extends BooleanFilter {}

export class VideoDurationFilter extends NumberMinFilter {}

export class VideoQualityFilter extends NumberMinFilter {}

export class VideoTitleFilter extends KeywordFilter {}

export class VideoPubdateFilter extends NumberMaxFilter {}

export class VideoUploaderFilter extends StringFilter {}

export class VideoUploaderKeywordFilter extends KeywordFilter {}

export class VideoViewsFilter extends NumberMinFilter {}

export class VideoRelativityFilter extends NumberMinFilter {}

// vi: set shiftwidth=4 tabstop=4 expandtab:
