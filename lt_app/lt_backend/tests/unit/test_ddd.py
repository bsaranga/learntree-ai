import re

class TestDomainDrivenDesign:
    """
    Test cases for Domain-Driven Design (DDD) components.
    """
    
    def test_entity_id_created(self):
        """
        Test the creation of an entity.
        """
        from domain.entities.user import User

        user = User(
            sub="google_sub_3948032984", 
            name="John Doe", 
            email="bsaranga@gmail.com", 
            email_verified=False, 
            picture="https://lh3.googleusercontent.com/a/AGNmyxY...s96-c"
        )

        uuidv4_regex = re.compile(r'^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$', re.IGNORECASE)
        assert uuidv4_regex.match(str(user.id))

    def test_user_mapper(self) -> None:
        """
        Test the UserMapper for converting between User and UserDTO.
        """
        from application.mappers.user_mapper import UserMapper, UserDTO
        from domain.entities.user import User

        user = User(
            sub="google_sub_3948032984", 
            name="John Doe", 
            email="bsaranga@gmail.com", 
            email_verified=False, 
            picture="https://lh3.googleusercontent.com/a/AGNmyxY...s96-c"
        )

        mapper = UserMapper()
        user_dto = mapper.to_dto(user)

        assert isinstance(user_dto, UserDTO)
        assert user_dto.sub == user.sub
        assert user_dto.name == user.name
        assert user_dto.email == user.email
        assert user_dto.picture == user.picture