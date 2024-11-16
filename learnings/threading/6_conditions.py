#pylint: disable=all
import time
import threading

condition = threading.Condition()
shared_resource = []

def producer(listeners: int):
    global shared_resource
    with condition:
        print('producer mutating shared resource')
        for i in range(listeners):
            shared_resource.append(i)
        
        print(shared_resource)
        condition.notify_all()
    
def consumer():
    global shared_resource
    with condition:
        condition.wait()
        print(f'Consumer data received: {shared_resource.pop()}')

producer_thread = threading.Thread(target=producer, args=(6,))
consumer_threads = [threading.Thread(target=consumer) for i in range(6)]

for ct in consumer_threads:
    ct.start()

producer_thread.start()

producer_thread.join()
for ct in consumer_threads:
    ct.join()