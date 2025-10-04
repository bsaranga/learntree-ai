from dependency_injector import containers, providers

from infrastructure.configuration.app_config import AppConfig

class Container(containers.DeclarativeContainer):    
    # wiring
    wiring_config = containers.WiringConfiguration(
        modules=[".routers", ".services", ".repositories"]
    )

    # configuration
    config = providers.Singleton(AppConfig)