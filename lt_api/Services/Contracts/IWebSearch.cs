using lt_api.DTOs;

namespace lt_api.Services.Contracts
{
    public interface IWebSearch
    {
        public Task<List<WebSearchResultDTO>> Search(string query);
    }
}
