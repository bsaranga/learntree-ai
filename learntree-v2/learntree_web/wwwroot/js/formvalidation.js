const validationRegexBank = {
    "email": /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/i
}

console.log(createValidationObj());

function createValidationObj() {
    const validationList = Array.from(document.querySelectorAll('[data-val]'));
    const validationMsgHolders = Array.from(document.querySelectorAll('[data-valmsg-for]'));

    const _validationObj = {};
    
    validationList.forEach((item) => {
        
        const key = item.getAttribute('name');
        
        _validationObj[key] = { 
            "props": {}, 
            "msg_holder": validationMsgHolders.filter(e => e.getAttribute('data-valmsg-for') === key)[0] 
        };
        
        for (let i = 0; i < item.attributes.length; i++) {
            if (item.attributes[i].name.startsWith('data-val-')) {
                _validationObj[key].props[item.attributes[i].name.replace('data-val-', '')] = item.attributes[i].value;
            }
        }
    });

    return _validationObj;
}

const validationObj = {
    "Email": {
        "props": {
            "required": "Email is required",
            "email": "Email is not valid"
        }
    },
    "Password": {
        "props": {
            "required": "Password is required",
            "minlength": "Password must be at least 6 characters long"
        }
    },
}

function emailValidation() {

}

function requiredValidation() {
    
}

function minlengthValidation() {
    
}

function matchValidation() {
    
}