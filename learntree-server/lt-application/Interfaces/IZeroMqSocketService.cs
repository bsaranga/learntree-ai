using NetMQ.Sockets;

namespace lt_application.Interfaces;

public interface IZeroMqSocketService
{
    RequestSocket GetRequestSocket();
}