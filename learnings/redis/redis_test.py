#pylint: disable=all
import redis.asyncio as redis

pool = redis.ConnectionPool.from_url('redis://localhost:6379/0')
client = redis.Redis.from_pool(pool)

async def main():
    """ key = '098d0sf90h'
    await client.select(0)
    await client.set(key, 0)
    for _ in range(100):
        await client.incr(key, 1)
        await asyncio.sleep(0.1) """
    all_clients = await client.client_list()
    for c in all_clients:
        print(c['name'])
        print(c['addr'])
        await client.client_kill(c['addr'])
    await client.aclose()
    print('program exited')

if __name__ == '__main__':
    import asyncio
    asyncio.run(main())