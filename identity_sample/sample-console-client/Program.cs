using System.ComponentModel.DataAnnotations;
using System.Net;

namespace sample_console_client
{
    internal class Program
    {
        static async Task Main(string[] args)
        {
            Console.WriteLine("Waiting...");

            var operations = new Operations();

            while (true)
            {
                string? line = Console.ReadLine();

                 if (line!.ToLowerInvariant().Equals("exit")) break;
                 else switch (line?.ToLowerInvariant())
                 {
                    case "disco":
                        await operations.GetDiscoveryDocument();
                        break;
                    case "token":
                        await operations.GetToken();
                        break;
                    case "call":
                        await operations.CallApiWithAccessToken();
                        break;
                 }
            }
        }
    }
}