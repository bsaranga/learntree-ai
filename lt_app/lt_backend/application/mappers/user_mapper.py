from dataclasses import dataclass
from application.mappers.base import Mapper
from domain.entities.user import User

# put this in its own file?
@dataclass
class UserDTO:
    sub: str
    name: str
    email: str
    picture: str


class UserMapper(Mapper[UserDTO, User]):
    
    def to_dto(self, entity: User) -> UserDTO:
        return UserDTO(entity.sub, entity.name, entity.email, entity.picture)

    def to_entity(self, dto: UserDTO) -> User:
        return User(dto.sub, dto.name, dto.email, False, dto.picture)
