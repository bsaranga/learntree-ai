using lt_application.Interfaces;
using NetMQ.Sockets;

namespace lt_application.Services;

public class ZeroMqRequestSocketService : IZeroMqSocketService, IDisposable
{
    private readonly object _lock = new object();
    private bool _disposed = false;

    private RequestSocket? _requestSocket;
    
    public RequestSocket GetRequestSocket()
    {
        lock (_lock)
        {
            if (_disposed)
            {
                throw new ObjectDisposedException(nameof(ZeroMqRequestSocketService));
            }

            return _requestSocket ??= new RequestSocket(">tcp://localhost:5555");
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