import pika

credentials = pika.PlainCredentials('bsaranga', 'complexnumbers')
connection = pika.BlockingConnection(pika.ConnectionParameters('localhost', 5672, "/", credentials))

channel = connection.channel()
channel.queue_declare('hello')

def callback(ch, method, properties, body):
    print(f"[x] Received: {body}")

channel.basic_consume(queue="hello", auto_ack=True, on_message_callback=callback)

print("Waiting for messages...")
channel.start_consuming()