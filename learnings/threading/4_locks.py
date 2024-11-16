#pylint: disable=all
import time
import threading

counter = 0
lock = threading.Lock()

def increment_counter():
    global counter
    for _ in range(100000):
        with lock:    
            curr = counter
            time.sleep(0.00000001) # forces context switch
            counter = curr + 1 # non atomic operation so that GIL can be released

threads = [threading.Thread(target=increment_counter) for i in range(5)]

for thread in threads:
    thread.start()

for thread in threads:
    thread.join()

print(f"Final counter value: {counter}")