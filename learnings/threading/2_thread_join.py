# pylint: disable=all
import threading
import time

def print_numbers(name: str, end: int = 10):
    for i in range(end):
        print(f"{name}: {i}")
        time.sleep(1)

thread = threading.Thread(name="Thread1", target=print_numbers, args=["Thread1", 5])
thread2 = threading.Thread(name="Thread2", target=print_numbers, args=["Thread2", 10])

thread.start()
thread2.start()

# The join() method is used to wait for the thread to finish its execution.
thread.join()
thread2.join()

print("All threads have finished their execution")