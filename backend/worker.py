"""RQ Worker entry point. Run with: python worker.py"""
from redis import Redis
from rq import Worker, Queue

from app.core.config import settings

if __name__ == "__main__":
    redis_conn = Redis.from_url(settings.REDIS_URL)
    worker = Worker([Queue(connection=redis_conn)], connection=redis_conn)
    worker.work()
