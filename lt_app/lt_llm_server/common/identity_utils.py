"""This module contains utility functions for identity management."""
from os import urandom
from hashlib import scrypt
from hmac import compare_digest
from config import get_settings

def generate_password_hash(password: bytes) -> str:
    """Returns a salt:hash pair for the given password."""
    settings = get_settings()
    salt = urandom(settings.salt_length)
    hashed_password = scrypt(
        password=password,
        salt=salt,
        n=settings.cpu_mem_cost_factor,
        r=settings.cpu_block_size,
        p=settings.cpu_parallelization,
        maxmem=settings.memory_limit,
        dklen=settings.cpu_derived_key_length
    )
    return f"{salt.hex()}:{hashed_password.hex()}"

def verify_password(salt_hash_pair:str, password: str):
    """Verifies a password against a stored salt:hash pair."""
    settings = get_settings()
    sh_pair = salt_hash_pair.split(":")
    salt = bytes.fromhex(sh_pair[0])
    stored_hash = bytes.fromhex(sh_pair[1])

    recomputed_hash = scrypt(
        password=password.encode('utf-8'),
        salt=salt,
        n=settings.cpu_mem_cost_factor,
        r=settings.cpu_block_size,
        p=settings.cpu_parallelization,
        maxmem=settings.memory_limit,
        dklen=settings.cpu_derived_key_length
    )

    return compare_digest(stored_hash, recomputed_hash)
