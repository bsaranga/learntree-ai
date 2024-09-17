import pika

credentials = pika.PlainCredentials('bsaranga', 'complexnumbers')
connection = pika.BlockingConnection(pika.ConnectionParameters('localhost', 5672, "/", credentials))

channel = connection.channel()
channel.queue_declare('hello')

channel.basic_publish(exchange='', routing_key='hello', body='Hello world!')
print("[x] Sent Message...")

connection.close()