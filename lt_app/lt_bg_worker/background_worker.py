"""
This file is used to run the worker in the background.
The worker is responsible for running the tasks in the background.
"""
import asyncio
from config import get_settings

async def poll_for_jobs():
    """Function that polls for jobs."""
    while True:
        print('Polling for jobs...')
        await asyncio.sleep(get_settings().poll_interval)

async def main():
    """Main function that runs the worker."""
    try:
        await poll_for_jobs()
    except asyncio.CancelledError:
        print('Worker stopped.')


if __name__ == "__main__":
    print('Running the worker')
    asyncio.run(main())
