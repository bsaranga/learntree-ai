using NetMQ.Sockets;

namespace lt_application.Interfaces;

public interface IZeroMqSocketService
{
    RequestSocket GetRequestSocket(string address);
    SubscriberSocket GetSubscriberSocket(string address);
}