import asyncio
import threading

# The runner function that takes a function and passes any params to it
def runner(asyncFunc, *args, **kwargs):
    #loop = asyncio.new_event_loop()
    #asyncio.set_event_loop(loop)
    #loop.run_until_complete(asyncFunc(*args, **kwargs))
    #loop.close()
    asyncio.run(asyncFunc(*args, **kwargs))

def execute_background(asyncFunc, *args, **kwargs):
    """Takes an async function and executes in the background"""
    task_thread = threading.Thread(target=runner, args=[asyncFunc, *args], kwargs=kwargs)
    task_thread.start()