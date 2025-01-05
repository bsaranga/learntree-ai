"""Simple client based on the echo server that listens on port 65432 and sends back the data it receives."""
import socket

HOST = '127.0.0.1'
PORT = 65432

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.connect((HOST, PORT))
    s.sendall(b'Hello, world')
    data = s.recv

print(f"Received: {data!r}")
