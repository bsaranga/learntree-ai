from abc import ABC, abstractmethod
from typing import Generic, TypeVar

DTO = TypeVar("DTO")
ENT = TypeVar("ENT")

class Mapper(ABC, Generic[DTO, ENT]):

    @abstractmethod
    def to_dto(self, entity: ENT) -> DTO:
        raise NotImplementedError

    @abstractmethod
    def to_entity(self, dto: DTO) -> ENT:
        raise NotImplementedError