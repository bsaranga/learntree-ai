from pika.channel import Channel
from pika import ConnectionParameters, PlainCredentials
from pika.adapters.asyncio_connection import AsyncioConnection
from asyncio import AbstractEventLoop


class RabbitMQClient:
    def __init__(self, loop: AbstractEventLoop):
        self.loop: AbstractEventLoop = loop
        self.connection: AsyncioConnection = None
        self.channel: Channel = None

    def on_open(self, connection: AsyncioConnection):
        print("Connection opened...")
        self.channel = connection.channel()
    
    def on_close(self, connection: AsyncioConnection, exception):
        print(f"Connection close: {exception}")
        connection.ioloop.stop()
    
    def connect(self):
        print("Connecting to RabbitMQ")
        self.connection = AsyncioConnection(
            ConnectionParameters('localhost', 5672, "/", PlainCredentials('bsaranga', 'complexnumbers')),
            on_open_callback=self.on_open,
            on_close_callback=self.on_close
        )

        self.loop.run_in_executor(None, self.connection.ioloop.start)
    
    def publish_message(self, message: str):
        if self.channel is not None:
            self.channel.basic_publish('', 'my-queue', message)
            print("Message sent...")
        else:
            print("Channel not available")