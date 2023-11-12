using NetMQ.Sockets;
using lt_application.Interfaces;

namespace lt_application.Services;

public class ZeroMqRequestSocketService : IZeroMqSocketService, IDisposable
{
    private readonly object _lock = new object();
    private bool _disposed = false;

    private RequestSocket? _requestSocket;
    private SubscriberSocket? _subscriberSocket;
    
    public RequestSocket GetRequestSocket(string address)
    {
        lock (_lock)
        {
            if (_disposed)
            {
                throw new ObjectDisposedException(nameof(ZeroMqRequestSocketService));
            }

            return _requestSocket ??= new RequestSocket(address);
        }
    }

    public SubscriberSocket GetSubscriberSocket(string address)
    {
        lock (_lock)
        {
            if (_disposed)
            {
                throw new ObjectDisposedException(nameof(ZeroMqRequestSocketService));
            }

            return _subscriberSocket ??= new SubscriberSocket(address);
        }
    }

    public void Dispose()
    {
        lock (_lock)
        {
            if (!_disposed)
            {
                _requestSocket?.Close();
                _requestSocket?.Dispose();
                _disposed = true;
            }
        }
    }
}