using NetMQ;
using NetMQ.Sockets;

namespace Subscriber
{
    public class Worker : BackgroundService
    {
        private readonly ILogger<Worker> _logger;

        public Worker(ILogger<Worker> logger)
        {
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation($"Process ID: {Environment.ProcessId}");

            using (var subscriber = new SubscriberSocket())
            {
                subscriber.Connect("tcp://localhost:5555");
                subscriber.Subscribe("");
                _logger.LogInformation("Subscriber connecting to socket...");

                while (!stoppingToken.IsCancellationRequested)
                {
                    string message = await Task.Run(() => subscriber.ReceiveFrameString());
                    _logger.LogInformation(message);
                }

                if (stoppingToken.IsCancellationRequested)
                {
                    _logger.LogInformation("Cancellation was requested...");
                    subscriber.Close();
                    subscriber.Dispose();
                }
            }
        }
    }
}