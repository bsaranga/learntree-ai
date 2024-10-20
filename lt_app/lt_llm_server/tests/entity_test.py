from datetime import datetime
import unittest
from nanoid import generate
from core.entities.user import User

class EntityTest(unittest.TestCase):
    
    def test_new_user_entity_generates_id_with_defaults(self):
        user = User("John Doe", "johndoe@aol.com", "https://lh3.googleusercontent.com/a/ACg8ocJA0T_GWmsGKiXDZcILjrT8ttTfugQRca3I9_7UA4YL1VAbvAst=s96-c")
        
        self.assertNotEqual(user.entity_id, "")
        self.assertIsNotNone(user.entity_id)
        self.assertIsNone(user.updated_at)

    def test_when_userid_supplied_new_id_not_generated(self):
        user_id = generate()
        created_at = datetime.now()
        user = User("John Doe", "johndoe@aol.com", "https://imageurl.com", user_id, created_at=created_at)

        self.assertEqual(user.entity_id, user_id)