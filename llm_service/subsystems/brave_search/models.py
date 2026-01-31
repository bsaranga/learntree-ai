"""Pydantic models for Brave Search API requests and responses.

Based on the official Brave Search API JSON schema.
"""

from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


# =============================================================================
# Enums
# =============================================================================


class SafeSearch(str, Enum):
    """Safe search filtering level."""

    OFF = "off"
    MODERATE = "moderate"
    STRICT = "strict"


class Freshness(str, Enum):
    """Result freshness filter."""

    PAST_DAY = "pd"
    PAST_WEEK = "pw"
    PAST_MONTH = "pm"
    PAST_YEAR = "py"


class ResultFilter(str, Enum):
    """Result type filter."""

    DISCUSSIONS = "discussions"
    FAQ = "faq"
    INFOBOX = "infobox"
    NEWS = "news"
    QUERY = "query"
    SUMMARIZER = "summarizer"
    VIDEOS = "videos"
    WEB = "web"
    LOCATIONS = "locations"


class Units(str, Enum):
    """Measurement unit system."""

    METRIC = "metric"
    IMPERIAL = "imperial"


class APIErrorCode(str, Enum):
    """API error codes."""

    INTERNAL = "INTERNAL"
    QUOTA_LIMITED = "QUOTA_LIMITED"
    RATE_LIMITED = "RATE_LIMITED"
    SUBSCRIPTION_TOKEN_INVALID = "SUBSCRIPTION_TOKEN_INVALID"
    SUBSCRIPTION_NOT_FOUND = "SUBSCRIPTION_NOT_FOUND"
    RESOURCE_NOT_ALLOWED = "RESOURCE_NOT_ALLOWED"
    OPTION_NOT_IN_PLAN = "OPTION_NOT_IN_PLAN"
    USAGE_LIMIT_EXCEEDED = "USAGE_LIMIT_EXCEEDED"
    INVALID_URL = "INVALID_URL"


# =============================================================================
# Request Models
# =============================================================================


class WebSearchRequest(BaseModel):
    """Request parameters for the web search endpoint.

    See: https://api-dashboard.search.brave.com/api-reference/web/search/get
    """

    q: str = Field(..., min_length=1, max_length=400, description="Search query (max 400 chars, 50 words)")
    country: str = Field(default="US", description="2-char country code for search results")
    search_lang: str = Field(default="en", description="Language code for search results")
    ui_lang: str = Field(default="en-US", description="UI language/locale")
    count: int = Field(default=20, ge=1, le=20, description="Number of results (1-20)")
    offset: int = Field(default=0, ge=0, le=9, description="Zero-based page offset (0-9)")
    safesearch: SafeSearch = Field(default=SafeSearch.MODERATE, description="Content filtering level")
    freshness: Freshness | str | None = Field(default=None, description="Result freshness filter or date range")
    text_decorations: bool = Field(default=True, description="Include highlight markers in text")
    spellcheck: bool = Field(default=True, description="Enable spell checking")
    result_filter: list[ResultFilter] | None = Field(default=None, description="Filter result types")
    units: Units | None = Field(default=None, description="Measurement unit system")
    extra_snippets: bool | None = Field(default=None, description="Return up to 5 alternative snippets")
    summary: bool | None = Field(default=None, description="Enable summary generation (requires key)")

    def to_params(self) -> dict[str, Any]:
        """Convert to query parameters dict for the API request."""
        params: dict[str, Any] = {"q": self.q}

        if self.country != "US":
            params["country"] = self.country
        if self.search_lang != "en":
            params["search_lang"] = self.search_lang
        if self.ui_lang != "en-US":
            params["ui_lang"] = self.ui_lang
        if self.count != 20:
            params["count"] = self.count
        if self.offset != 0:
            params["offset"] = self.offset
        if self.safesearch != SafeSearch.MODERATE:
            params["safesearch"] = self.safesearch.value
        if self.freshness:
            params["freshness"] = self.freshness.value if isinstance(self.freshness, Freshness) else self.freshness
        if not self.text_decorations:
            params["text_decorations"] = False
        if not self.spellcheck:
            params["spellcheck"] = False
        if self.result_filter:
            params["result_filter"] = ",".join(f.value for f in self.result_filter)
        if self.units:
            params["units"] = self.units.value
        if self.extra_snippets is not None:
            params["extra_snippets"] = self.extra_snippets
        if self.summary is not None:
            params["summary"] = self.summary

        return params


# =============================================================================
# Shared Response Models
# =============================================================================


class MetaUrl(BaseModel):
    """URL metadata for a search result."""

    scheme: str
    netloc: str
    hostname: str
    favicon: str
    path: str


class Thumbnail(BaseModel):
    """Thumbnail image information."""

    src: str
    original: str | None = None
    alt: str | None = None
    height: int | None = None
    width: int | None = None
    bg_color: str | None = None
    logo: bool = False
    duplicated: bool = False
    theme: str | None = None


class Profile(BaseModel):
    """Profile/source information."""

    name: str
    url: str
    long_name: str | None = None
    img: str | None = None


class Rating(BaseModel):
    """Rating information."""

    ratingValue: float | None = None
    bestRating: float | None = None
    reviewCount: int | None = None
    is_tripadvisor: bool = False


class Distance(BaseModel):
    """Distance measurement."""

    value: float
    units: str


class Action(BaseModel):
    """Action link."""

    type: str
    url: str


class Contact(BaseModel):
    """Contact information."""

    email: str | None = None
    telephone: str | None = None


class PostalAddress(BaseModel):
    """Postal address information."""

    type: str | None = None
    streetAddress: str | None = None
    addressLocality: str | None = None
    addressRegion: str | None = None
    postalCode: str | None = None
    country: str | None = None
    displayAddress: str | None = None


# =============================================================================
# Query Response Model
# =============================================================================


class SearchOperators(BaseModel):
    """Search operator information."""

    applied: bool = False
    cleaned_query: str | None = None
    sites: list[str] = Field(default_factory=list)


class QueryLanguage(BaseModel):
    """Query language information."""

    main: str | None = None


class Query(BaseModel):
    """Query metadata from the search response."""

    original: str
    show_strict_warning: bool | None = None
    altered: str | None = None
    cleaned: str | None = None
    safesearch: bool | None = None
    is_navigational: bool | None = None
    is_geolocal: bool | None = None
    local_decision: str | None = None
    local_locations_idx: int | None = None
    is_trending: bool | None = None
    is_news_breaking: bool | None = None
    ask_for_location: bool | None = None
    language: QueryLanguage | None = None
    spellcheck_off: bool | None = None
    country: str | None = None
    bad_results: bool | None = None
    should_fallback: bool | None = None
    lat: str | None = None
    long: str | None = None
    postal_code: str | None = None
    city: str | None = None
    state: str | None = None
    header_country: str | None = None
    more_results_available: bool | None = None
    custom_location_label: str | None = None
    reddit_cluster: str | None = None
    summary_key: str | None = None
    search_operators: SearchOperators | None = None


# =============================================================================
# Discussion Results
# =============================================================================


class DiscussionData(BaseModel):
    """Forum-specific data for discussion results."""

    forum_name: str
    num_answers: int = 0
    score: str = "0"
    title: str
    question: str | None = None
    top_comment: str | None = None


class DiscussionResult(BaseModel):
    """A single discussion result (e.g., Reddit post)."""

    title: str
    url: str
    is_source_local: bool = False
    is_source_both: bool = False
    description: str = ""
    page_age: str | None = None
    page_fetched: str | None = None
    fetched_content_timestamp: int | None = None
    profile: Profile | None = None
    language: str | None = None
    family_friendly: bool = True
    type: str = "discussion"
    subtype: str = "generic"
    is_live: bool = False
    meta_url: MetaUrl | None = None
    thumbnail: Thumbnail | None = None
    age: str | None = None
    extra_snippets: list[str] = Field(default_factory=list)
    data: DiscussionData | None = None


class Discussions(BaseModel):
    """Container for discussion results."""

    type: str = "search"
    results: list[DiscussionResult] = Field(default_factory=list)
    mutated_by_goggles: bool = False


# =============================================================================
# Video Results
# =============================================================================


class VideoAuthor(BaseModel):
    """Video author/channel information."""

    name: str
    url: str | None = None
    long_name: str | None = None
    img: str | None = None


class VideoMetadata(BaseModel):
    """Metadata about a video."""

    duration: str | None = None
    views: int | None = None
    creator: str | None = None
    publisher: str | None = None
    requires_subscription: bool | None = None
    tags: list[str] = Field(default_factory=list)
    author: VideoAuthor | None = None
    thumbnail: Thumbnail | None = None


class VideoResult(BaseModel):
    """A single video search result."""

    type: str = "video_result"
    url: str
    title: str
    description: str | None = None
    age: str | None = None
    page_age: str | None = None
    page_fetched: str | None = None
    fetched_content_timestamp: int | None = None
    video: VideoMetadata | None = None
    meta_url: MetaUrl | None = None
    thumbnail: Thumbnail | None = None


class Videos(BaseModel):
    """Container for video search results."""

    type: str = "videos"
    results: list[VideoResult] = Field(default_factory=list)
    mutated_by_goggles: bool = False


# =============================================================================
# News Results
# =============================================================================


class NewsResult(BaseModel):
    """A single news search result."""

    title: str
    url: str
    is_source_local: bool = False
    is_source_both: bool = False
    description: str = ""
    page_age: str | None = None
    page_fetched: str | None = None
    fetched_content_timestamp: int | None = None
    profile: Profile | None = None
    language: str | None = None
    family_friendly: bool = True
    type: str = "news_result"
    meta_url: MetaUrl | None = None
    source: str | None = None
    breaking: bool = False
    is_live: bool = False
    thumbnail: Thumbnail | None = None
    age: str | None = None
    extra_snippets: list[str] = Field(default_factory=list)


class News(BaseModel):
    """Container for news search results."""

    type: str = "news"
    results: list[NewsResult] = Field(default_factory=list)
    mutated_by_goggles: bool = False


# =============================================================================
# Location Results
# =============================================================================


class LocationPictures(BaseModel):
    """Location pictures information."""

    viewMoreUrl: str | None = None
    results: list[Thumbnail] = Field(default_factory=list)


class LocationReviews(BaseModel):
    """Location reviews information."""

    viewMoreUrl: str | None = None
    reviews_in_foreign_language: bool = False
    results: list[Any] = Field(default_factory=list)


class LocationResult(BaseModel):
    """A single location/POI result."""

    id: str
    title: str
    url: str
    description: str = ""
    coordinates: list[float] = Field(default_factory=list)
    is_source_local: bool = False
    is_source_both: bool = False
    page_age: str | None = None
    page_fetched: str | None = None
    fetched_content_timestamp: int | None = None
    profile: Profile | None = None
    language: str | None = None
    family_friendly: bool = True
    type: str = "location_result"
    provider_url: str | None = None
    timezone: str | None = None
    timezone_offset: int | None = None
    icon_category: str | None = None
    price_range: str | None = None
    zoom_level: int | None = None
    thumbnail: Thumbnail | None = None
    postal_address: PostalAddress | None = None
    contact: Contact | None = None
    rating: Rating | None = None
    distance: Distance | None = None
    action: Action | None = None
    pictures: LocationPictures | None = None
    reviews: LocationReviews | None = None


class LocationProvider(BaseModel):
    """Location data provider."""

    name: str | None = None
    url: str | None = None


class Locations(BaseModel):
    """Container for location search results."""

    type: str = "locations"
    results: list[LocationResult] = Field(default_factory=list)
    provider: LocationProvider | None = None


# =============================================================================
# FAQ Results
# =============================================================================


class FAQResult(BaseModel):
    """A single FAQ result."""

    title: str
    url: str
    question: str
    answer: str
    meta_url: MetaUrl | None = None


class FAQ(BaseModel):
    """Container for FAQ results."""

    type: str = "faq"
    results: list[FAQResult] = Field(default_factory=list)


# =============================================================================
# Infobox Results
# =============================================================================


class InfoboxProfile(BaseModel):
    """A profile link in an infobox (e.g., Wikipedia, Reddit)."""

    name: str
    url: str
    long_name: str | None = None
    img: str | None = None


class InfoboxProvider(BaseModel):
    """A data provider for an infobox."""

    type: str
    name: str
    url: str | None = None
    img: str | None = None


class InfoboxImage(BaseModel):
    """An image in an infobox."""

    src: str
    original: str | None = None
    alt: str | None = None
    logo: bool = False


class InfoboxData(BaseModel):
    """Data for QA-style infobox."""

    question: str | None = None
    answer: str | Any | None = None


class InfoboxResult(BaseModel):
    """A single infobox/knowledge panel result."""

    title: str
    url: str
    is_source_local: bool = False
    is_source_both: bool = False
    description: str = ""
    page_age: str | None = None
    page_fetched: str | None = None
    fetched_content_timestamp: int | None = None
    profile: Profile | None = None
    language: str | None = None
    family_friendly: bool = True
    type: str = "infobox"
    position: int = 0
    label: str | None = None
    category: str | None = None
    long_desc: str | None = None
    thumbnail: Thumbnail | None = None
    attributes: list[Any] = Field(default_factory=list)
    profiles: list[InfoboxProfile] = Field(default_factory=list)
    ratings: list[Rating] = Field(default_factory=list)
    providers: list[InfoboxProvider] = Field(default_factory=list)
    images: list[InfoboxImage] = Field(default_factory=list)
    subtype: str = "generic"
    found_in_urls: list[str] = Field(default_factory=list)
    coordinates: list[float] = Field(default_factory=list)
    is_location: bool = False
    distance: Distance | None = None
    meta_url: MetaUrl | None = None
    data: InfoboxData | None = None
    location: LocationResult | None = None


class Infobox(BaseModel):
    """Container for infobox/knowledge panel results."""

    type: Literal["graph", "rich", "qanda"] = "graph"
    results: list[InfoboxResult] = Field(default_factory=list)


# =============================================================================
# Mixed Results
# =============================================================================


class MixedItem(BaseModel):
    """An item in the mixed results ordering."""

    type: str
    index: int | None = None
    all: bool = False


class Mixed(BaseModel):
    """Mixed results ordering information."""

    type: str = "mixed"
    main: list[MixedItem] = Field(default_factory=list)
    top: list[MixedItem] = Field(default_factory=list)
    side: list[MixedItem] = Field(default_factory=list)


# =============================================================================
# Summarizer Results
# =============================================================================


class SummarizerResult(BaseModel):
    """Summarizer result."""

    type: str = "summarizer"
    key: str | None = None
    title: str | None = None
    summary: str | None = None


class Summarizer(BaseModel):
    """Container for summarizer results."""

    type: str = "summarizer"
    results: list[SummarizerResult] = Field(default_factory=list)


# =============================================================================
# Web Results
# =============================================================================


class ButtonResult(BaseModel):
    """A deep link button (e.g., Wikipedia section links)."""

    type: str = "button_result"
    title: str
    url: str


class DeepResults(BaseModel):
    """Deep links/additional content for a web result."""

    buttons: list[ButtonResult] = Field(default_factory=list)
    news: list[NewsResult] = Field(default_factory=list)


class ArticleAuthor(BaseModel):
    """Author information for an article."""

    type: str = "person"
    name: str
    url: str | None = None
    thumbnail: Thumbnail | None = None


class ArticlePublisher(BaseModel):
    """Publisher information for an article."""

    type: str = "organization"
    name: str
    url: str | None = None
    thumbnail: Thumbnail | None = None


class ArticleInfo(BaseModel):
    """Article metadata."""

    author: list[ArticleAuthor] = Field(default_factory=list)
    date: str | None = None
    publisher: ArticlePublisher | None = None
    isAccessibleForFree: bool | None = None


class BookInfo(BaseModel):
    """Book metadata."""

    title: str | None = None
    date: str | None = None
    pages: int | None = None


class CreativeWork(BaseModel):
    """Creative work metadata."""

    name: str | None = None


class MovieInfo(BaseModel):
    """Movie metadata."""

    name: str | None = None
    description: str | None = None
    duration: str | None = None
    url: str | None = None


class MusicInfo(BaseModel):
    """Music metadata."""

    name: str | None = None
    url: str | None = None


class OrganizationInfo(BaseModel):
    """Organization information."""

    type: str = "organization"
    name: str | None = None
    contact_points: list[Contact] = Field(default_factory=list)


class ProductInfo(BaseModel):
    """Product metadata."""

    name: str | None = None
    price: str | None = None
    currency: str | None = None
    url: str | None = None


class QAInfo(BaseModel):
    """Q&A metadata."""

    question: str | None = None
    answer: str | None = None


class RecipeInfo(BaseModel):
    """Recipe metadata."""

    name: str | None = None
    time: str | None = None


class ReviewInfo(BaseModel):
    """Review metadata."""

    type: str | None = None
    name: str | None = None
    url: str | None = None


class SoftwareInfo(BaseModel):
    """Software metadata."""

    name: str | None = None
    version: str | None = None
    url: str | None = None


class WebResult(BaseModel):
    """A single web search result."""

    title: str
    url: str
    is_source_local: bool = False
    is_source_both: bool = False
    description: str = ""
    page_age: str | None = None
    page_fetched: str | None = None
    fetched_content_timestamp: int | None = None
    profile: Profile | None = None
    language: str | None = None
    family_friendly: bool = True
    type: str = "search_result"
    subtype: str = "generic"
    is_live: bool = False
    meta_url: MetaUrl | None = None
    thumbnail: Thumbnail | None = None
    age: str | None = None
    extra_snippets: list[str] = Field(default_factory=list)
    deep_results: DeepResults | None = None
    cluster_type: str | None = None
    content_type: str | None = None
    # Rich content types
    article: ArticleInfo | None = None
    book: BookInfo | None = None
    creative_work: CreativeWork | None = None
    location: LocationResult | None = None
    movie: MovieInfo | None = None
    music: MusicInfo | None = None
    organization: OrganizationInfo | None = None
    product: ProductInfo | None = None
    qa: QAInfo | None = None
    rating: Rating | None = None
    recipe: RecipeInfo | None = None
    review: ReviewInfo | None = None
    software: SoftwareInfo | None = None
    video: VideoMetadata | None = None


class Web(BaseModel):
    """Container for web search results."""

    type: str = "search"
    results: list[WebResult] = Field(default_factory=list)
    family_friendly: bool = True


# =============================================================================
# Error Response Models
# =============================================================================


class APIError(BaseModel):
    """API error details."""

    id: str
    status: int
    code: APIErrorCode
    detail: str | None = None
    meta: dict[str, Any] | None = None


class APIErrorResponse(BaseModel):
    """API error response."""

    type: str = "ErrorResponse"
    error: APIError
    time: int = 0


# =============================================================================
# Top-Level Response
# =============================================================================


class BraveSearchResponse(BaseModel):
    """Complete response from the Brave Search API web search endpoint."""

    type: str = "search"
    query: Query
    discussions: Discussions | None = None
    faq: FAQ | None = None
    infobox: Infobox | None = None
    locations: Locations | None = None
    mixed: Mixed | None = None
    news: News | None = None
    videos: Videos | None = None
    web: Web | None = None
    summarizer: Summarizer | None = None
