using learntree_ai_server.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace learntree_ai_server.Services.CorrelationService
{
    public class HubCorrelation
    {
        private readonly IHubContext<QueryHub> hubContext;
        private readonly Dictionary<Guid, CancellationTokenSource> ProcessCancellationTokenStore;
        
        public HubCorrelation(IHubContext<QueryHub> hubContext)
        {
            this.hubContext = hubContext;
            ProcessCancellationTokenStore = new Dictionary<Guid, CancellationTokenSource>();
        }

        public async Task<CancellationToken> CreateNewCancellationCorrelation(string connectionId) {
            var identifier = Guid.NewGuid();
            var cancellationTokenSource = new CancellationTokenSource();
            
            await hubContext.Clients.Client(connectionId).SendAsync("processCorrelation", identifier);
            ProcessCancellationTokenStore.Add(identifier, cancellationTokenSource);

            return cancellationTokenSource.Token;
        }

        public CancellationTokenSource GetCancellationTokenSource(Guid identifier) {
            return ProcessCancellationTokenStore[identifier];
        }

        public void CancelCorrelatedProcess(Guid identifier) {
            var source = ProcessCancellationTokenStore[identifier];
            source.Cancel();
            source.Dispose();
            ProcessCancellationTokenStore.Remove(identifier);
        }

        public void ShowAllCancellationTokens() {
            ProcessCancellationTokenStore.Keys.ToList().ForEach(l => Console.WriteLine(l));
        }

        public Guid RemoveCorrelation(CancellationToken cancellationToken) {
            var index = ProcessCancellationTokenStore.Values.Where(cs => cs.Token.GetHashCode() == cancellationToken.GetHashCode()).Select((_,i) => i).SingleOrDefault();
            var key = ProcessCancellationTokenStore.ElementAt(index).Key;
            ProcessCancellationTokenStore.Remove(key);
            return key;
        }
    }
}