# Using typehints

def get_full_name(first_name: str, last_name: str):
    full_name = first_name.title() + " " + last_name.title()
    return full_name

def process_item(item: str | int):
    if isinstance(item, str):
        print('is string')
    else: 
        print('is int')