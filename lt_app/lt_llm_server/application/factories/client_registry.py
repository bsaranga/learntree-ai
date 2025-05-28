from baml_py import ClientRegistry


def get_client_registry(model_name: str) -> ClientRegistry:
    """
    Creates a ClientRegistry based on the model name.
    """
    cr = ClientRegistry()
    if model_name == 'gpt-4o' or model_name == 'gpt-4o-2024-08-06' or model_name == 'gpt-4o-2024-05-13':
        cr.set_primary('CustomGPT4o')
    elif model_name == 'gpt-4o-mini':
        cr.set_primary('CustomGPT4oMini')
    elif model_name == 'gpt-4.1':
        cr.set_primary('CustomGPT4_1')
    elif model_name == 'gpt-4.1-mini':
        cr.set_primary('CustomGPT4_1_Mini')
    elif model_name == 'gpt-4.1-nano':
        cr.set_primary('CustomGPT4_1_Nano')
    return cr