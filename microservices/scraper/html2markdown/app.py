"""Calling GO function from Python"""
import ctypes

lib = ctypes.cdll.LoadLibrary('./index.so')

convert = lib.convert
convert.argtypes = [ctypes.c_char_p, ctypes.c_char_p]
convert.restype = ctypes.c_char_p
out = convert(
    '<img src="/assets/image.png"/>'.encode('utf-8'), 
    'https://example.com'.encode('utf-8')
)

out_bytes = ctypes.string_at(out)
out_str = out_bytes.decode('utf-8')

print(out_str)
