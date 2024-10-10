class BaseDTO:
    def subset(self, fields):
        attributes = {field: getattr(self, field) for field in fields if hasattr(self, field)}
        instance = type(f"{self.__class__.__name__}".split('DTO')[0] + "SubSetDTO", (object,), {})()
        instance.__dict__.update(attributes)
        return instance