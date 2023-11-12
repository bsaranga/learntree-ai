using NetMQ;
using NetMQ.Sockets;

namespace Subscriber
{
    public class Program
    {
        public static void Main(string[] args)
        {
            /*
            IHost host = Host.CreateDefaultBuilder(args)
                .ConfigureServices(services =>
                {
                    services.AddHostedService<Worker>();
                })
                .Build();

            host.Run();
            */

            Console.WriteLine($"Process ID: {Environment.ProcessId}");

            using (var subscriber = new SubscriberSocket())
            {
                subscriber.Connect("tcp://localhost:5555");
                subscriber.SubscribeToAnyTopic();
                Console.WriteLine("Subscriber connecting to socket...");

                while (true)
                {
                    string message = subscriber.ReceiveFrameString();
                    Console.WriteLine(message);
                }
            }
        }
    }
}