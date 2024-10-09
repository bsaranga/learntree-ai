namespace lt_api.DTOs
{
    public class WebSearchResultDTO
    {
        public string Title { get; set; }
        public string Url { get; set; }

        public WebSearchResultDTO(string title, string url)
        {
            Title = title;
            Url = url;
        }
    }
}
