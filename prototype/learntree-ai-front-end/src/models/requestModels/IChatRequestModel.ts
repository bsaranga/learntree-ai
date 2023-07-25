interface IChatRequestModel {
    ConnectionId: string,
    Concept: string,
    Domain: string,
    IncludeEquations?: boolean,
    IncludeCode?: boolean,
}

export default IChatRequestModel;