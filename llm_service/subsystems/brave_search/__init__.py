"""Brave Search API wrapper with typed models."""

from .brave_search import BraveSearchClient, RateLimitConfig, RateLimitState
from .models import (
    # Enums
    APIErrorCode,
    Freshness,
    ResultFilter,
    SafeSearch,
    Units,
    # Request models
    WebSearchRequest,
    # Shared models
    Action,
    Contact,
    Distance,
    MetaUrl,
    PostalAddress,
    Profile,
    Rating,
    Thumbnail,
    # Query
    Query,
    QueryLanguage,
    SearchOperators,
    # Discussions
    DiscussionData,
    DiscussionResult,
    Discussions,
    # Videos
    VideoAuthor,
    VideoMetadata,
    VideoResult,
    Videos,
    # News
    News,
    NewsResult,
    # Locations
    LocationPictures,
    LocationProvider,
    LocationResult,
    LocationReviews,
    Locations,
    # FAQ
    FAQ,
    FAQResult,
    # Infobox
    Infobox,
    InfoboxData,
    InfoboxImage,
    InfoboxProfile,
    InfoboxProvider,
    InfoboxResult,
    # Mixed
    Mixed,
    MixedItem,
    # Summarizer
    Summarizer,
    SummarizerResult,
    # Web
    ArticleAuthor,
    ArticleInfo,
    ArticlePublisher,
    BookInfo,
    ButtonResult,
    CreativeWork,
    DeepResults,
    MovieInfo,
    MusicInfo,
    OrganizationInfo,
    ProductInfo,
    QAInfo,
    RecipeInfo,
    ReviewInfo,
    SoftwareInfo,
    Web,
    WebResult,
    # Errors
    APIError,
    APIErrorResponse,
    # Top-level response
    BraveSearchResponse,
)

__all__ = [
    # Client
    "BraveSearchClient",
    "RateLimitConfig",
    "RateLimitState",
    # Enums
    "APIErrorCode",
    "Freshness",
    "ResultFilter",
    "SafeSearch",
    "Units",
    # Request models
    "WebSearchRequest",
    # Shared models
    "Action",
    "Contact",
    "Distance",
    "MetaUrl",
    "PostalAddress",
    "Profile",
    "Rating",
    "Thumbnail",
    # Query
    "Query",
    "QueryLanguage",
    "SearchOperators",
    # Discussions
    "DiscussionData",
    "DiscussionResult",
    "Discussions",
    # Videos
    "VideoAuthor",
    "VideoMetadata",
    "VideoResult",
    "Videos",
    # News
    "News",
    "NewsResult",
    # Locations
    "LocationPictures",
    "LocationProvider",
    "LocationResult",
    "LocationReviews",
    "Locations",
    # FAQ
    "FAQ",
    "FAQResult",
    # Infobox
    "Infobox",
    "InfoboxData",
    "InfoboxImage",
    "InfoboxProfile",
    "InfoboxProvider",
    "InfoboxResult",
    # Mixed
    "Mixed",
    "MixedItem",
    # Summarizer
    "Summarizer",
    "SummarizerResult",
    # Web
    "ArticleAuthor",
    "ArticleInfo",
    "ArticlePublisher",
    "BookInfo",
    "ButtonResult",
    "CreativeWork",
    "DeepResults",
    "MovieInfo",
    "MusicInfo",
    "OrganizationInfo",
    "ProductInfo",
    "QAInfo",
    "RecipeInfo",
    "ReviewInfo",
    "SoftwareInfo",
    "Web",
    "WebResult",
    # Errors
    "APIError",
    "APIErrorResponse",
    # Top-level response
    "BraveSearchResponse",
]
