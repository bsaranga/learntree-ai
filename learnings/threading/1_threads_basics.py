# pylint: disable=all
import threading
import time

def print_numbers():
    for i in range(10):
        print(f"Number: {i}")
        time.sleep(1)

thread = threading.Thread(name="Thread1", target=print_numbers)

thread.start()

print(f"{thread.name} is running...")
