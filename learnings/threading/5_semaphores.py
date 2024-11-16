#pylint: disable=all

import threading
import random
import time

semaphore = threading.Semaphore(1)

def worker(thread_id):
    with semaphore:
        print(f"thread_{thread_id}")
        for _ in range(25):
            print("|", end="")
            time.sleep(random.random()/5)
        print('\n')

threads = [threading.Thread(target=worker, args=(i,)) for i in range(6)]

for thread in threads:
    thread.start()

for thread in threads:
    thread.join()